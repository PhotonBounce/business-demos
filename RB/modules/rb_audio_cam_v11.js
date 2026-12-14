// RB v11.0 OPTIMUS MASTER — 18 Named Camera Modes (incl. Fretboard Finger Macro, Optimus Close-Up,
// Cinematic 360° Orbit, Stadium Drone Sweep, Overhead Drum Rig, Crowd POV) + Fixed Non-Locking Auto Director!
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_CAMS_V11 = {
  wide:            { label: 'Wide Arena',              pos: new THREE.Vector3( 0.0, 2.85, 8.65), look: new THREE.Vector3( 0.0, 1.48, -0.35) },
  fret_macro:      { label: 'Fretboard Finger Macro',  pos: new THREE.Vector3(-1.45, 1.52, 2.55), look: new THREE.Vector3(-2.35, 1.38, 1.38) },
  optimus_face:    { label: 'Optimus Humanoid Close-Up', pos: new THREE.Vector3(-0.35, 1.82, 3.45), look: new THREE.Vector3(-0.55, 1.65, 2.05) },
  cinematic_orbit: { label: 'Cinematic 360° Orbit',    pos: new THREE.Vector3( 0.0, 3.2,  9.5), look: new THREE.Vector3( 0.0, 1.5,  0.0), dynamic: 'orbit' },
  drone_sweep:     { label: 'Stadium Drone Sweep',     pos: new THREE.Vector3( 6.0, 6.2,  8.5), look: new THREE.Vector3( 0.0, 1.3, -0.5), dynamic: 'drone' },
  crowd_pov:       { label: 'Crowd Front-Row POV',     pos: new THREE.Vector3( 0.4, 1.15, 7.6), look: new THREE.Vector3( 0.0, 1.8,  0.6) },
  drum_overhead:   { label: 'Rishad 45pc Top-Down',    pos: new THREE.Vector3( 0.0, 5.4,  0.5), look: new THREE.Vector3( 0.0, 1.2, -1.85) },
  singer_close:    { label: 'Lead Singer VOX-04',      pos: new THREE.Vector3(-0.9, 1.85, 4.45), look: new THREE.Vector3(-0.55, 1.62, 2.05) },
  duet_close:      { label: 'Co-Soloist DUET-05',      pos: new THREE.Vector3( 1.2, 1.82, 4.40), look: new THREE.Vector3( 0.85, 1.58, 2.00) },
  duet_wide:       { label: 'Vocal Duet Pair',         pos: new THREE.Vector3( 0.15, 2.05, 5.4), look: new THREE.Vector3( 0.15, 1.55, 2.00) },
  guitar_close:    { label: 'Lead Guitar LEAD-01',     pos: new THREE.Vector3(-2.3, 1.75, 4.15), look: new THREE.Vector3(-2.65, 1.35, 1.15) },
  guitar_hands:    { label: 'Guitar Strum & Pick',     pos: new THREE.Vector3(-3.35, 1.48, 2.70), look: new THREE.Vector3(-2.75, 1.30, 1.32) },
  bass_close:      { label: 'Bass Titan BASS-02',      pos: new THREE.Vector3( 2.9, 1.85, 4.20), look: new THREE.Vector3( 2.85, 1.38, 1.05) },
  drums_close:     { label: 'Rishad 45pc Kit Hero',    pos: new THREE.Vector3( 0.0, 2.55, 2.35), look: new THREE.Vector3( 0.0, 1.45, -1.85) },
  drumstick_close: { label: 'Drumstick Contact',       pos: new THREE.Vector3(-0.95, 2.05, 0.35), look: new THREE.Vector3( 0.0, 1.35, -1.75) },
  divas_close:     { label: 'Backup Divas Trio',       pos: new THREE.Vector3(-3.5, 2.0,  3.75), look: new THREE.Vector3(-4.65, 1.45, 0.50) },
  low_hero:        { label: 'Low Stage Hero',          pos: new THREE.Vector3(-3.2, 1.1,  6.2), look: new THREE.Vector3( 0.0, 1.75,  0.4) },
  high_epic:       { label: 'High Stadium Crane',      pos: new THREE.Vector3( 5.8, 5.6,  8.8), look: new THREE.Vector3( 0.0, 1.3,  -0.4) }
};

export function createConcertDirectorV11() {
  let mode = 'auto';
  let activeKey = 'wide';
  let lastCut = 0;
  let seqIdx = 0;
  const lastShown = {};
  const rotation = [
    'wide', 'optimus_face', 'fret_macro', 'duet_close', 'drums_close',
    'bass_close', 'divas_close', 'cinematic_orbit', 'singer_close',
    'guitar_close', 'drum_overhead', 'crowd_pov'
  ];

  function setMode(m) {
    mode = m;
    if (m !== 'auto' && CONCERT_CAMS_V11[m]) activeKey = m;
  }
  function getMode() { return mode; }
  function getActiveKey() { return activeKey; }
  function getLabel() {
    const lbl = (CONCERT_CAMS_V11[activeKey] ? CONCERT_CAMS_V11[activeKey].label : activeKey).toUpperCase();
    return mode === 'auto' ? ('AUTO · ' + lbl) : ('LOCK · ' + lbl);
  }

  function update(nowMs, { vocalScore = 0, guitarEnergy = 0, drumHit = 0, isPlaying = false } = {}) {
    if (mode !== 'auto') return activeKey;
    // Kramer Usability Fix #5: keep stable Wide Arena establishing shot before Play!
    if (!isPlaying) { activeKey = 'wide'; return activeKey; }
    if (nowMs - lastCut < 4200) return activeKey;

    const ok = (k) => !lastShown[k] || (nowMs - lastShown[k] > 11500);
    let pick = null;
    if (vocalScore > 0.36 && ok('optimus_face')) pick = 'optimus_face';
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
    const cam = CONCERT_CAMS_V11[key] || CONCERT_CAMS_V11.wide;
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

export function computeVocalIsolationV11(freqMid, freqSide, sampleRate, fftSize, boost = 1.15) {
  if (!freqMid || !freqMid.length) return { vocalScore: 0, leadVoice: 0, duetVoice: 0, isVocalActive: false };
  const binHz = (sampleRate || 48000) / (fftSize || 1024);
  const loStart = Math.max(1, Math.floor(240 / binHz));
  const loEnd   = Math.min(freqMid.length - 1, Math.floor(950 / binHz));
  const hiStart = Math.max(loEnd + 1, Math.floor(950 / binHz));
  const hiEnd   = Math.min(freqMid.length - 1, Math.floor(3200 / binHz));
  let mLo = 0, sLo = 0, mHi = 0, sHi = 0;
  for (let i = loStart; i <= loEnd; i++) { mLo += freqMid[i]; sLo += (freqSide ? freqSide[i] : 0); }
  for (let i = hiStart; i <= hiEnd; i++) { mHi += freqMid[i]; sHi += (freqSide ? freqSide[i] : 0); }
  const cLo = Math.max(1, loEnd - loStart + 1), cHi = Math.max(1, hiEnd - hiStart + 1);
  const leadVoice = Math.min(1, Math.max(0, (mLo / cLo - (sLo / cLo) * 0.55) / 140) * boost);
  const duetVoice = Math.min(1, Math.max(0, (mHi / cHi - (sHi / cHi) * 0.55) / 135) * boost);
  const vocalScore = Math.min(1, Math.max(leadVoice, duetVoice));
  return { vocalScore, leadVoice, duetVoice, isVocalActive: vocalScore > 0.14 };
}
