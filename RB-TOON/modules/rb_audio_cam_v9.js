// RB v9.0 Module — 11 Named Direct-Select Concert Cameras + Precision Vocal Isolation
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_CAMS_V9 = {
  auto:         { pos: new THREE.Vector3(0, 4.4, 13.4),    look: new THREE.Vector3(0, 1.9, -0.4),     label: 'Auto Director' },
  wide:         { pos: new THREE.Vector3(0, 4.4, 13.4),    look: new THREE.Vector3(0, 1.9, -0.4),     label: 'Wide Arena' },
  singer:       { pos: new THREE.Vector3(-0.35, 2.35, 5.05), look: new THREE.Vector3(-0.55, 1.95, 2.05), label: 'Lead Singer (VOX-04)' },
  duet:         { pos: new THREE.Vector3(1.15, 2.35, 5.05), look: new THREE.Vector3(0.85, 1.90, 2.00),  label: 'Co-Soloist (DUET-05)' },
  divas:        { pos: new THREE.Vector3(-4.5, 2.45, 5.35), look: new THREE.Vector3(-4.65, 1.75, 0.55), label: 'Dancing Divas (3x)' },
  guitar:       { pos: new THREE.Vector3(-4.2, 2.35, 4.65), look: new THREE.Vector3(-2.65, 1.65, 1.15), label: 'Lead Guitar (LEAD-01)' },
  guitar_hands: { pos: new THREE.Vector3(-2.15, 1.72, 2.95), look: new THREE.Vector3(-2.68, 1.48, 1.38), label: 'Guitar Hand Contact' },
  bass:         { pos: new THREE.Vector3(4.5, 2.35, 4.75),  look: new THREE.Vector3(2.85, 1.65, 1.05),  label: 'Bass Guitar (BASS-02)' },
  drums_orbit:  { pos: new THREE.Vector3(0.8, 3.85, 2.6),   look: new THREE.Vector3(0, 1.75, -2.0),     label: 'Rishad 45pc 360°' },
  drums_pedal:  { pos: new THREE.Vector3(1.35, 0.92, -0.15), look: new THREE.Vector3(0.15, 0.58, -1.78), label: 'Zmey Gorynych Pedals' },
  drums_sticks: { pos: new THREE.Vector3(-1.45, 2.75, 0.15), look: new THREE.Vector3(0.0, 1.72, -1.85),  label: 'Drumstick Contact' },
  crowd_sweep:  { pos: new THREE.Vector3(6.8, 5.5, 11.0),   look: new THREE.Vector3(0, 1.7, -0.5),      label: 'Arena Crane Sweep' }
};

export function createConcertDirectorV9() {
  let camMode = 'auto';
  let autoTarget = 'wide';
  let lastSwitchMs = 0;
  let drumShotIdx = 0;
  const desiredPos = CONCERT_CAMS_V9.wide.pos.clone();
  const desiredLook = CONCERT_CAMS_V9.wide.look.clone();
  const env = { drums: 0, guitar: 0, bass: 0, vocal: 0, harmony: 0, fullBand: 0 };

  function setMode(m) { camMode = CONCERT_CAMS_V9[m] ? m : 'auto'; }
  function getMode() { return camMode; }

  function update(t, dt, nowMs, energies, { camera, controls, userOrbitUntil, hudCamEl, isBandPlaying, instantSnap = false }) {
    const { eKick, eSnare, eBass, eGuitar, eVocal, eHarmony } = energies;
    env.drums   = THREE.MathUtils.lerp(env.drums,   eKick * 0.75 + eSnare * 1.05, dt * 2.8);
    env.guitar  = THREE.MathUtils.lerp(env.guitar,  eGuitar * 1.05, dt * 2.4);
    env.bass    = THREE.MathUtils.lerp(env.bass,    eBass * 1.05, dt * 2.4);
    env.vocal   = THREE.MathUtils.lerp(env.vocal,   eVocal * 1.65, dt * 3.2);
    env.harmony = THREE.MathUtils.lerp(env.harmony, eHarmony * 1.50, dt * 2.8);

    if (camMode === 'auto' && nowMs - lastSwitchMs > 2800) {
      let best = 'wide';
      if (env.drums > 0.42 && env.drums >= env.vocal * 0.95) {
        const drumCams = ['drums_orbit', 'drums_pedal', 'drums_sticks'];
        best = drumCams[drumShotIdx % drumCams.length];
        drumShotIdx++;
      } else if (env.harmony > 0.20 && env.harmony > env.vocal * 0.72) {
        best = 'divas';
      } else if (env.vocal > 0.15) {
        best = (Math.floor(t / 5) % 2 === 0) ? 'singer' : 'duet';
      } else if (isBandPlaying) {
        const ranked = [['guitar', env.guitar], ['bass', env.bass], ['drums_orbit', env.drums], ['divas', 0.14]].sort((a, b) => b[1] - a[1]);
        if (ranked[0][1] > 0.15) best = ranked[0][0];
      }
      if (best !== autoTarget) {
        autoTarget = best;
        lastSwitchMs = nowMs;
        if (hudCamEl) hudCamEl.textContent = 'AUTO · ' + CONCERT_CAMS_V9[best].label.toUpperCase();
      }
    }

    const activeKey = camMode === 'auto' ? autoTarget : camMode;
    const preset = CONCERT_CAMS_V9[activeKey] || CONCERT_CAMS_V9.wide;
    if (nowMs > userOrbitUntil) {
      desiredPos.copy(preset.pos);
      desiredLook.copy(preset.look);
      if (activeKey === 'drums_orbit') {
        const ang = t * 0.55;
        desiredPos.set(Math.sin(ang) * 4.4, 3.2 + Math.sin(t * 0.8) * 0.5, -1.9 + Math.cos(ang) * 4.2);
      } else if (activeKey === 'crowd_sweep') {
        desiredPos.x = Math.sin(t * 0.35) * 7.6;
        desiredPos.y = 4.7 + Math.cos(t * 0.4) * 0.85;
      } else if (!instantSnap) {
        desiredPos.x += Math.sin(t * 0.45) * 0.18;
        desiredPos.y += Math.cos(t * 0.35) * 0.08;
      }

      if (instantSnap) {
        camera.position.copy(desiredPos);
        controls.target.copy(desiredLook);
      } else {
        camera.position.lerp(desiredPos, dt * 3.2);
        controls.target.lerp(desiredLook, dt * 3.5);
      }
    }
    return activeKey;
  }

  return { setMode, getMode, update, env };
}

export function computeVocalIsolationV9({
  isVocalPlaying, isBandPlaying, autoVocalExtractEnabled,
  rmsVocal, rmsMidVoc, rmsSideVoc, eKick, eSnare, vocalGainBoost = 1.1
}) {
  let eLeadVocal = 0;
  let eDivaVocal = 0;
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
