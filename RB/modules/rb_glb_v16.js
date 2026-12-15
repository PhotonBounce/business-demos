// RB v16.0 SCULPTED RIGGED 3D .GLB BAND MODULE
// Replaces procedural robot body shells with REAL 20-bone rigged sculpted Hunyuan3D-2 .GLB models
// while preserving 100% of RB's instruments (6-str guitar, 4-str bass, 7-pc drum kit, mics, DJ-06 turntables)
// and driving the real glTF skeleton bones live from RB's audio/groove/IK animation loop!
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const loader = new GLTFLoader();

const MODEL_MAP = {
  'RISHAD-03': './models/rishad03.glb',
  'DJ-06':     './models/dj06.glb',
  'VOX-04':    './models/vox04.glb',
  'DUET-05':   './models/vox04.glb',
  'DIVA-1':    './models/vox04.glb',
  'DIVA-2':    './models/vox04.glb',
  'DIVA-3':    './models/vox04.glb',
  'LEAD-01':   './models/lead01.glb',
  'BASS-02':   './models/lead01.glb',
};

export function initStudioPBRV16(renderer, scene) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.85;
  } catch (e) {
    console.warn('RB v16 RoomEnvironment fallback:', e);
  }
}

function hideProceduralBodyOnly(bot, keepGroups = []) {
  // Hide ALL old procedural body meshes under bot.root, while keeping guitar/bass/mic/drumstick props!
  const keepSet = new Set(keepGroups.filter(Boolean));
  const isInstrumentObj = (obj) => {
    let cur = obj;
    while (cur && cur !== bot.root) {
      if (keepSet.has(cur)) return true;
      const n = (cur.name || '').toLowerCase();
      if (n.includes('guitar') || n.includes('bass') || n.includes('mic') || n.includes('stand') ||
          n.includes('drum') || n.includes('cymbal') || n.includes('booth') || n.includes('pick') ||
          (cur.userData && (cur.userData.isInstrument || cur.userData.isProp))) {
        return true;
      }
      cur = cur.parent;
    }
    return false;
  };
  bot.root.traverse((child) => {
    if (child.isMesh || child.isLine || child.isSprite) {
      if (!isInstrumentObj(child)) {
        child.visible = false;
      }
    }
  });
}

function applyRolePose(bones, restQuats, role, seated) {
  const setE = (name, rx, ry, rz) => {
    const b = bones[name];
    if (!b || !restQuats[name]) return;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
    b.quaternion.copy(restQuats[name]).multiply(q);
  };
  if (seated) {
    if (bones.pelvis) bones.pelvis.position.y -= 0.34;
    setE('thigh_L', -1.38,  0.22,  0.08);
    setE('shin_L',   1.25,  0.00,  0.00);
    setE('thigh_R', -1.38, -0.22, -0.08);
    setE('shin_R',   1.25,  0.00,  0.00);
    setE('upper_arm_L', -0.62,  0.15, -0.42);
    setE('forearm_L',   -0.88, -0.32,  0.00);
    setE('upper_arm_R', -0.65, -0.15,  0.42);
    setE('forearm_R',   -0.92,  0.32,  0.00);
  } else if (role === 'LEAD-01' || role === 'BASS-02') {
    setE('upper_arm_L', -0.58,  0.35, -0.28);
    setE('forearm_L',   -0.92, -0.25,  0.00);
    setE('upper_arm_R', -0.45, -0.20,  0.25);
    setE('forearm_R',   -0.85,  0.28,  0.00);
  } else if (role === 'DJ-06') {
    setE('upper_arm_L', -0.72,  0.12, -0.35);
    setE('forearm_L',   -0.65, -0.15,  0.00);
    setE('upper_arm_R', -0.72, -0.12,  0.35);
    setE('forearm_R',   -0.65,  0.15,  0.00);
  } else {
    // Singers (VOX-04, DUET-05, DIVA-1..3)
    setE('upper_arm_R', -0.82, -0.28,  0.22);
    setE('forearm_R',   -0.95,  0.25,  0.00);
    setE('upper_arm_L', -0.35,  0.15, -0.32);
    setE('forearm_L',   -0.45,  0.00,  0.00);
  }
  // Save posed base quaternions for real-time audio/beat delta animation
  const basePoseQuats = {};
  for (const [k, b] of Object.entries(bones)) {
    basePoseQuats[k] = b.quaternion.clone();
  }
  return basePoseQuats;
}

