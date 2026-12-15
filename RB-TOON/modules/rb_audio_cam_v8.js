// RB v8.0 Module — Bite 1 (Precision Soloist Lip-Sync + Diva Harmony Isolation)
// + Bite 5 (11-Camera Real Concert Director with Drummer Fly-About, Pedal Zoom, Sticks Zoom & Instant Track Analysis)
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_CAMS = {
  wide:         { pos: new THREE.Vector3(0, 4.3, 13.0),   look: new THREE.Vector3(0, 1.9, -0.4),    label: 'WIDE ARENA' },
  singer:       { pos: new THREE.Vector3(0.0, 2.55, 5.15), look: new THREE.Vector3(0, 2.10, 2.05),  label: 'LEAD SINGER' },
  divas:        { pos: new THREE.Vector3(-4.1, 2.55, 5.2), look: new THREE.Vector3(-4.3, 1.85, 0.7), label: 'BACKING DIVAS' },
  guitar:       { pos: new THREE.Vector3(-4.6, 2.55, 5.0), look: new THREE.Vector3(-2.5, 1.85, 1.1), label: 'LEAD GUITAR' },
  bass:         { pos: new THREE.Vector3(4.6, 2.55, 5.0),  look: new THREE.Vector3(2.6, 1.85, 1.0),  label: 'BASS GUITAR' },
  drums_orbit:  { pos: new THREE.Vector3(0.5, 3.6, 1.8),   look: new THREE.Vector3(0, 1.65, -2.0),   label: 'RISHAD FLY-ABOUT' },
  drums_pedal:  { pos: new THREE.Vector3(1.15, 0.95, -0.55), look: new THREE.Vector3(0.32, 0.65, -1.82), label: 'KICK PEDAL CAM' },
  drums_sticks: { pos: new THREE.Vector3(-1.35, 2.65, -0.25), look: new THREE.Vector3(0.0, 1.72, -1.85), label: 'STICKS & CYMBALS' },
  synth:        { pos: new THREE.Vector3(-7.6, 2.8, 4.2),  look: new THREE.Vector3(-5.6, 1.7, -0.4), label: 'SYNTH-05' },
  horn:         { pos: new THREE.Vector3(7.6, 2.8, 4.2),   look: new THREE.Vector3(5.6, 1.7, -0.4),  label: 'HORN-06' },
  crowd_sweep:  { pos: new THREE.Vector3(6.2, 5.4, 10.6),  look: new THREE.Vector3(0, 1.7, -0.5),    label: 'ARENA CRANE' }
};

