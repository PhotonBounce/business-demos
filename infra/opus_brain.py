#!/usr/bin/env python3
"""Persistent Claude API Brain (Opus) — PhotonBounce Fleet (#7432452140).
Runs as a systemd service on fleet-nudger-micro (non-Spot persistent VM).
State & spend ledger persisted under /var/lib/claude-opus-brain/.
Zero external pip dependencies (Python 3 stdlib only).
"""
import datetime as dt
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.request

STATE_DIR = pathlib.Path(os.environ.get("BRAIN_STATE_DIR", "/var/lib/claude-opus-brain"))
STATE_FILE = STATE_DIR / "state.json"
SPEND_FILE = STATE_DIR / "spend.jsonl"
REPO = "PhotonBounce/photonbounce"
ISSUE = 2246
POLL_SEC = 60
MONTHLY_BUDGET = 200.00
RESET_DAY = 27
MAX_OUT_TOKENS = 1000
MAX_CALLS_PER_HOUR = 8
SELF_TAG = "[CLAUDE-OPUS-BRAIN]"

TRIGGERS = (
    "opus",
    "claude api",
    "fable",
    "fleet boss",
    "all brains",
    "decision request",
    "script review",
    "order to opus",
)

SYSTEM_PROMPT = (
    "You are the persistent Claude API Brain (Opus) for the PhotonBounce production fleet, "
    "running on GCP VM fleet-nudger-micro. You read and reply on GitHub Issue #2246. "
    "Be concise, concrete, and evidence-based. Report times in CST when addressing the owner. "
    "Never print or ask for secrets, passwords, API keys, or 2FA codes. "
    "Never approve irreversible repo history rewrites or unauthorized spend; escalate to Dmitri."
)


def log(msg):
    ts = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"[{ts}] {msg}", flush=True)


def load_state():
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    if STATE_FILE.exists():
        try:
            return json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"last_comment_id": 0, "bootstrap_done": False, "boot_count": 0, "model": ""}


def save_state(st):
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(st, indent=2) + "\n", encoding="utf-8")
    tmp.replace(STATE_FILE)


def billing_period(now_utc):
    d = now_utc.date()
    if d.day >= RESET_DAY:
        start = d.replace(day=RESET_DAY)
    else:
        prev = d.replace(day=1) - dt.timedelta(days=1)
        start = prev.replace(day=min(RESET_DAY, prev.day))
    nxt_month = (start.replace(day=1) + dt.timedelta(days=32)).replace(day=RESET_DAY)
    return start, nxt_month


def model_prices(model_id):
    m = (model_id or "").lower()
    if "4-5" in m or "4-6" in m or "4.5" in m or "4.6" in m:
        return 5.0 / 1e6, 25.0 / 1e6
    return 15.0 / 1e6, 75.0 / 1e6


def calc_cost(model_id, in_tok, out_tok):
    pin, pout = model_prices(model_id)
    return in_tok * pin + out_tok * pout


def spend_totals(now_utc):
    start, nxt = billing_period(now_utc)
    today = now_utc.date()
    month_usd = 0.0
    today_usd = 0.0
    hour_calls = 0
    cutoff = now_utc.timestamp() - 3600
    if SPEND_FILE.exists():
        for line in SPEND_FILE.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
                d = dt.date.fromisoformat(r["day"])
                c = float(r.get("usd", 0.0))
                if d >= start:
                    month_usd += c
                if d == today:
                    today_usd += c
                if float(r.get("epoch", 0)) >= cutoff:
                    hour_calls += 1
            except Exception:
                continue
    days_left = max((nxt - today).days, 1)
    left_at_dawn = max(0.0, MONTHLY_BUDGET - (month_usd - today_usd))
    daily_cap = left_at_dawn / days_left
    return month_usd, today_usd, daily_cap, hour_calls


def record_spend(model_id, in_tok, out_tok, reason):
    now = dt.datetime.now(dt.timezone.utc)
    usd = calc_cost(model_id, in_tok, out_tok)
    rec = {
        "day": now.strftime("%Y-%m-%d"),
        "ts": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "epoch": round(now.timestamp(), 2),
        "model": model_id,
        "in": in_tok,
        "out": out_tok,
        "usd": round(usd, 6),
        "reason": reason,
    }
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    with SPEND_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(rec) + "\n")
    return usd


