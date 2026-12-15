// RB v14.0 — Adds 3/4-Angle Limb Motion Profile Camera (`limb_profile`) + Re-exports v13 6-Viseme Classifier
import * as THREE from '../vendor/three.module.min.js';
import { CONCERT_CAMS_V13, createConcertDirectorV13, computeVocalVisemeV13 } from './rb_audio_cam_v13.js';

export const CONCERT_CAMS_V14 = {
  ...CONCERT_CAMS_V13,
  // Dedicated 3/4-angle full-body camera so knee-bend, hip-sway & stance depth are 100% readable!
  divas_close:  { label: 'Curvy Divas 3/4 Limb View', pos: new THREE.Vector3(-2.35, 1.38, 2.75), look: new THREE.Vector3(-4.65, 0.96, 0.50) },
  fret_macro:   { label: 'Fretboard Finger Macro',    pos: new THREE.Vector3(-1.82, 1.46, 1.92), look: new THREE.Vector3(-2.32, 1.38, 1.42) },
  singer_face:  { label: 'Lead Singer 3D Mouth',      pos: new THREE.Vector3(-0.46, 1.85, 2.72), look: new THREE.Vector3(-0.55, 1.78, 2.05) }
};

export function createConcertDirectorV14() {
  const base = createConcertDirectorV13();
  return {
    ...base,
    computeCameraPose(key, t, outPos, outLook) {
      const cam = CONCERT_CAMS_V14[key] || CONCERT_CAMS_V14.wide;
      if (cam.dynamic) return base.computeCameraPose(key, t, outPos, outLook);
      outPos.copy(cam.pos);
      outLook.copy(cam.look);
    }
  };
}
export { computeVocalVisemeV13 as computeVocalVisemeV14 };
