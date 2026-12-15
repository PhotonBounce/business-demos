// RB v10.0 Module — Fixed Multi-Member Auto Director (Never Locks on Drummer!) + 12 Named Cameras + Vocal Isolation
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_CAMS_V10 = {
  auto:         { pos: new THREE.Vector3(0, 4.2, 13.0),     look: new THREE.Vector3(0, 1.85, -0.4),    label: 'Auto Director (All Band)', member: 'wide' },
  wide:         { pos: new THREE.Vector3(0, 4.2, 13.0),     look: new THREE.Vector3(0, 1.85, -0.4),    label: 'Wide Arena',               member: 'wide' },
  singer:       { pos: new THREE.Vector3(-0.35, 2.25, 4.85), look: new THREE.Vector3(-0.55, 1.88, 2.05), label: 'Lead Singer (VOX-04)',    member: 'singer' },
  duet:         { pos: new THREE.Vector3(1.15, 2.25, 4.85), look: new THREE.Vector3(0.85, 1.84, 2.00), label: 'Co-Soloist (DUET-05)',     member: 'duet' },
  divas:        { pos: new THREE.Vector3(-4.5, 2.35, 5.15), look: new THREE.Vector3(-4.65, 1.72, 0.55), label: 'Dancing Divas (3x)',       member: 'divas' },
  guitar:       { pos: new THREE.Vector3(-4.1, 2.25, 4.55), look: new THREE.Vector3(-2.65, 1.62, 1.15), label: 'Lead Guitar (LEAD-01)',   member: 'guitar' },
  guitar_hands: { pos: new THREE.Vector3(-2.12, 1.68, 2.85), look: new THREE.Vector3(-2.66, 1.46, 1.38), label: 'Guitar Hand Contact',     member: 'guitar' },
  bass:         { pos: new THREE.Vector3(4.4, 2.25, 4.65),  look: new THREE.Vector3(2.85, 1.62, 1.05), label: 'Bass Guitar (BASS-02)',    member: 'bass' },
  drums_orbit:  { pos: new THREE.Vector3(0.9, 3.7, 2.5),    look: new THREE.Vector3(0, 1.70, -1.95),   label: 'Rishad 45pc 360°',         member: 'drums' },
  drums_pedal:  { pos: new THREE.Vector3(1.30, 0.88, -0.15), look: new THREE.Vector3(0.15, 0.54, -1.78), label: 'Zmey Gorynych Pedals',    member: 'drums' },
  drums_sticks: { pos: new THREE.Vector3(-1.42, 2.65, 0.15), look: new THREE.Vector3(0.0, 1.65, -1.85), label: 'Drumstick Contact',       member: 'drums' },
  crowd_sweep:  { pos: new THREE.Vector3(6.6, 5.2, 10.6),   look: new THREE.Vector3(0, 1.70, -0.4),    label: 'Arena Crane Sweep',        member: 'wide' }
};

// Balanced multi-camera rotation sequence — guarantees EVERY band member gets real screen time!
const AUTO_ROTATION = [
  'wide', 'singer', 'guitar', 'duet', 'divas', 'bass', 'drums_orbit',
  'crowd_sweep', 'guitar_hands', 'singer', 'drums_sticks', 'divas', 'duet', 'bass', 'drums_pedal'
];

