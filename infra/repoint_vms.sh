#!/usr/bin/env bash
set -euo pipefail
GH_TOK=$(gcloud secrets versions access latest --secret=pb-github-token | tr -d '\r\n')
for pair in "vm-a:us-central1-a" "vm-b:us-central1-b"; do
  VM="${pair%%:*}"
  ZONE="${pair##*:}"
  echo "== Re-pointing $VM ($ZONE) to PhotonBounce/photonbounce-prod"
  gcloud compute ssh "$VM" --zone="$ZONE" --command="
    set -e
    echo 'Processes before:'
    ps -ef | grep -E 'gpu_worker|cpu_pool' | grep -v grep | head -n 6 || true
    # Update any local gpu_worker.py / cpu_pool_launch.py and git remotes under /content or /root or /home
    for f in \$(sudo find /content /opt /root /home -maxdepth 4 \( -name 'gpu_worker.py' -o -name 'cpu_pool_launch.py' -o -name 'fleet_watchdog.py' -o -name '*.sh' \) 2>/dev/null); do
      if sudo grep -q 'PhotonBounce/photonbounce' \"\$f\" 2>/dev/null; then
        sudo sed -i 's|PhotonBounce/photonbounce\.git|PhotonBounce/photonbounce-prod.git|g; s|PhotonBounce/photonbounce|PhotonBounce/photonbounce-prod|g; s|photonbounce/photonbounce|PhotonBounce/photonbounce-prod|g' \"\$f\"
        echo \"  patched \$f\"
      fi
    done
    for d in \$(sudo find /content /opt /root /home -maxdepth 4 -name '.git' -type d 2>/dev/null); do
      repo=\$(dirname \"\$d\")
      url=\$(sudo git -C \"\$repo\" remote get-url origin 2>/dev/null || true)
      if echo \"\$url\" | grep -q 'PhotonBounce/photonbounce'; then
        new_url=\$(echo \"\$url\" | sed 's|PhotonBounce/photonbounce\.git|PhotonBounce/photonbounce-prod.git|g; s|PhotonBounce/photonbounce|PhotonBounce/photonbounce-prod|g')
        sudo git -C \"\$repo\" remote set-url origin \"\$new_url\"
        sudo git -C \"\$repo\" fetch origin mudel-master --depth=1 2>/dev/null && sudo git -C \"\$repo\" reset --hard origin/mudel-master 2>/dev/null || true
        echo \"  repointed git repo \$repo\"
      fi
    done
    # Restart worker processes so they pick up the new repo immediately
    sudo pkill -f '[g]pu_worker.py' || true
    sleep 2
    echo 'Processes after restart trigger:'
    ps -ef | grep -E 'gpu_worker|cpu_pool' | grep -v grep | head -n 6 || true
  " || echo "WARN: $VM ssh failed"
done
echo "== REPOINT_DONE"