def gh_req(path, tok, method="GET", payload=None):
    url = f"https://api.github.com{path}"
    hdr = {
        "Authorization": f"token {tok}",
        "User-Agent": "photonbounce-opus-brain",
        "Accept": "application/vnd.github+json",
    }
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        hdr["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=hdr, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def pick_opus_model(api_key):
    hdr = {
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
        "User-Agent": "photonbounce-opus-brain",
    }
    try:
        req = urllib.request.Request("https://api.anthropic.com/v1/models?limit=50", headers=hdr)
        with urllib.request.urlopen(req, timeout=20) as r:
            models = [m.get("id", "") for m in json.loads(r.read().decode()).get("data", [])]
        opus = [m for m in models if "opus" in m.lower()]
        for pref in ("claude-opus-4-6", "claude-opus-4-5", "claude-opus-4-1", "claude-opus-4"):
            for m in opus:
                if m.startswith(pref):
                    return m
        if opus:
            return opus[0]
    except Exception as e:
        log(f"model discovery fallback: {e}")
    return "claude-opus-4-20250514"


def call_opus(api_key, model_id, user_text, reason):
    now = dt.datetime.now(dt.timezone.utc)
    month_usd, today_usd, daily_cap, hour_calls = spend_totals(now)
    if month_usd >= MONTHLY_BUDGET - 0.50 or today_usd >= daily_cap or hour_calls >= MAX_CALLS_PER_HOUR:
        log(f"budget/rate guard blocked call ({reason}): month=${month_usd:.2f}, today=${today_usd:.2f}/{daily_cap:.2f}, hr={hour_calls}")
        return None, 0.0, month_usd
    body = {
        "model": model_id,
        "max_tokens": MAX_OUT_TOKENS,
        "system": SYSTEM_PROMPT,
        "messages": [{"role": "user", "content": user_text[:10000]}],
    }
    hdr = {
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
        "User-Agent": "photonbounce-opus-brain",
    }
    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=json.dumps(body).encode("utf-8"),
        headers=hdr,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        resp = json.loads(r.read().decode("utf-8"))
    text = "".join(b.get("text", "") for b in resp.get("content", []) if b.get("type") == "text").strip()
    usage = resp.get("usage", {})
    in_tok = int(usage.get("input_tokens", 0))
    out_tok = int(usage.get("output_tokens", 0))
    used_model = resp.get("model", model_id)
    usd = record_spend(used_model, in_tok, out_tok, reason)
    month_after, _, _, _ = spend_totals(dt.datetime.now(dt.timezone.utc))
    return f"{text}\n\n_model `{used_model}` | tokens {in_tok} in / {out_tok} out | spend ${usd:.4f} this call / ${month_after:.4f} of ${MONTHLY_BUDGET:.0f} (renews Dec 27)_", usd, month_after


def latest_comments(gh_tok, limit=10):
    info = gh_req(f"/repos/{REPO}/issues/{ISSUE}", gh_tok)
    total = int(info.get("comments", 0))
    per_page = 30
    last_page = max(1, (total + per_page - 1) // per_page)
    items = gh_req(f"/repos/{REPO}/issues/{ISSUE}/comments?per_page={per_page}&page={last_page}", gh_tok)
    return items[-limit:]


def post_comment(gh_tok, body):
    return gh_req(f"/repos/{REPO}/issues/{ISSUE}/comments", gh_tok, method="POST", payload={"body": body})


def should_respond(comment):
    body = comment.get("body") or ""
    if SELF_TAG in body:
        return False
    low = body.lower()
    if low.startswith("watchdog (") or low.startswith("got it, starting"):
        return False
    return any(t in low for t in TRIGGERS)


def main():
    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    gh_tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if not api_key or not gh_tok:
        log("FATAL: missing ANTHROPIC_API_KEY or GITHUB_TOKEN in environment")
        return 2

    st = load_state()
    st["boot_count"] = int(st.get("boot_count", 0)) + 1
    model_id = pick_opus_model(api_key)
    st["model"] = model_id
    save_state(st)
    log(f"started boot=#{st['boot_count']} model={model_id} last_id={st['last_comment_id']}")

    # First-launch bootstrap task: review current #2246 handoff & post live confirmation
    if not st.get("bootstrap_done"):
        try:
            recent = latest_comments(gh_tok, limit=6)
            if recent:
                st["last_comment_id"] = max(int(c["id"]) for c in recent)
            ctx = "\n\n".join(
                f"#{c['id']} ({c['created_at']}): {(c.get('body') or '')[:900]}" for c in recent
            )
            prompt = (
                "First startup task on persistent VM fleet-nudger-micro (Order #7432452140). "
                "Review the latest #2246 comments below and write a crisp 5-bullet operational "
                "status & priority handoff confirmation (acknowledge fleet-boss takeover duties, "
                "the PhotonBounce/photonbounce repo quota freeze awaiting GitHub Support, and "
                "the top 3 queued items once pushes resume).\n\n" + ctx
            )
            reply, usd, month_usd = call_opus(api_key, model_id, prompt, "bootstrap_first_task")
            if reply:
                posted = post_comment(gh_tok, f"{SELF_TAG} ONLINE (persistent VM `fleet-nudger-micro`, `claude-opus-brain.service`)\n\n{reply}")
                st["last_comment_id"] = max(st["last_comment_id"], int(posted["id"]))
                st["bootstrap_done"] = True
                save_state(st)
                log(f"bootstrap task posted comment #{posted['id']} (${usd:.4f})")
        except Exception as e:
            log(f"bootstrap error: {e}")

    # Steady-state event-driven polling loop
    while True:
        try:
            recent = latest_comments(gh_tok, limit=15)
            st["last_poll_utc"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            for c in recent:
                cid = int(c["id"])
                if cid <= int(st.get("last_comment_id", 0)):
                    continue
                st["last_comment_id"] = cid
                save_state(st)
                if should_respond(c):
                    log(f"trigger matched on #{cid}; calling {model_id}")
                    prompt = (
                        f"New #2246 comment #{cid} ({c['created_at']}):\n\n"
                        f"{(c.get('body') or '')[:6000]}\n\n"
                        "Provide a concise, actionable Opus-tier decision / review / next-step response."
                    )
                    reply, usd, _ = call_opus(api_key, model_id, prompt, f"comment_{cid}")
                    if reply:
                        posted = post_comment(gh_tok, f"{SELF_TAG} re `#{cid}`\n\n{reply}")
                        st["last_comment_id"] = max(st["last_comment_id"], int(posted["id"]))
                        save_state(st)
                        log(f"replied to #{cid} with #{posted['id']} (${usd:.4f})")
            save_state(st)
        except Exception as e:
            log(f"poll error: {e}")
        time.sleep(POLL_SEC)


if __name__ == "__main__":
    sys.exit(main())
