#!/usr/bin/env bash
set -euo pipefail
VM="fleet-nudger-micro"
ZONE="us-central1-a"
OPUS_URL="https://raw.githubusercontent.com/PhotonBounce/business-demos/infra/opus-brain/infra/opus_brain.py"

echo "== 1. Preparing directories on $VM"
gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo mkdir -p /opt/claude-opus-brain /etc/claude-opus-brain /var/lib/claude-opus-brain && sudo chmod 700 /etc/claude-opus-brain"

echo "== 2. Piping secrets from GCP Secret Manager to chmod 600 env file (never echoed)"
{
  printf 'ANTHROPIC_API_KEY=%s\n' "$(gcloud secrets versions access latest --secret=pb-anthropic-api-key | tr -d '\r\n')"
  printf 'GITHUB_TOKEN=%s\n' "$(gcloud secrets versions access latest --secret=pb-github-token | tr -d '\r\n')"
} | gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo tee /etc/claude-opus-brain/secrets.env >/dev/null && sudo chmod 600 /etc/claude-opus-brain/secrets.env"

echo "== 3. Installing opus_brain.py and systemd unit"
gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo curl -fsSL '$OPUS_URL' -o /opt/claude-opus-brain/opus_brain.py && sudo chmod 755 /opt/claude-opus-brain/opus_brain.py && sudo tee /etc/systemd/system/claude-opus-brain.service >/dev/null <<'UNIT'
[Unit]
Description=PhotonBounce Persistent Claude API Brain (Opus)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
EnvironmentFile=/etc/claude-opus-brain/secrets.env
ExecStart=/usr/bin/python3 /opt/claude-opus-brain/opus_brain.py
WorkingDirectory=/var/lib/claude-opus-brain
Restart=always
RestartSec=15
User=root

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now claude-opus-brain.service
sleep 15
echo '=== SERVICE_STATE ==='
sudo systemctl is-active claude-opus-brain.service
echo '=== JOURNAL ==='
sudo journalctl -u claude-opus-brain.service -n 15 --no-pager
"