export function createConcertDirectorV10() {
  let camMode = 'auto';
  let autoTarget = 'wide';
  let rotIdx = 0;
  let lastSwitchMs = 0;
  const memberLastShown = {};
  const desiredPos = CONCERT_CAMS_V10.wide.pos.clone();
  const desiredLook = CONCERT_CAMS_V10.wide.look.clone();

  function setMode(m) { camMode = CONCERT_CAMS_V10[m] ? m : 'auto'; }
  function getMode() { return camMode; }
  function getAutoTarget() { return autoTarget; }

  function update(t, dt, nowMs, energies, { camera, controls, userOrbitUntil, hudCamEl, isBandPlaying, instantSnap = false }) {
    const { eKick, eSnare, eBass, eGuitar, eVocal, eHarmony } = energies;

    // Real TV Concert Director: switches every ~3.8s across ALL band members with strict 12s per-member cooldown!
    const switchInterval = isBandPlaying ? 3800 : 5200;
    if (camMode === 'auto' && nowMs - lastSwitchMs > switchInterval) {
      let chosen = null;
      const canShow = (key) => {
        const mem = CONCERT_CAMS_V10[key].member;
        return (nowMs - (memberLastShown[mem] || 0)) > 11500;
      };

      // Energy-aware spotlight ONLY if that member hasn't hogged the camera recently!
      if (isBandPlaying && eVocal > 0.22 && canShow('singer')) {
        chosen = (rotIdx % 2 === 0) ? 'singer' : 'duet';
      } else if (isBandPlaying && eHarmony > 0.22 && canShow('divas')) {
        chosen = 'divas';
      } else if (isBandPlaying && eGuitar > 0.34 && canShow('guitar')) {
        chosen = (rotIdx % 3 === 0) ? 'guitar_hands' : 'guitar';
      } else if (isBandPlaying && eBass > 0.36 && canShow('bass')) {
        chosen = 'bass';
      } else if (isBandPlaying && (eKick + eSnare) > 0.95 && canShow('drums_orbit')) {
        chosen = ['drums_orbit', 'drums_sticks', 'drums_pedal'][rotIdx % 3];
      }

      // Otherwise advance smoothly through the full-band rotation so EVERY member gets featured!
      if (!chosen) {
        for (let tries = 0; tries < AUTO_ROTATION.length; tries++) {
          const cand = AUTO_ROTATION[(rotIdx + tries) % AUTO_ROTATION.length];
          if (cand !== autoTarget) {
            chosen = cand;
            rotIdx = (rotIdx + tries + 1) % AUTO_ROTATION.length;
            break;
          }
        }
      } else {
        rotIdx = (rotIdx + 1) % AUTO_ROTATION.length;
      }

      if (chosen && chosen !== autoTarget) {
        autoTarget = chosen;
        lastSwitchMs = nowMs;
        memberLastShown[CONCERT_CAMS_V10[chosen].member] = nowMs;
        if (hudCamEl) hudCamEl.textContent = 'AUTO · ' + CONCERT_CAMS_V10[chosen].label.toUpperCase();
      }
    }

    const activeKey = camMode === 'auto' ? autoTarget : camMode;
    const preset = CONCERT_CAMS_V10[activeKey] || CONCERT_CAMS_V10.wide;
    if (nowMs > userOrbitUntil) {
      desiredPos.copy(preset.pos);
      desiredLook.copy(preset.look);

      // Cinematic live-set camera motion on EVERY shot (dolly, crane, subtle handheld sway, 360 orbit!)
      if (activeKey === 'drums_orbit') {
        const ang = t * 0.48;
        desiredPos.set(Math.sin(ang) * 4.3, 3.15 + Math.sin(t * 0.7) * 0.45, -1.9 + Math.cos(ang) * 4.1);
      } else if (activeKey === 'crowd_sweep') {
        desiredPos.x = Math.sin(t * 0.34) * 7.8;
        desiredPos.y = 4.6 + Math.cos(t * 0.38) * 0.9;
      } else if (activeKey === 'wide') {
        desiredPos.x += Math.sin(t * 0.28) * 1.65;
        desiredPos.y += Math.cos(t * 0.24) * 0.35;
      } else if (!instantSnap) {
        // Gentle pro dolly-arc around the active soloist / guitarist / divas!
        desiredPos.x += Math.sin(t * 0.52) * 0.42;
        desiredPos.y += Math.cos(t * 0.42) * 0.14;
        desiredPos.z += Math.sin(t * 0.35) * 0.22;
      }

      if (instantSnap) {
        camera.position.copy(desiredPos);
        controls.target.copy(desiredLook);
      } else {
        camera.position.lerp(desiredPos, dt * 2.8);
        controls.target.lerp(desiredLook, dt * 3.2);
      }
    }
    return activeKey;
  }

  return { setMode, getMode, getAutoTarget, update };
}

export function computeVocalIsolationV10({
  isVocalPlaying, isBandPlaying, autoVocalExtractEnabled,
  rmsVocal, rmsMidVoc, rmsSideVoc, eKick, eSnare, vocalGainBoost = 1.15
}) {
  let eLeadVocal = 0, eDivaVocal = 0;
  if (isVocalPlaying) {
    eLeadVocal = Math.min(1, rmsVocal * 5.0 * vocalGainBoost);
    eDivaVocal = Math.min(1, eLeadVocal * 0.92);
  } else if (isBandPlaying && autoVocalExtractEnabled) {
    const drumDuck = Math.max(0.18, 1.0 - (eKick * 0.42 + eSnare * 0.52));
    const centerExcess = Math.max(0, rmsMidVoc - rmsSideVoc * 0.78);
    if (rmsMidVoc > 0.020 && centerExcess > 0.007) {
      eLeadVocal = Math.min(1, centerExcess * 8.2 * drumDuck * vocalGainBoost);
    }
    const sideHarmony = (eLeadVocal > 0.05 && rmsSideVoc > 0.016) ? Math.min(1, rmsSideVoc * 5.6 * drumDuck) : 0;
    eDivaVocal = Math.min(1, Math.max(eLeadVocal * 0.88, sideHarmony * 1.18));
  }
  return { eLeadVocal, eDivaVocal };
}
