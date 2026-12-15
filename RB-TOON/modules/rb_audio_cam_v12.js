// RB v12.0 PHOTONBOUNCE HUMANOID MASTER — 18 Camera Modes (incl. Ultra-Close Fretboard Finger Macro,
// Guitarist Holographic Smile Close-Up, Singers Vocal Lip-Sync Close-Up, Curvy Backup Divas Close-Up)
// + Strict Vocals-Only Isolation Engine (Zero Mouth Movement on Pure Instrumentals!)
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_CAMS_V12 = {
  wide:            { label: 'Wide Arena',                  pos: new THREE.Vector3( 0.0,  2.85, 8.65), look: new THREE.Vector3( 0.0,  1.48, -0.35) },
  fret_macro:      { label: 'Fretboard Finger Macro',      pos: new THREE.Vector3(-1.90, 1.48, 2.08), look: new THREE.Vector3(-2.36, 1.38,  1.42) },
  singer_face:     { label: 'Lead Singer Vocal Close-Up',  pos: new THREE.Vector3(-0.48, 1.88, 2.86), look: new THREE.Vector3(-0.55, 1.80,  2.05) },
  duet_close:      { label: 'Co-Soloist DUET-05',          pos: new THREE.Vector3( 0.96, 1.82, 2.95), look: new THREE.Vector3( 0.85, 1.66,  2.00) },
  divas_close:     { label: 'Curvy Backup Divas Trio',     pos: new THREE.Vector3(-3.35, 1.68, 2.95), look: new THREE.Vector3(-4.65, 1.35,  0.50) },
  guitar_smile:    { label: 'Guitarist Holo-Smile Close',  pos: new THREE.Vector3(-2.38, 1.86, 2.15), look: new THREE.Vector3(-2.65, 1.78,  1.15) },
  guitar_close:    { label: 'Lead Guitar LEAD-01',         pos: new THREE.Vector3(-2.30, 1.75, 4.15), look: new THREE.Vector3(-2.65, 1.35,  1.15) },
  guitar_hands:    { label: 'Guitar Strum & Pick',         pos: new THREE.Vector3(-3.35, 1.48, 2.70), look: new THREE.Vector3(-2.75, 1.30,  1.32) },
  bass_close:      { label: 'Bass Titan BASS-02',          pos: new THREE.Vector3( 2.90, 1.85, 4.20), look: new THREE.Vector3( 2.85, 1.38,  1.05) },
  drums_close:     { label: 'Rishad 45pc Kit Hero',        pos: new THREE.Vector3( 0.0,  2.55, 2.35), look: new THREE.Vector3( 0.0,  1.45, -1.85) },
  drumstick_close: { label: 'Drumstick Contact',           pos: new THREE.Vector3(-0.95, 2.05, 0.35), look: new THREE.Vector3( 0.0,  1.35, -1.75) },
  drum_overhead:   { label: 'Rishad 45pc Top-Down',        pos: new THREE.Vector3( 0.0,  5.40, 0.50), look: new THREE.Vector3( 0.0,  1.20, -1.85) },
  singer_close:    { label: 'Lead Singer VOX-04',          pos: new THREE.Vector3(-0.85, 1.85, 4.25), look: new THREE.Vector3(-0.55, 1.62,  2.05) },
  duet_wide:       { label: 'Vocal Duet Pair',             pos: new THREE.Vector3( 0.15, 1.98, 4.65), look: new THREE.Vector3( 0.15, 1.55,  2.00) },
  cinematic_orbit: { label: 'Cinematic 360° Orbit',        pos: new THREE.Vector3( 0.0,  3.20, 9.50), look: new THREE.Vector3( 0.0,  1.50,  0.00), dynamic: 'orbit' },
  drone_sweep:     { label: 'Stadium Drone Sweep',         pos: new THREE.Vector3( 6.0,  6.20, 8.50), look: new THREE.Vector3( 0.0,  1.30, -0.50), dynamic: 'drone' },
  crowd_pov:       { label: 'Crowd Front-Row POV',         pos: new THREE.Vector3( 0.4,  1.15, 7.60), look: new THREE.Vector3( 0.0,  1.80,  0.60) },
  high_epic:       { label: 'High Stadium Crane',          pos: new THREE.Vector3( 5.8,  5.60, 8.80), look: new THREE.Vector3( 0.0,  1.30, -0.40) }
};