export function attachSculptedGlbRobotV16(bot, opts = {}) {
  const name = opts.name || bot.name || 'LEAD-01';
  const url = MODEL_MAP[name] || './models/lead01.glb';
  const seated = Boolean(opts.seated);
  const scale = opts.scale || 1.0;

  return new Promise((resolve) => {
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        const bones = {};
        const restQuats = {};
        model.traverse((obj) => {
          // Only RISHAD-03 Drummer holds drumsticks!
          const oname = (obj.name || '');
          const pname = (obj.parent && obj.parent.name) || '';
          const mname = (obj.material && obj.material.name) || '';
          if (name !== 'RISHAD-03' && (oname.includes('Drumstick') || pname.includes('Drumstick') || mname === 'Mat_HickoryWood')) {
            obj.visible = false;
            return;
          }
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              obj.material = obj.material.clone();
              // Subtle role accent tint on secondary clones (BASS-02, DUET-05, DIVAs)
              if (name === 'BASS-02') obj.material.color.setHex(0xd4e2f4);
              else if (name === 'DUET-05') obj.material.color.setHex(0xf2e4ee);
              else if (name.startsWith('DIVA')) obj.material.color.setHex(0xe8e0f5);
              obj.material.metalness = 0.80;
              obj.material.roughness = 0.24;
              obj.material.needsUpdate = true;
            }
          }
          if (obj.isBone) {
            bones[obj.name] = obj;
            restQuats[obj.name] = obj.quaternion.clone();
          }
        });

        // Match RB's 1.98m hero stage scale cleanly
        const stageScale = scale * 1.12;
        model.scale.setScalar(stageScale);
        if (seated) {
          model.position.set(0, -0.08, 0.04);
        } else {
          model.position.set(0, 0.0, 0.0);
        }

        const basePoseQuats = applyRolePose(bones, restQuats, name, seated);
        hideProceduralBodyOnly(bot, opts.keepGroups || []);
        bot.root.add(model);

        bot.glbRig = {
          name,
          seated,
          model,
          bones,
          basePoseQuats,
          basePelvisY: bones.pelvis ? bones.pelvis.position.y : 0,
        };
        resolve(bot.glbRig);
      },
      undefined,
      (err) => {
        console.warn(`RB v16 GLB load fallback for ${name}:`, err);
        resolve(null);
      }
    );
  });
}

const _tmpQ = new THREE.Quaternion();
const _tmpE = new THREE.Euler(0, 0, 0, 'XYZ');

export function updateSculptedGlbRigV16(bot, t, energy = 0.5, vocal = 0.0, phase = 0.0) {
  const rig = bot && bot.glbRig;
  if (!rig) return;
  const { bones, basePoseQuats, name, seated, basePelvisY } = rig;

  const applyDelta = (boneName, rx, ry, rz) => {
    const b = bones[boneName];
    const baseQ = basePoseQuats[boneName];
    if (!b || !baseQ) return;
    _tmpE.set(rx, ry, rz, 'XYZ');
    _tmpQ.setFromEuler(_tmpE);
    b.quaternion.copy(baseQ).multiply(_tmpQ);
  };

  const groove = Math.sin(t * 4.0 + phase) * (0.04 + energy * 0.06);
  const headNod = Math.sin(t * 4.0 + phase * 1.3) * (0.06 + energy * 0.09);
  const headTurn = Math.sin(t * 1.1 + phase) * 0.16;

  if (bones.pelvis && !seated) {
    bones.pelvis.position.y = basePelvisY + Math.abs(Math.sin(t * 4.0 + phase)) * (0.015 + energy * 0.02);
  }
  applyDelta('spine', groove * 0.6, Math.sin(t * 1.4 + phase) * 0.08, groove * 0.4);
  applyDelta('head', headNod - vocal * 0.10, headTurn, Math.sin(t * 2.0 + phase) * 0.04);

  if (seated || name === 'RISHAD-03') {
    // Live drumming strokes on real glTF arms!
    const lStroke = Math.sin(t * 12.56) * (0.22 + energy * 0.28);
    const rStroke = Math.sin(t * 12.56 + Math.PI) * (0.24 + energy * 0.30);
    applyDelta('upper_arm_L', -Math.max(0, lStroke) * 0.35, 0, 0);
    applyDelta('forearm_L', lStroke, 0, 0);
    applyDelta('upper_arm_R', -Math.max(0, rStroke) * 0.38, 0, 0);
    applyDelta('forearm_R', rStroke, 0, 0);
  } else if (name === 'LEAD-01' || name === 'BASS-02') {
    const strum = Math.sin(t * (name === 'LEAD-01' ? 14.0 : 8.0)) * (0.14 + energy * 0.18);
    const fretSlide = Math.sin(t * 1.8 + phase) * 0.16;
    applyDelta('forearm_R', strum, 0, 0);
    applyDelta('upper_arm_L', 0, fretSlide, 0);
    applyDelta('forearm_L', Math.sin(t * 3.5) * 0.08, 0, 0);
  } else if (name === 'DJ-06') {
    const scratch = Math.sin(t * 9.0) * (0.12 + energy * 0.22);
    const fader = Math.sin(t * 3.2) * 0.18;
    applyDelta('forearm_L', scratch, fader * 0.5, 0);
    applyDelta('forearm_R', -scratch * 0.7, fader, 0);
  } else {
    // Singers expressive arm & chest groove
    applyDelta('upper_arm_L', -vocal * 0.35 + Math.sin(t * 2.5 + phase) * 0.12, 0, -vocal * 0.15);
    applyDelta('forearm_L', -vocal * 0.25, 0, 0);
    applyDelta('forearm_R', Math.sin(t * 3.0 + phase) * 0.06, 0, 0);
  }
}
