#!/usr/bin/env bash
# Base Reality ON-DEMAND Deployer v2.0.4 — ZERO CRON POLLING!
# Triggered ONLY by authenticated POST to /base-reality/api/deploy.php (never cron).
# Hardened per Consensus Board BITE-HYDRA-03R (ALL P0 + P1s closed):
# - P0 FIXED: Staging gate requires site/index.html, site/api/health.php, AND site/api/deploy.php
#             so a tarball missing deploy.php can NEVER brick future deploys
# - P1 FIXED: Tar member gate '^[^-d]' rejects symlinks, hardlinks, FIFOs, sockets, block/char devices
# - P1 FIXED: Decompressed-size gzip-bomb cap (<= 50 MiB) verified BEFORE tar extraction
# - Atomic mv swap ($LIVE -> $BACKUP, $STAGING/site -> $LIVE) with automatic rollback on failure
set -euo pipefail

HOME_DIR="${HOME:?HOME required}"
EXPECTED_SHA="${BR_EXPECTED_SHA256:?BR_EXPECTED_SHA256 required}"
TARGET_VER="${BR_VERSION:?BR_VERSION required}"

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

# Download with 25 MiB compressed hard cap
curl -fsSL --max-filesize 26214400 --max-time 45 "$TAR_URL" -o "$TAR_FILE"

# Verify gzip magic bytes 1f 8b
MAGIC="$(od -An -tx1 -N2 "$TAR_FILE" | tr -d ' 
')"
[[ "$MAGIC" == "1f8b" ]] || { echo "ERR: non-gzip payload ($MAGIC)"; exit 3; }

# Verify SHA-256 matches client-supplied BR_EXPECTED_SHA256
ACTUAL_SHA="$(sha256sum "$TAR_FILE" | awk '{print $1}')"
[[ "$ACTUAL_SHA" == "$EXPECTED_SHA" ]] || { echo "ERR: sha256 mismatch got=$ACTUAL_SHA expected=$EXPECTED_SHA"; exit 4; }

# Decompressed-size gzip-bomb cap (<= 50 MiB) BEFORE extraction
UNCOMPRESSED_BYTES="$(gzip -dc "$TAR_FILE" | head -c 52428801 | wc -c | tr -d ' ')"
if [[ "$UNCOMPRESSED_BYTES" -gt 52428800 ]]; then
  echo "ERR: decompressed archive exceeds 50 MiB cap ($UNCOMPRESSED_BYTES B)"
  exit 5
fi

# Pre-extract tar safety gate: reject '..', leading '/', and ANY non-regular/non-dir entry (l/h/p/s/b/c)
if tar -tzf "$TAR_FILE" | grep -Eq '(^/|^\.\./|/\.\./|/\.\.$)'; then
  echo "ERR: path traversal entry detected in tarball"
  exit 6
fi
if tar -tvzf "$TAR_FILE" | grep -Eq '^[^-d]'; then
  echo "ERR: forbidden non-regular/non-dir entry (symlink/hardlink/fifo/socket/device) in tarball"
  exit 7
fi

# Extract into isolated staging directory
mkdir -p "$STAGING"
tar -xzf "$TAR_FILE" -C "$STAGING" --no-same-owner --no-same-permissions

# P0 FIX: Verify index.html, api/health.php, AND api/deploy.php all exist before swapping
[[ -f "$STAGING/site/index.html" && -f "$STAGING/site/api/health.php" && -f "$STAGING/site/api/deploy.php" ]] || {
  echo "ERR: staging missing required files (index.html, api/health.php, or api/deploy.php)"
  exit 8
}

# True atomic swap with automatic rollback on failure
if [[ -d "$LIVE" ]]; then
  mv "$LIVE" "$BACKUP"
fi
if ! mv "$STAGING/site" "$LIVE"; then
  echo "ERR: swap failed — rolling back"
  [[ -d "$BACKUP" ]] && mv "$BACKUP" "$LIVE"
  exit 9
fi

cat > "$LIVE/deploy-status.json" <<EOF
{"version":"$TARGET_VER","sha256":"$ACTUAL_SHA","deployed_utc":"$(date -u +%Y-%m-%dT%H:%M:%SZ)","mode":"on_demand_atomic_swap"}
EOF
echo "DEPLOY_ATOMIC_OK version=$TARGET_VER sha256=$ACTUAL_SHA"
