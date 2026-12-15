// RB v15.0 CAMERA DIRECTOR — 19 Named Camera Modes (adds DJ-06 Turntables Close-Up!)
import * as THREE from '../vendor/three.module.min.js';
import { CONCERT_CAMS_V14, computeVocalVisemeV14 } from './rb_audio_cam_v14.js';

export { computeVocalVisemeV14 as computeVocalVisemeV15 };

export const CONCERT_CAMS_V15 = {
  ...CONCERT_CAMS_V14,
  dj_booth: {
    label: 'DJ-06 Turntables & Crossfader',
    pos: new THREE.Vector3(3.55, 1.92, 2.75),
    look: new THREE.Vector3(4.58, 1.28, 0.45)
  }
};

export function createConcertDirectorV15() {
  let mode = 'auto';
  let currentKey = 'wide';
  let lastSwitchMs = 0;
  const cycleOrder = ['wide', 'fret_macro', 'singer_face', 'drums_close', 'dj_booth', 'duet_close', 'divas_close', 'bass_close', 'low_hero'];
  let cycleIdx = 0;

  return {
    getMode: () => mode,
    setMode: (m) => {
      mode = m;
      if (m !== 'auto' && CONCERT_CAMS_V15[m]) currentKey = m;
    },
    getLabel: () => (mode === 'auto' ? `AUTO · ${CONCERT_CAMS_V15[currentKey].label}` : CONCERT_CAMS_V15[currentKey].label),
    update: (nowMs, { vocalScore = 0, guitarEnergy = 0, drumHit = 0, isPlaying = false } = {}) => {
      if (mode !== 'auto') return currentKey;
      if (nowMs - lastSwitchMs > (isPlaying ? 5200 : 7500)) {
        lastSwitchMs = nowMs;
        if (vocalScore > 0.35 && currentKey !== 'singer_face') currentKey = 'singer_face';
        else {
          cycleIdx = (cycleIdx + 1) % cycleOrder.length;
          currentKey = cycleOrder[cycleIdx];
        }
      }
      return currentKey;
    },
    computeCameraPose: (key, t, outPos, outLook) => {
      const c = CONCERT_CAMS_V15[key] || CONCERT_CAMS_V15.wide;
      outPos.copy(c.pos);
      outLook.copy(c.look);
      if (key === 'wide') {
        outPos.x += Math.sin(t * 0.25) * 0.55;
        outPos.y += Math.sin(t * 0.4) * 0.14;
      }
    }
  };
}
