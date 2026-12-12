#!/usr/bin/env python3
"""
br_push.py v2.0.2 — On-Demand Base Reality SaaS Deployer Client (ZERO cron polling!)
Hardened per Consensus Board BITE-HYDRA-01 (P2-P4):
- Rejects empty/whitespace/short (<24 char) deploy tokens before sending any request
- Parses JSON response and requires BOTH HTTP 200 AND body.get("ok") is True
- Clean exception handling for HTTPError, URLError, TimeoutError, and JSONDecodeError
"""
import argparse, base64, json, sys, urllib.request, urllib.error

ENDPOINT = "https://photon-bounce.com/base-reality/api/deploy.php"
HEALTH = "https://photon-bounce.com/base-reality/api/health.php"


def get_secret_from_micro(secret_name="pb-br-deploy-token", project="photonbounce-fleet"):
    mreq = urllib.request.Request(
        "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
        headers={"Metadata-Flavor": "Google"},
    )
    atok = json.loads(urllib.request.urlopen(mreq, timeout=10).read().decode())["access_token"]
    sreq = urllib.request.Request(
        f"https://secretmanager.googleapis.com/v1/projects/{project}/secrets/{secret_name}/versions/latest:access",
        headers={"Authorization": f"Bearer {atok}"},
    )
    raw = json.loads(urllib.request.urlopen(sreq, timeout=15).read().decode())["payload"]["data"]
    return base64.b64decode(raw).decode("utf-8").strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--token-file", default="")
    ap.add_argument("--health-only", action="store_true")
    args = ap.parse_args()
    op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    if args.health_only:
        try:
            r = op.open(urllib.request.Request(HEALTH, headers={"User-Agent": "PB-Fleet/1.0"}), timeout=15)
            body = r.read().decode("utf-8", "replace")
            print("HEALTH:", r.status, body)
            return 0 if r.status == 200 else 1
        except Exception as e:
            print("HEALTH_ERR:", repr(e))
            return 1

    token = (open(args.token_file, encoding="utf-8").read().strip() if args.token_file else get_secret_from_micro()).strip()
    if not token or len(token) < 24:
        print("DEPLOY_ERR: invalid or empty deploy token (<24 chars)")
        return 2

    req = urllib.request.Request(
        ENDPOINT,
        data=b"{}",
        headers={
            "X-BR-Deploy-Token": token,
            "Content-Type": "application/json",
            "User-Agent": "PB-Fleet/1.0",
        },
        method="POST",
    )
    try:
        r = op.open(req, timeout=60)
        raw_body = r.read().decode("utf-8", "replace")
        data = json.loads(raw_body)
        if r.status == 200 and data.get("ok") is True:
            print("DEPLOY_OK:", r.status, raw_body[:500])
            return 0
        print("DEPLOY_FAIL_BODY:", r.status, raw_body[:500])
        return 1
    except urllib.error.HTTPError as e:
        print("DEPLOY_HTTP_ERR:", e.code, e.read().decode("utf-8", "replace")[:400])
        return 1
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, Exception) as e:
        print("DEPLOY_NET_OR_JSON_ERR:", repr(e))
        return 1


if __name__ == "__main__":
    sys.exit(main())
