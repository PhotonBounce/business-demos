#!/usr/bin/env bash
set -euo pipefail
for pair in "vm-a:us-central1-a" "vm-b:us-central1-b"; do
  VM="${pair%%:*}"
  ZONE="${pair##*:}"
  echo "== Starting $VM ($ZONE) on PhotonBounce/photonbounce-prod"
  {
    printf 'GITHUB_TOKEN=%s\n' "$(gcloud secrets versions access latest --secret=pb-github-token | tr -d '\r\n')"
  } | gcloud compute ssh "$VM" --zone="$ZONE" --command="sudo tee /etc/fleet-seat.env >/dev/null && sudo chmod 600 /etc/fleet-seat.env"
  gcloud compute ssh "$VM" --zone="$ZONE" --command="
    sudo sed -i 's|PhotonBounce/photonbounce\.git|PhotonBounce/photonbounce-prod.git|g; s|PhotonBounce/photonbounce|PhotonBounce/photonbounce-prod|g' /content/run_seat.py /content/cpu_pool_launch.py /content/gpu_worker.py 2>/dev/null || true
    sudo killall -9 python3 2>/dev/null || true
    sudo bash -c 'set -a; . /etc/fleet-seat.env; set +a; nohup python3 /content/run_seat.py >/tmp/seat.log 2>&1 </dev/null &'
    sleep 6
    echo '--- ps ---'
    ps -ef | grep -E 'run_seat|gpu_worker' | grep -v grep | head -n 6 || true
    echo '--- tail /tmp/seat.log ---'
    tail -n 6 /tmp/seat.log 2>/dev/null || true
  " || echo "WARN: $VM failed"
done
echo "== START_VMS_DONE"
