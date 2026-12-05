#!/usr/bin/env bash
set -euo pipefail
VM="fleet-nudger-micro"
ZONE="us-central1-a"
GEM_URL="https://raw.githubusercontent.com/PhotonBounce/business-demos/b759dba6b8/infra/gemini_brain.py"

echo "== 1. Checking secret HTTP validity (codes only, never echoed)"
GH_SECRET="pb-github-token"
for s in pb-github-pc-pat pb-github-token; do
  code=$(curl -so /dev/null -w "%{http_code}" -H "Authorization: token $(gcloud secrets versions access latest --secret=$s | tr -d '\r\n')" https://api.github.com/user || echo 000)
  echo "  $s -> HTTP $code"
  if [ "$code" = "200" ] && [ -z "$GH_SECRET" ]; then GH_SECRET="$s"; fi
done

ANTH_CODE=$(curl -so /dev/null -w "%{http_code}" -H "x-api-key: $(gcloud secrets versions access latest --secret=pb-anthropic-api-key | tr -d '\r\n')" -H "anthropic-version: 2023-06-01" https://api.anthropic.com/v1/models || echo 000)
echo "  pb-anthropic-api-key -> HTTP $ANTH_CODE"

GEM_CODE=$(curl -so /dev/null -w "%{http_code}" "https://generativelanguage.googleapis.com/v1beta/models?key=$(gcloud secrets versions access latest --secret=pb-gemini-key-1 | tr -d '\r\n')" || echo 000)
echo "  pb-gemini-key-1 -> HTTP $GEM_CODE"

if [ -z "$GH_SECRET" ]; then
  echo "ERROR: no valid GitHub token in Secret Manager"
  exit 1
fi

echo "== 2. Updating Opus secrets.env with live $GH_SECRET and deploying Gemini API Brain on $VM"
gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo mkdir -p /opt/gemini-api-brain /etc/gemini-api-brain /var/lib/gemini-api-brain && sudo chmod 700 /etc/gemini-api-brain"

{
  printf 'ANTHROPIC_API_KEY=%s\n' "$(gcloud secrets versions access latest --secret=pb-anthropic-api-key | tr -d '\r\n')"
  printf 'GITHUB_TOKEN=%s\n' "$(gcloud secrets versions access latest --secret=$GH_SECRET | tr -d '\r\n')"
} | gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo tee /etc/claude-opus-brain/secrets.env >/dev/null && sudo chmod 600 /etc/claude-opus-brain/secrets.env"

{
  printf 'GEMINI_API_KEY=%s\n' "$(gcloud secrets versions access latest --secret=pb-gemini-key-1 | tr -d '\r\n')"
  printf 'GITHUB_TOKEN=%s\n' "$(gcloud secrets versions access latest --secret=$GH_SECRET | tr -d '\r\n')"
} | gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo tee /etc/gemini-api-brain/secrets.env >/dev/null && sudo chmod 600 /etc/gemini-api-brain/secrets.env"

gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo curl -fsSL '$GEM_URL' -o /opt/gemini-api-brain/gemini_brain.py && sudo chmod 755 /opt/gemini-api-brain/gemini_brain.py && sudo tee /etc/systemd/system/gemini-api-brain.service >/dev/null <<'UNIT'
[Unit]
Description=PhotonBounce Persistent Google/Gemini API Brain (1-Key Flash/Pro)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
EnvironmentFile=/etc/gemini-api-brain/secrets.env
ExecStart=/usr/bin/python3 /opt/gemini-api-brain/gemini_brain.py
WorkingDirectory=/var/lib/gemini-api-brain
Restart=always
RestartSec=15
User=root

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl restart claude-opus-brain.service
sudo systemctl enable gemini-api-brain.service
sudo systemctl restart gemini-api-brain.service
sleep 12
echo '=== OPUS_STATE ==='
sudo systemctl is-active claude-opus-brain.service || true
sudo journalctl -u claude-opus-brain.service -n 8 --no-pager
echo '=== GEMINI_STATE ==='
sudo systemctl is-active gemini-api-brain.service || true
sudo journalctl -u gemini-api-brain.service -n 8 --no-pager
"
