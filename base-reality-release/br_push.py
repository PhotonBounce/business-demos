#!/usr/bin/env python3
"""
br_push.py — On-Demand Base Reality SaaS Deployer Client (ZERO cron polling!)
Reads pb-br-deploy-token from GCP Secret Manager (or --token-file) in-memory and triggers
POST https://photon-bounce.com/base-reality/api/deploy.php ONLY when an update is needed.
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
        r = op.open(urllib.request.Request(HEALTH, headers={"User-Agent": "PB-Fleet/1.0"}), timeout=15)
        print(r.status, r.read().decode("utf-8", "replace"))
        return 0
    token = open(args.token_file).read().strip() if args.token_file else get_secret_from_micro()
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
        print("DEPLOY_OK:", r.status, r.read().decode("utf-8", "replace"))
        return 0
    except urllib.error.HTTPError as e:
        print("DEPLOY_ERR:", e.code, e.read().decode("utf-8", "replace")[:400])
        return 1

if __name__ == "__main__":
    sys.exit(main())
