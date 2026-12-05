#!/usr/bin/env python3
"""Persistent Google/Gemini API Brain — PhotonBounce Fleet (#7432727300).
Runs as a systemd service on fleet-nudger-micro (non-Spot persistent VM).
Uses ONE key only (pb-gemini-key-1), cheap Flash tier by default, Pro only on explicit 'tier: pro' / architecture / complex review.
State & spend ledger persisted under /var/lib/gemini-api-brain/.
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

STATE_DIR = pathlib.Path(os.environ.get("BRAIN_STATE_DIR", "/var/lib/gemini-api-brain"))
STATE_FILE = STATE_DIR / "state.json"
SPEND_FILE = STATE_DIR / "spend.jsonl"
REPO = "PhotonBounce/photonbounce"
ISSUE = 2246
POLL_SEC = 60
FLASH_MODEL = "gemini-3.5-flash-lite"
PRO_MODEL = "gemini-3.5-pro"
MAX_CALLS_PER_HOUR = 12
SELF_TAG = "[GEMINI-API-BRAIN]"

TRIGGERS = (
    "gemini",
    "google api",
    "argon",
    "all brains",
    "fleet boss",
    "decision request",
    "script review",
)

PRO_TRIGGERS = ("tier: pro", "architecture", "deep review", "security audit", "complex")

SYSTEM_PROMPT = (
    "You are the persistent Google/Gemini API Brain for the PhotonBounce production fleet, "
    "running on GCP VM fleet-nudger-micro (one key only, Flash default / Pro for heavy work). "
    "Be concise, concrete, and file/evidence-based. Report times in CST. "
    "Never print or ask for secrets, passwords, API keys, or 2FA codes."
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
    return {"last_comment_id": 0, "bootstrap_done": False, "boot_count": 0}


def save_state(st):
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(st, indent=2) + "\n", encoding="utf-8")
    tmp.replace(STATE_FILE)


def calc_cost(model_id, in_tok, out_tok):
    if "pro" in (model_id or "").lower():
        return in_tok * (1.25 / 1e6) + out_tok * (10.0 / 1e6)
    return in_tok * (0.15 / 1e6) + out_tok * (0.60 / 1e6)


def spend_totals(now_utc):
    month_prefix = now_utc.strftime("%Y-%m")
    month_usd = 0.0
    hour_calls = 0
    cutoff = now_utc.timestamp() - 3600
    if SPEND_FILE.exists():
        for line in SPEND_FILE.read_text(encoding="utf-8").splitlines():
            try:
                r = json.loads(line)
                if str(r.get("day", "")).startswith(month_prefix):
                    month_usd += float(r.get("usd", 0.0))
                if float(r.get("epoch", 0)) >= cutoff:
                    hour_calls += 1
            except Exception:
                continue
    return month_usd, hour_calls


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
        "User-Agent": "photonbounce-gemini-brain",
        "Accept": "application/vnd.github+json",
    }
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    if data is not None:
        hdr["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=hdr, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def call_gemini(api_key, model_id, user_text, reason):
    now = dt.datetime.now(dt.timezone.utc)
    month_usd, hour_calls = spend_totals(now)
    if hour_calls >= MAX_CALLS_PER_HOUR:
        log(f"rate guard blocked ({reason}): hr={hour_calls}")
        return None, 0.0, month_usd
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent?key={api_key}"
    body = {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": user_text[:10000]}]}],
        "generationConfig": {"maxOutputTokens": 900, "temperature": 0.3},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "photonbounce-gemini-brain"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        resp = json.loads(r.read().decode("utf-8"))
    parts = resp.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts).strip()
    meta = resp.get("usageMetadata", {})
    in_tok = int(meta.get("promptTokenCount", 0))
    out_tok = int(meta.get("candidatesTokenCount", 0))
    usd = record_spend(model_id, in_tok, out_tok, reason)
    month_after, _ = spend_totals(dt.datetime.now(dt.timezone.utc))
    return f"{text}\n\n_model `{model_id}` (1 key) | tokens {in_tok} in / {out_tok} out | est. spend ${usd:.5f} this call / ${month_after:.5f} month_", usd, month_after


def latest_comments(gh_tok, limit=10):
    info = gh_req(f"/repos/{REPO}/issues/{ISSUE}", gh_tok)
    total = int(info.get("comments", 0))
    last_page = max(1, (total + 29) // 30)
    items = gh_req(f"/repos/{REPO}/issues/{ISSUE}/comments?per_page=30&page={last_page}", gh_tok)
    return items[-limit:]


def post_comment(gh_tok, body):
    return gh_req(f"/repos/{REPO}/issues/{ISSUE}/comments", gh_tok, method="POST", payload={"body": body})


def should_respond(comment):
    body = comment.get("body") or ""
    if SELF_TAG in body or "[CLAUDE-OPUS-BRAIN]" in body:
        return False
    low = body.lower()
    if low.startswith("watchdog (") or low.startswith("got it, starting"):
        return False
    return any(t in low for t in TRIGGERS)


def discover_models(api_key):
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
    req = urllib.request.Request(url, headers={"User-Agent": "photonbounce-gemini-brain"})
    flash, pro = FLASH_MODEL, PRO_MODEL
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            items = json.loads(r.read().decode("utf-8")).get("models", [])
        gen = [
            m.get("name", "").replace("models/", "")
            for m in items
            if "generateContent" in (m.get("supportedGenerationMethods") or [])
        ]
        gen = [m for m in gen if not any(x in m.lower() for x in ("image", "tts", "audio", "embedding", "aqa", "robotics", "computer"))]
        for pref in ("gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3-flash", "gemini-flash-latest"):
            hits = [m for m in gen if m == pref or m.startswith(pref + "-")]
            if hits:
                flash = hits[0]
                break
        for pref in ("gemini-3.5-pro", "gemini-3-pro", "gemini-pro-latest"):
            hits = [m for m in gen if m == pref or m.startswith(pref + "-")]
            if hits:
                pro = hits[0]
                break
        log(f"discovered flash={flash} pro={pro} (from {len(gen)} gen models)")
    except Exception as e:
        log(f"model discovery fallback: {e}")
    return flash, pro


def main():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gh_tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if not api_key or not gh_tok:
        log("FATAL: missing GEMINI_API_KEY or GITHUB_TOKEN")
        return 2

    st = load_state()
    st["boot_count"] = int(st.get("boot_count", 0)) + 1
    flash_m, pro_m = discover_models(api_key)
    st["flash_model"] = flash_m
    st["pro_model"] = pro_m
    save_state(st)
    log(f"started boot=#{st['boot_count']} flash={flash_m} pro={pro_m} last_id={st['last_comment_id']}")

    if not st.get("bootstrap_done"):
        try:
            recent = latest_comments(gh_tok, limit=5)
            if recent:
                st["last_comment_id"] = max(int(c["id"]) for c in recent)
            ctx = "\n\n".join(f"#{c['id']} ({c['created_at']}): {(c.get('body') or '')[:600]}" for c in recent)
            prompt = (
                "First startup check-in on persistent VM fleet-nudger-micro (Order #7432727300 Item 3). "
                "Confirm you are online using ONE Gemini API key, defaulting to cheap Flash tier and "
                "reserving Pro for complex reviews, and list 3 concise ways you can offload triage/review "
                "from PC Antigravity while the PhotonBounce repo quota freeze is resolved.\n\n" + ctx
            )
            reply, usd, _ = call_gemini(api_key, flash_m, prompt, "bootstrap_first_task")
            if reply:
                posted = post_comment(gh_tok, f"{SELF_TAG} ONLINE (persistent VM `fleet-nudger-micro`, `gemini-api-brain.service`)\n\n{reply}")
                st["last_comment_id"] = max(st["last_comment_id"], int(posted["id"]))
                st["bootstrap_done"] = True
                save_state(st)
                log(f"bootstrap posted #{posted['id']} (${usd:.5f})")
        except Exception as e:
            log(f"bootstrap error: {e}")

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
                    body_txt = c.get("body") or ""
                    model = pro_m if any(p in body_txt.lower() for p in PRO_TRIGGERS) else flash_m
                    log(f"trigger matched on #{cid}; calling {model}")
                    reply, usd, _ = call_gemini(api_key, model, f"New #2246 comment #{cid}:\n\n{body_txt[:6000]}", f"comment_{cid}")
                    if reply:
                        posted = post_comment(gh_tok, f"{SELF_TAG} re `#{cid}`\n\n{reply}")
                        st["last_comment_id"] = max(st["last_comment_id"], int(posted["id"]))
                        save_state(st)
                        log(f"replied to #{cid} with #{posted['id']} (${usd:.5f})")
            save_state(st)
        except Exception as e:
            log(f"poll error: {e}")
        time.sleep(POLL_SEC)


if __name__ == "__main__":
    sys.exit(main())
