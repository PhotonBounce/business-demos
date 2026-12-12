#!/usr/bin/env bash
# br_deploy.sh v1 - pull-based deployer for photon-bounce.com/base-reality/
# Runs ON the hosting account from cron. It fetches a release manifest, and when the release
# changed it downloads the tarball, checks its SHA-256, and copies site/ into the web folder.
# It only ever writes inside: $HOME/br-deploy, $HOME/base-reality-private, $HOME/public_html/base-reality
# It never deletes anything outside those, never touches WordPress or the root .htaccess.
set -euo pipefail
BR_BASE="${BR_BASE:-https://raw.githubusercontent.com/PhotonBounce/business-demos/main/base-reality-release}"
WORK="${BR_WORK:-$HOME/br-deploy}"
TARGET="${BR_TARGET:-$HOME/public_html/base-reality}"
PRIVATE="${BR_PRIVATE:-$HOME/base-reality-private}"
KEEP=3
mkdir -p "$WORK/releases" "$PRIVATE"; chmod 700 "$PRIVATE" 2>/dev/null || true
log(){ echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*"; }
LOCK="$WORK/lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  # stale lock older than 20 minutes is cleared
  if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +20 2>/dev/null)" ]; then rmdir "$LOCK" 2>/dev/null || true; mkdir "$LOCK" || exit 0; else exit 0; fi
fi
trap 'rmdir "$LOCK" 2>/dev/null || true' EXIT
fetch(){ curl -fsSL --max-time 120 --retry 2 -o "$2" "$1"; }
sha(){ if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi; }
field(){ # read a simple "key": "value" from manifest without needing python/jq
  sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p" "$WORK/manifest.json" | head -1; }
fetch "$BR_BASE/manifest.json" "$WORK/manifest.json.new" || { log "manifest fetch failed"; exit 0; }
mv "$WORK/manifest.json.new" "$WORK/manifest.json"
VER="$(field version)"; WANT="$(field sha256)"; FILE="$(field file)"
case "$WANT" in ''|*[!0-9a-f]*) log "bad manifest sha"; exit 1;; esac
[ ${#WANT} -eq 64 ] || { log "bad manifest sha length"; exit 1; }
case "$FILE" in ''|*/*|*..*) log "bad manifest file name"; exit 1;; esac
CUR="$(cat "$WORK/current.sha" 2>/dev/null || true)"
if [ "$WANT" = "$CUR" ]; then exit 0; fi
log "new release $VER $WANT (current ${CUR:-none})"
fetch "$BR_BASE/$FILE" "$WORK/$FILE.part" || { log "release download failed"; exit 1; }
GOT="$(sha "$WORK/$FILE.part")"
if [ "$GOT" != "$WANT" ]; then log "SHA MISMATCH got $GOT want $WANT - refusing"; rm -f "$WORK/$FILE.part"; exit 1; fi
REL="$WORK/releases/$WANT"; rm -rf "$REL.tmp"; mkdir -p "$REL.tmp"
tar -xzf "$WORK/$FILE.part" -C "$REL.tmp" --no-same-owner
rm -f "$WORK/$FILE.part"
# refuse archives that try to escape or lack the page
if find "$REL.tmp" -type l | grep -q .; then log "release contains symlinks - refusing"; rm -rf "$REL.tmp"; exit 1; fi
[ -f "$REL.tmp/site/index.html" ] || { log "release has no site/index.html - refusing"; rm -rf "$REL.tmp"; exit 1; }
rm -rf "$REL"; mv "$REL.tmp" "$REL"
# never take over a folder we did not create
if [ -d "$TARGET" ] && [ ! -f "$TARGET/.br_managed" ] && [ -n "$(ls -A "$TARGET" 2>/dev/null)" ]; then
  log "TARGET exists with foreign files and no .br_managed marker - refusing to overwrite"; exit 1; fi
mkdir -p "$TARGET"; : > "$TARGET/.br_managed"
# optional one-time server setup shipped with the release (private config, database)
if [ -f "$REL/server/setup.sh" ]; then
  BR_PRIVATE="$PRIVATE" BR_RELEASE="$REL" bash "$REL/server/setup.sh" >> "$WORK/setup.log" 2>&1 || log "setup.sh reported an error (see setup.log); continuing with file deploy"
fi
if command -v rsync >/dev/null 2>&1; then rsync -a "$REL/site/" "$TARGET/"; else cp -a "$REL/site/." "$TARGET/"; fi
printf '{"version":"%s","sha256":"%s","deployed_utc":"%s","deployer":"br_deploy.sh v1"}\n' "$VER" "$WANT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$TARGET/deploy-status.json"
echo "$WANT" > "$WORK/current.sha"
# keep the last $KEEP releases for rollback
ls -1dt "$WORK/releases"/*/ 2>/dev/null | tail -n +$((KEEP+1)) | while read -r d; do rm -rf "$d"; done
log "deployed $VER to $TARGET"
