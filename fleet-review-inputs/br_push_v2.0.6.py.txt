#!/usr/bin/env python3
"""
br_push.py v2.0.6 — On-Demand Base Reality SaaS Deployer Client (ZERO cron polling!)
Hardened per Consensus Board BITE-HYDRA-02 (P1-P4):
- P1: Computes SHA-256 of local --tarball (or validates explicit --sha256 64-hex) and sends
      X-BR-Expected-Sha256 + X-BR-Version so the server verifies the artifact digest end-to-end
- P2: Rejects empty/whitespace/short (<24 char) deploy tokens before sending any request
- P3: Requires BOTH HTTP 200 AND JSON body.get("ok") is True AND matching deployed sha256
- P4: Specific exception handling (HTTPError, URLError, TimeoutError, OSError, json.JSONDecodeError)
      including inside get_secret_from_micro() — zero bare Exception catch-alls
"""
import argparse, base64, hashlib, json, pathlib, re, sys, urllib.request, urllib.error

ENDPOINT = "https://photon-bounce.com/base-reality/api/deploy.php"
HEALTH = "https://photon-bounce.com/base-reality/api/health.php"


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def get_secret_from_micro(secret_name: str = "pb-br-deploy-token", project: str = "photonbounce-fleet") -> str:
    try:
        mreq = urllib.request.Request(
            "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
            headers={"Metadata-Flavor": "Google"},
        )
        atok = json.loads(urllib.request.urlopen(mreq, timeout=10).read().decode("utf-8"))["access_token"]
        sreq = urllib.request.Request(
            f"https://secretmanager.googleapis.com/v1/projects/{project}/secrets/{secret_name}/versions/latest:access",
            headers={"Authorization": f"Bearer {atok}"},
        )
        raw = json.loads(urllib.request.urlopen(sreq, timeout=15).read().decode("utf-8"))["payload"]["data"]
        return base64.b64decode(raw).decode("utf-8").strip()
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, KeyError, json.JSONDecodeError, ValueError) as e:
        raise RuntimeError(f"Secret Manager fetch failed: {e}") from e


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--token-file", default="")
    ap.add_argument("--version", default="2.0.6")
    ap.add_argument("--tarball", default="")
    ap.add_argument("--sha256", default="")
    ap.add_argument("--health-only", action="store_true")
    args = ap.parse_args()
    op = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    if args.health_only:
        try:
            r = op.open(urllib.request.Request(HEALTH, headers={"User-Agent": "PB-Fleet/2.0.6"}), timeout=15)
            body = r.read().decode("utf-8", "replace")
            print("HEALTH:", r.status, body)
            return 0 if r.status == 200 else 1
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, OSError) as e:
            print("HEALTH_ERR:", repr(e))
            return 1

    # P1: Resolve and validate expected 64-hex SHA-256
    if args.tarball:
        tp = pathlib.Path(args.tarball)
        if not tp.is_file():
            print("DEPLOY_ERR: tarball not found:", tp)
            return 2
        expected_sha = sha256_file(tp)
    else:
        expected_sha = args.sha256.strip().lower()
    if not re.fullmatch(r"[0-9a-f]{64}", expected_sha):
        print("DEPLOY_ERR: valid --tarball or 64-hex --sha256 required")
        return 2
    if not re.fullmatch(r"[0-9A-Za-z._-]{1,32}", args.version):
        print("DEPLOY_ERR: invalid --version format")
        return 2

    # P2: Load and validate deploy token
    try:
        token = pathlib.Path(args.token_file).read_text(encoding="utf-8").strip() if args.token_file else get_secret_from_micro()
    except (OSError, RuntimeError) as e:
        print("DEPLOY_TOKEN_ERR:", e)
        return 2
    if not token or len(token) < 24:
        print("DEPLOY_ERR: invalid or empty deploy token (<24 chars)")
        return 2

    req = urllib.request.Request(
        ENDPOINT,
        data=b"{}",
        headers={
            "X-BR-Deploy-Token": token,
            "X-BR-Expected-Sha256": expected_sha,
            "X-BR-Version": args.version,
            "Content-Type": "application/json",
            "User-Agent": "PB-Fleet/2.0.6",
        },
        method="POST",
    )
    try:
        r = op.open(req, timeout=60)
        raw_body = r.read().decode("utf-8", "replace")
        data = json.loads(raw_body)
        st = data.get("status") if isinstance(data, dict) and isinstance(data.get("status"), dict) else {}
        if r.status == 200 and data.get("ok") is True and st.get("sha256") == expected_sha:
            print("DEPLOY_OK:", r.status, raw_body[:500])
            return 0
        print("DEPLOY_FAIL_BODY:", r.status, raw_body[:500])
        return 1
    except urllib.error.HTTPError as e:
        print("DEPLOY_HTTP_ERR:", e.code, e.read().decode("utf-8", "replace")[:400])
        return 1
    except (urllib.error.URLError, TimeoutError, OSError, json.JSONDecodeError) as e:
        print("DEPLOY_NET_OR_JSON_ERR:", repr(e))
        return 1


if __name__ == "__main__":
    sys.exit(main())