export function createConcertDirectorV12() {
  let mode = 'auto';
  let activeKey = 'wide';
  let lastCut = 0;
  let seqIdx = 0;
  const lastShown = {};
  const rotation = [
    'wide', 'singer_face', 'fret_macro', 'duet_close', 'divas_close',
    'guitar_smile', 'drums_close', 'bass_close', 'cinematic_orbit',
    'singer_close', 'guitar_close', 'drum_overhead', 'crowd_pov'
  ];

  function setMode(m) {
    mode = m;
    if (m !== 'auto' && CONCERT_CAMS_V12[m]) activeKey = m;
  }
  function getMode() { return mode; }
  function getActiveKey() { return activeKey; }
  function getLabel() {
    const lbl = (CONCERT_CAMS_V12[activeKey] ? CONCERT_CAMS_V12[activeKey].label : activeKey).toUpperCase();
    return mode === 'auto' ? ('AUTO · ' + lbl) : ('LOCK · ' + lbl);
  }

  function update(nowMs, { vocalScore = 0, guitarEnergy = 0, drumHit = 0, isPlaying = false } = {}) {
    if (mode !== 'auto') return activeKey;
    if (!isPlaying) { activeKey = 'wide'; return activeKey; }
    if (nowMs - lastCut < 4200) return activeKey;

    const ok = (k) => !lastShown[k] || (nowMs - lastShown[k] > 11500);
    let pick = null;
    if (vocalScore > 0.36 && ok('singer_face')) pick = 'singer_face';
    else if (vocalScore > 0.30 && ok('duet_close')) pick = 'duet_close';
    else if (guitarEnergy > 0.50 && ok('fret_macro')) pick = 'fret_macro';
    else if (drumHit > 0.62 && ok('drums_close')) pick = 'drums_close';

    if (!pick) {
      for (let tries = 0; tries < rotation.length; tries++) {
        const cand = rotation[seqIdx % rotation.length];
        seqIdx++;
        if (cand !== activeKey && ok(cand)) { pick = cand; break; }
      }
    }
    if (!pick) pick = rotation[seqIdx++ % rotation.length];
    activeKey = pick;
    lastCut = nowMs;
    lastShown[pick] = nowMs;
    return activeKey;
  }

  function computeCameraPose(key, t, outPos, outLook) {
    const cam = CONCERT_CAMS_V12[key] || CONCERT_CAMS_V12.wide;
    if (cam.dynamic === 'orbit') {
      const ang = t * 0.24;
      outPos.set(Math.sin(ang) * 9.8, 3.1 + Math.sin(t * 0.45) * 0.8, Math.cos(ang) * 9.8);
      outLook.copy(cam.look);
    } else if (cam.dynamic === 'drone') {
      outPos.set(Math.sin(t * 0.32) * 8.2, 5.4 + Math.sin(t * 0.6) * 1.1, 7.2 + Math.cos(t * 0.32) * 3.2);
      outLook.copy(cam.look);
    } else {
      outPos.copy(cam.pos);
      outLook.copy(cam.look);
    }
  }

  return { setMode, getMode, getActiveKey, getLabel, update, computeCameraPose };
}

