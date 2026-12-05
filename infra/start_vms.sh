#!/usr/bin/env bash
set -euo pipefail
for pair in "vm-a:us-central1-a" "vm-b:us-central1-b"; do
  VM="${pair%%:*}"
  ZONE="${pair##*:}"
  echo "== Starting $VM ($ZONE) on PhotonBounce/photonbounce-prod"
  {
    printf 'GITHUB_TOKEN=%s\n' "$(gcloud secrets versions access latest --secret=pb-github-pc-pat | tr -d '\r\n')"
  } | gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo tee /etc/fleet-seat.env >/dev/null && sudo chmod 600 /etc/fleet-seat.env"
  gcloud compute ssh "$VM" --zone="$ZONE" --command="
    sudo python3 -c 'import glob,re
for p in glob.glob(\"/content/*.py\"):
    t = open(p).read()
    t2 = re.sub(r\"PhotonBounce/photonbounce(?:-prod)*\", \"PhotonBounce/photonbounce-prod\", t)
    if t2 != t: open(p, \"w\").write(t2); print(\"fixed\", p)'
    sudo killall -9 python3 2>/dev/null || true
    sudo bash -c 'set -a; . /etc/fleet-seat.env; set +a; nohup python3 /content/run_seat.py >/var/log/fleet-seat.log 2>&1 </dev/null &'
    sleep 8
    echo '--- ps ---'
    ps -ef | grep -E 'run_seat|gpu_worker' | grep -v grep | head -n 6 || true
    echo '--- tail /var/log/fleet-seat.log ---'
    tail -n 6 /var/log/fleet-seat.log 2>/dev/null || true
  " || echo "WARN: $VM failed"
done
echo "== START_VMS_DONE"
