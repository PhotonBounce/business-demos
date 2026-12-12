#!/usr/bin/env bash
# Base Reality ON-DEMAND Deployer v2.0.6 -- ZERO CRON POLLING!
# Triggered ONLY by authenticated POST to /base-reality/api/deploy.php (never cron).
# Hardened per Consensus Board (2cc85a3b + a43c1e68 -- ALL P0 & P1s closed):
# - P1-1 FIXED: Pre-extract tar gates write to staging list files ($TAR_TZ/$TAR_TVZ), eliminating pipefail+grep -q SIGPIPE fail-open
# - P1-2 FIXED: deploy-status.json written into $STAGING/site BEFORE atomic swap
# - P1-3 FIXED: Staging gate checks non-empty (-s) + php -l syntax check + umask 022
# - P1-4 FIXED: Same-filesystem assertion (stat -c %d) + clean if-block rollback exit 9
# - P2 FIXED: Safe set +o pipefail around 50 MiB gzip-bomb cap + KEEP=3 prev backup retention + HTTPS TLS 1.2
set -euo pipefail
umask 022

HOME_DIR="${HOME:?HOME required}"
EXPECTED_SHA="${BR_EXPECTED_SHA256:?BR_EXPECTED_SHA256 required}"
TARGET_VER="${BR_VERSION:?BR_VERSION required}"

[[ "$EXPECTED_SHA" =~ ^[0-9a-f]{64}$ ]] || { echo "ERR: invalid sha256 format"; exit 2; }
[[ "$TARGET_VER" =~ ^[0-9A-Za-z][0-9A-Za-z._-]{0,31}$ ]] || { echo "ERR: invalid version format"; exit 2; }

WORK="$HOME_DIR/br-deploy"
LIVE="$HOME_DIR/public_html/base-reality"
STAGING="$WORK/staging/$TARGET_VER-$$"
BACKUP="$WORK/prev/$TARGET_VER-$$"
TAR_URL="https://raw.githubusercontent.com/PhotonBounce/business-demos/main/base-reality-release/base-reality-v${TARGET_VER}.tar.gz"
TAR_FILE="$WORK/base-reality-v${TARGET_VER}-$$.tar.gz"
TAR_TZ="$WORK/staging/$TARGET_VER-$$.tz"
TAR_TVZ="$WORK/staging/$TARGET_VER-$$.tvz"

mkdir -p "$WORK/staging" "$WORK/prev" "$HOME_DIR/public_html"
trap 'rm -rf "$STAGING" "$TAR_FILE" "$TAR_TZ" "$TAR_TVZ"' EXIT

# Assert same filesystem for true atomic mv swap
DEV_WORK="$(stat -c %d "$WORK")"
DEV_PUB="$(stat -c %d "$HOME_DIR/public_html")"
[[ "$DEV_WORK" == "$DEV_PUB" ]] || { echo "ERR: cross-device swap unsupported ($DEV_WORK != $DEV_PUB)"; exit 10; }

# Download with 25 MiB compressed hard cap over HTTPS TLS 1.2+
curl -fsSL --proto '=https' --tlsv1.2 --max-filesize 26214400 --max-time 45 "$TAR_URL" -o "$TAR_FILE"
[[ "$(wc -c < "$TAR_FILE")" -le 26214400 ]] || { echo "ERR: compressed archive exceeds 25 MiB cap"; exit 3; }

# Verify gzip magic bytes 1f 8b
MAGIC="$(od -An -tx1 -N2 "$TAR_FILE" | tr -d ' \n')"
[[ "$MAGIC" == "1f8b" ]] || { echo "ERR: non-gzip payload ($MAGIC)"; exit 3; }

# Verify SHA-256 matches client-supplied BR_EXPECTED_SHA256
ACTUAL_SHA="$(sha256sum "$TAR_FILE" | awk '{print $1}')"
[[ "$ACTUAL_SHA" == "$EXPECTED_SHA" ]] || { echo "ERR: sha256 mismatch got=$ACTUAL_SHA expected=$EXPECTED_SHA"; exit 4; }

# Decompressed-size gzip-bomb cap (<= 50 MiB) BEFORE extraction (safe SIGPIPE handling)
set +o pipefail
UNCOMPRESSED_BYTES="$(gzip -dc "$TAR_FILE" | head -c 52428801 | wc -c | tr -d ' ')"
set -o pipefail
if [[ "$UNCOMPRESSED_BYTES" -gt 52428800 ]]; then
  echo "ERR: decompressed archive exceeds 50 MiB cap ($UNCOMPRESSED_BYTES B)"
  exit 5
fi

# Pre-extract tar safety gate via files (no pipe SIGPIPE fail-open)
tar -tzf "$TAR_FILE" > "$TAR_TZ"
tar -tvzf "$TAR_FILE" > "$TAR_TVZ"
if grep -Eq '(^/|^\.\.$|^\.\./|/\.\./|/\.\.$)' "$TAR_TZ"; then
  echo "ERR: path traversal entry detected in tarball"
  exit 6
fi
if grep -Eq '^[^-d]' "$TAR_TVZ"; then
  echo "ERR: forbidden non-regular/non-dir entry (symlink/hardlink/fifo/socket/device) in tarball"
  exit 7
fi

# Extract into isolated staging directory
mkdir -p "$STAGING"
tar -xzf "$TAR_FILE" -C "$STAGING" --no-same-owner --no-same-permissions

# Staging gate: non-empty required files + php -l syntax check (prevents self-bricking)
[[ -s "$STAGING/site/index.html" && -s "$STAGING/site/api/health.php" && -s "$STAGING/site/api/deploy.php" ]] || {
  echo "ERR: staging missing or empty required files (index.html, api/health.php, or api/deploy.php)"
  exit 8
}
if command -v php >/dev/null 2>&1; then
  for pf in "$STAGING"/site/api/*.php; do
    php -l "$pf" >/dev/null || { echo "ERR: php syntax check failed on $pf"; exit 8; }
  done
fi

# Write deploy-status.json into staging BEFORE atomic swap (zero post-swap race)
cat > "$STAGING/site/deploy-status.json" <<EOF
{"version":"$TARGET_VER","sha256":"$ACTUAL_SHA","deployed_utc":"$(date -u +%Y-%m-%dT%H:%M:%SZ)","mode":"on_demand_atomic_swap"}
EOF

# True atomic swap with clean rollback on failure
if [[ -d "$LIVE" ]]; then
  mv "$LIVE" "$BACKUP"
fi
if ! mv "$STAGING/site" "$LIVE"; then
  echo "ERR: swap failed -- rolling back"
  if [[ -d "$BACKUP" ]]; then
    mv "$BACKUP" "$LIVE"
  fi
  exit 9
fi

# Prune old backups beyond KEEP=3 to protect shared-hosting disk quota
if compgen -G "$WORK/prev/*" >/dev/null; then
  ls -1dt "$WORK"/prev/* | tail -n +4 | xargs -r rm -rf --
fi

echo "DEPLOY_ATOMIC_OK version=$TARGET_VER sha256=$ACTUAL_SHA"
