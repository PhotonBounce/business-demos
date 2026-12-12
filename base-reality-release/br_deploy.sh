#!/usr/bin/env bash
# Base Reality ON-DEMAND Deployer v2.0.3 — ZERO CRON POLLING!
# Triggered ONLY by authenticated POST to /base-reality/api/deploy.php (never cron).
# Hardened per Consensus Board BITE-HYDRA-02 (P0-3, P1, P6, P7):
# - P1: Verifies downloaded tarball SHA-256 against client-supplied BR_EXPECTED_SHA256 (64-hex)
# - P6: Enforces <=25MB size cap, gzip magic bytes (1f 8b), and pre-extract tar listing gate
#       rejecting '..', leading '/', symlinks (^l), and hardlinks (^h) BEFORE extraction
# - P7: True atomic directory swap (mv live->backup, mv staging->live) with automatic rollback
#       on failure, writing unified deploy-status.json into live dir
set -euo pipefail

HOME_DIR="${HOME:?HOME required}"
EXPECTED_SHA="${BR_EXPECTED_SHA256:?BR_EXPECTED_SHA256 required}"
TARGET_VER="${BR_VERSION:?BR_VERSION required}"

# Strict input validation
[[ "$EXPECTED_SHA" =~ ^[0-9a-f]{64}$ ]] || { echo "ERR: invalid sha256 format"; exit 2; }
[[ "$TARGET_VER" =~ ^[0-9A-Za-z._-]{1,32}$ ]] || { echo "ERR: invalid version format"; exit 2; }

WORK="$HOME_DIR/br-deploy"
LIVE="$HOME_DIR/public_html/base-reality"
STAGING="$WORK/staging/$TARGET_VER-$$"
BACKUP="$WORK/prev/$TARGET_VER-$$"
TAR_URL="https://raw.githubusercontent.com/PhotonBounce/business-demos/main/base-reality-release/base-reality-v${TARGET_VER}.tar.gz"
TAR_FILE="$WORK/base-reality-v${TARGET_VER}.tar.gz"

mkdir -p "$WORK/staging" "$WORK/prev"
trap 'rm -rf "$STAGING" "$TAR_FILE"' EXIT

# Download with 25MB hard cap (P6)
curl -fsSL --max-filesize 26214400 --max-time 45 "$TAR_URL" -o "$TAR_FILE"

# Verify gzip magic bytes 1f 8b (P6)
MAGIC="$(od -An -tx1 -N2 "$TAR_FILE" | tr -d ' 
')"
[[ "$MAGIC" == "1f8b" ]] || { echo "ERR: non-gzip payload ($MAGIC)"; exit 3; }

# Verify SHA-256 matches client-supplied BR_EXPECTED_SHA256 (P1)
ACTUAL_SHA="$(sha256sum "$TAR_FILE" | awk '{print $1}')"
[[ "$ACTUAL_SHA" == "$EXPECTED_SHA" ]] || { echo "ERR: sha256 mismatch got=$ACTUAL_SHA expected=$EXPECTED_SHA"; exit 4; }

# Pre-extract tar safety gate: reject '..', leading '/', symlinks (^l), hardlinks (^h) (P6)
if tar -tzf "$TAR_FILE" | grep -Eq '(^/|^\.\./|/\.\./|/\.\.$)'; then
  echo "ERR: path traversal entry detected in tarball"
  exit 5
fi
if tar -tvzf "$TAR_FILE" | grep -Eq '^[lh]'; then
  echo "ERR: symlink or hardlink detected in tarball"
  exit 6
fi

# Extract into isolated staging directory (never directly into live)
mkdir -p "$STAGING"
tar -xzf "$TAR_FILE" -C "$STAGING" --no-same-owner --no-same-permissions
[[ -f "$STAGING/site/index.html" && -f "$STAGING/site/api/health.php" ]] || { echo "ERR: staging missing required files"; exit 7; }

# True atomic swap with automatic rollback (P7)
if [[ -d "$LIVE" ]]; then
  mv "$LIVE" "$BACKUP"
fi
if ! mv "$STAGING/site" "$LIVE"; then
  echo "ERR: swap failed — rolling back"
  [[ -d "$BACKUP" ]] && mv "$BACKUP" "$LIVE"
  exit 8
fi

# Write unified deploy-status.json at $LIVE/deploy-status.json (matches deploy.php)
cat > "$LIVE/deploy-status.json" <<EOF
{"version":"$TARGET_VER","sha256":"$ACTUAL_SHA","deployed_utc":"$(date -u +%Y-%m-%dT%H:%M:%SZ)","mode":"on_demand_atomic_swap"}
EOF
echo "DEPLOY_ATOMIC_OK version=$TARGET_VER sha256=$ACTUAL_SHA"