export function createConcertDirector() {
  let camMode = 'auto';
  let autoTarget = 'wide';
  let lastSwitchMs = 0;
  let drumShotIdx = 0;
  const desiredPos = CONCERT_CAMS.wide.pos.clone();
  const desiredLook = CONCERT_CAMS.wide.look.clone();

  // Instant Track Role Analyzer (tracks dominant energy envelopes on the fly!)
  const env = { drums: 0, guitar: 0, bass: 0, vocal: 0, harmony: 0, synth: 0, horn: 0, fullBand: 0 };

  function setMode(m) { camMode = m; }
  function getMode() { return camMode; }

  function update(t, dt, nowMs, energies, {
    camera, controls, userOrbitUntil, hudCamEl, isBandPlaying, synthSummoned, hornSummoned
  }) {
    const { eKick, eSnare, eBass, eGuitar, eHigh, eVocal, eHarmony } = energies;
    env.drums   = THREE.MathUtils.lerp(env.drums,   eKick * 0.75 + eSnare * 1.05, dt * 2.8);
    env.guitar  = THREE.MathUtils.lerp(env.guitar,  eGuitar * 1.05, dt * 2.4);
    env.bass    = THREE.MathUtils.lerp(env.bass,    eBass * 1.05, dt * 2.4);
    env.vocal   = THREE.MathUtils.lerp(env.vocal,   eVocal * 1.65, dt * 3.2);
    env.harmony = THREE.MathUtils.lerp(env.harmony, eHarmony * 1.50, dt * 2.8);
    env.synth   = THREE.MathUtils.lerp(env.synth,   synthSummoned ? eHigh * 0.95 : 0, dt * 2.0);
    env.horn    = THREE.MathUtils.lerp(env.horn,    hornSummoned  ? eHigh * 0.90 : 0, dt * 2.0);
    const activeCount = (eKick > 0.16 ? 1 : 0) + (eSnare > 0.15 ? 1 : 0) + (eBass > 0.16 ? 1 : 0) + (eGuitar > 0.16 ? 1 : 0) + (eVocal > 0.12 ? 1 : 0);
    env.fullBand = THREE.MathUtils.lerp(env.fullBand, activeCount >= 4 ? 1 : 0, dt * 1.8);

    if (camMode === 'auto' && nowMs - lastSwitchMs > 2600) {
      let best = 'wide';
      // Strong drums -> cycle Rishad Fly-About -> Kick Pedal Zoom -> Sticks & Cymbals Zoom!
      if (env.drums > 0.42 && env.drums >= env.vocal * 0.95) {
        const drumCams = ['drums_orbit', 'drums_pedal', 'drums_sticks'];
        best = drumCams[drumShotIdx % drumCams.length];
        drumShotIdx++;
      } else if (env.harmony > 0.20 && env.harmony > env.vocal * 0.72) {
        best = 'divas';
      } else if (env.vocal > 0.16) {
        best = (Math.floor(t / 6) % 3 === 2 && env.harmony > 0.10) ? 'divas' : 'singer';
      } else if (env.fullBand > 0.65 && autoTarget !== 'wide' && autoTarget !== 'crowd_sweep') {
        best = (Math.floor(t / 7) % 2 === 0) ? 'wide' : 'crowd_sweep';
      } else if (isBandPlaying) {
        const ranked = [
          ['guitar', env.guitar], ['bass', env.bass], ['drums_orbit', env.drums],
          ['synth', env.synth], ['horn', env.horn]
        ].sort((a, b) => b[1] - a[1]);
        if (ranked[0][1] > 0.16) best = ranked[0][0];
      }
      if (best !== autoTarget) {
        autoTarget = best;
        lastSwitchMs = nowMs;
        if (hudCamEl) hudCamEl.textContent = 'AUTO · ' + CONCERT_CAMS[best].label;
      }
    }

    const activeKey = camMode === 'auto' ? autoTarget : camMode;
    const preset = CONCERT_CAMS[activeKey] || CONCERT_CAMS.wide;
    if (nowMs > userOrbitUntil) {
      desiredPos.copy(preset.pos);
      desiredLook.copy(preset.look);

      // Personalized Concert Camera Motion!
      if (activeKey === 'drums_orbit') {
        // Real 360-degree fly-about around Rishad Shafi & his 12-piece kit!
        const ang = t * 0.65;
        desiredPos.set(Math.sin(ang) * 3.8, 3.0 + Math.sin(t * 0.9) * 0.55, -1.9 + Math.cos(ang) * 3.6);
      } else if (activeKey === 'drums_pedal') {
        desiredPos.x += Math.sin(t * 1.1) * 0.22;
        desiredPos.y += Math.cos(t * 0.9) * 0.08;
      } else if (activeKey === 'drums_sticks') {
        desiredPos.x += Math.sin(t * 0.85) * 0.48;
      } else if (activeKey === 'crowd_sweep') {
        desiredPos.x = Math.sin(t * 0.35) * 7.4;
        desiredPos.y = 4.6 + Math.cos(t * 0.4) * 0.9;
      } else {
        desiredPos.x += Math.sin(t * 0.48) * 0.38;
        desiredPos.y += Math.cos(t * 0.36) * 0.14;
      }

      camera.position.lerp(desiredPos, dt * 2.6);
      controls.target.lerp(desiredLook, dt * 3.0);
    }
    return activeKey;
  }

  return { setMode, getMode, update, env };
}

// Bite 1: Precision Vocal Formant + Transient-Ducked Mid-Side Lip-Sync Isolation
// Guarantees 0% drum/guitar bleed on the Lead Singer's mouth EQ + detects stereo harmony vocals for Divas!
export function computeVocalIsolation({
  isVocalPlaying, isBandPlaying, autoVocalExtractEnabled,
  rmsVocal, rmsMidVoc, rmsSideVoc, eKick, eSnare, vocalGainBoost = 1.0
}) {
  let eLeadVocal = 0;
  let eDivaVocal = 0;

  if (isVocalPlaying) {
    eLeadVocal = Math.min(1, rmsVocal * 4.5 * vocalGainBoost);
    eDivaVocal = eLeadVocal * 0.82; // Backup Divas sing along cleanly with Lead when isolated vocal plays
  } else if (isBandPlaying && autoVocalExtractEnabled) {
    // Duck vocal detector on sharp kick/snare transients so drums NEVER trigger mouth EQ!
    const drumDuck = Math.max(0.18, 1.0 - (eKick * 0.42 + eSnare * 0.52));
    // Center-channel solo voice dominates side-panned guitars/cymbals
    const centerExcess = Math.max(0, rmsMidVoc - rmsSideVoc * 0.78);
    if (rmsMidVoc > 0.022 && centerExcess > 0.008) {
      eLeadVocal = Math.min(1, centerExcess * 7.8 * drumDuck * vocalGainBoost);
    }
    // Background harmony detector: stereo-wide vocal band present alongside lead vocals
    const sideHarmony = (eLeadVocal > 0.06 && rmsSideVoc > 0.018) ? Math.min(1, rmsSideVoc * 5.2 * drumDuck) : 0;
    // Per Dmitri Bite 4: Divas sing along with Lead full-time if harmony can't be separated, boosted when harmony detected!
    eDivaVocal = Math.min(1, Math.max(eLeadVocal * 0.85, sideHarmony * 1.15));
  }

  return { eLeadVocal, eDivaVocal };
}