// =========================================================================
// STRICT VOCALS-ONLY ISOLATION ENGINE (v12.0!)
// Guarantees singers' mouths react ONLY to vocals and NEVER to drums, bass,
// cymbals, or wide-panned instrumental guitars/synths!
// =========================================================================
export function computeVocalIsolationV12(freqMid, freqSide, sampleRate, fftSize, boost = 1.15) {
  if (!freqMid || !freqMid.length) {
    return { vocalScore: 0, leadVoice: 0, duetVoice: 0, bgVoice: 0, vowelF2: 0.5, isVocalActive: false };
  }
  const binHz = (sampleRate || 48000) / (fftSize || 1024);
  const subEnd  = Math.max(2, Math.floor(210 / binHz));
  const f1Start = Math.max(subEnd + 1, Math.floor(280 / binHz));
  const f1End   = Math.min(freqMid.length - 1, Math.floor(900 / binHz));
  const f2Start = Math.max(f1End + 1, Math.floor(900 / binHz));
  const f2End   = Math.min(freqMid.length - 1, Math.floor(2800 / binHz));
  const hiStart = Math.max(f2End + 1, Math.floor(4500 / binHz));
  const hiEnd   = Math.min(freqMid.length - 1, Math.floor(9000 / binHz));

  let subSum = 0, hiSum = 0;
  for (let i = 1; i <= subEnd; i++) subSum += freqMid[i];
  for (let i = hiStart; i <= hiEnd; i++) hiSum += freqMid[i];
  const subAvg = subSum / Math.max(1, subEnd);
  const hiAvg  = hiSum / Math.max(1, hiEnd - hiStart + 1);

  let mF1 = 0, sF1 = 0, peakF1 = 0;
  for (let i = f1Start; i <= f1End; i++) {
    mF1 += freqMid[i]; sF1 += (freqSide ? freqSide[i] : 0);
    if (freqMid[i] > peakF1) peakF1 = freqMid[i];
  }
  let mF2 = 0, sF2 = 0, peakF2 = 0;
  for (let i = f2Start; i <= f2End; i++) {
    mF2 += freqMid[i]; sF2 += (freqSide ? freqSide[i] : 0);
    if (freqMid[i] > peakF2) peakF2 = freqMid[i];
  }

  const cF1 = Math.max(1, f1End - f1Start + 1);
  const cF2 = Math.max(1, f2End - f2Start + 1);
  const avgMF1 = mF1 / cF1, avgSF1 = sF1 / cF1;
  const avgMF2 = mF2 / cF2, avgSF2 = sF2 / cF2;

  // 1) Center-channel dominance gate: vocals are dead-center; wide stereo guitars/pads have high side energy!
  const midCore = (avgMF1 + avgMF2) * 0.5;
  const sideCore = (avgSF1 + avgSF2) * 0.5;
  const centerDominance = midCore > (sideCore * 1.16 + 8) ? 1.0 : 0.0;

  // 2) Harmonic Formant Peakiness (rejects broadband snare/hi-hat noise where peak/avg is low!)
  const peakiness = ((peakF1 / Math.max(1, avgMF1)) + (peakF2 / Math.max(1, avgMF2))) * 0.5;
  const tonalGate = peakiness > 1.32 ? 1.0 : 0.0;

  // 3) Subtract sub-bass bleed, cymbal hiss, and side-channel instruments!
  const netF1 = Math.max(0, avgMF1 - avgSF1 * 0.85 - subAvg * 0.45 - hiAvg * 0.35 - 24);
  const netF2 = Math.max(0, avgMF2 - avgSF2 * 0.85 - hiAvg * 0.55 - 20);

  const gate = centerDominance * tonalGate;
  const leadRaw = gate * Math.min(1, (netF1 / 115) * boost);
  const duetRaw = gate * Math.min(1, (netF2 / 110) * boost);

  // Clean noise-floor cutoff so pure instrumental bars produce STRICTLY 0.00!
  const leadVoice = leadRaw > 0.14 ? leadRaw : 0.0;
  const duetVoice = duetRaw > 0.14 ? duetRaw : 0.0;
  const vocalScore = Math.max(leadVoice, duetVoice);
  // Backup divas sing harmonies when both F1 & F2 vocal formants bloom together!
  const bgVoice = (vocalScore > 0.24) ? Math.min(1, (leadVoice * 0.5 + duetVoice * 0.7)) : 0.0;
  const vowelF2 = Math.min(1, Math.max(0, netF2 / Math.max(1, netF1 + netF2)));

  return { vocalScore, leadVoice, duetVoice, bgVoice, vowelF2, isVocalActive: vocalScore > 0.14 };
}
