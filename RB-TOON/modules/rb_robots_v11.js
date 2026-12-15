// RB v11.0 OPTIMUS MASTER — Tesla Optimus Gen-2/3 Humanoid Anatomy,
// True Right-Handed Left-Facing Guitars with Real 4-Finger Chord Voicings,
// Ultra-Thin 45pc Rishad Guinness Cage with Cymbal Wobble Physics,
// 3D Animated Audience, 32-Band Stage Spectrum EQ & Volumetric Pyro!
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMatV11(hex, intensity = 2.0) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.14, metalness: 0.25
  });
}

let _aoTex = null;
export function createAODiscV11(radius = 0.65, opacity = 0.72) {
  if (!_aoTex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,0.92)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.44)');
    g.addColorStop(1, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    _aoTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: _aoTex, transparent: true, opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.008;
  return m;
}

export function createPaletteMaterialsV11() {
  return {
    // Tesla Optimus Signature Materials: Pearl-White Satin Shell + Obsidian Graphite Joints + Gloss-Black Curved Faceplate
    optimusShell:  new THREE.MeshPhysicalMaterial({ color: 0xf2f4f8, metalness: 0.28, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    optimusChamp:  new THREE.MeshPhysicalMaterial({ color: 0xe6dfd3, metalness: 0.36, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.7 }),
    optimusJoint:  new THREE.MeshPhysicalMaterial({ color: 0x14171f, metalness: 0.74, roughness: 0.32, clearcoat: 0.45, envMapIntensity: 1.3 }),
    optimusVisor:  new THREE.MeshPhysicalMaterial({ color: 0x05070c, metalness: 0.25, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.5 }),
    darkAlloy:     new THREE.MeshPhysicalMaterial({ color: 0x161c28, metalness: 0.90, roughness: 0.26, clearcoat: 0.5, envMapIntensity: 1.5 }),
    carbonFiber:   new THREE.MeshPhysicalMaterial({ color: 0x1a1f29, metalness: 0.65, roughness: 0.34, clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 1.4 }),
    brightChrome:  new THREE.MeshPhysicalMaterial({ color: 0xecf4ff, metalness: 0.98, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 2.1 }),
    brassMat:      new THREE.MeshPhysicalMaterial({ color: 0xe3b44c, metalness: 0.94, roughness: 0.16, clearcoat: 0.85, envMapIntensity: 1.8 }),
    cymbalMat:     new THREE.MeshPhysicalMaterial({ color: 0xe8be54, metalness: 0.96, roughness: 0.13, clearcoat: 0.9, clearcoatRoughness: 0.09, envMapIntensity: 1.9 }),
    goldTrim:      new THREE.MeshPhysicalMaterial({ color: 0xf7ca52, metalness: 0.95, roughness: 0.14, clearcoat: 1.0, envMapIntensity: 1.9 }),
    rosewood:      new THREE.MeshPhysicalMaterial({ color: 0x3b2012, roughness: 0.36, metalness: 0.06, clearcoat: 0.55 }),
    mapleNeck:     new THREE.MeshPhysicalMaterial({ color: 0xc99c63, roughness: 0.30, metalness: 0.06, clearcoat: 0.65 }),
    drumCrimson:   new THREE.MeshPhysicalMaterial({ color: 0xa61228, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumCobalt:    new THREE.MeshPhysicalMaterial({ color: 0x1c4496, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumHead:      new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.48, metalness: 0.05 })
  };
}

// Real 8-Chord Guitar Voicing Library: [stringIdx (0=lowE..5=highE), fretOffset (0..3)] per finger [Index, Middle, Ring, Pinky]
export const CHORD_LIBRARY_V11 = [
  { name: 'Am',  baseFret: 1, fingers: [{ s: 4, f: 0, curl: 0.78 }, { s: 2, f: 1, curl: 0.92 }, { s: 3, f: 1, curl: 0.96 }, { s: 5, f: 0, curl: 0.25 }] },
  { name: 'C',   baseFret: 1, fingers: [{ s: 4, f: 0, curl: 0.76 }, { s: 2, f: 1, curl: 0.92 }, { s: 1, f: 2, curl: 1.04 }, { s: 5, f: 0, curl: 0.22 }] },
  { name: 'G',   baseFret: 2, fingers: [{ s: 1, f: 0, curl: 0.85 }, { s: 0, f: 1, curl: 1.00 }, { s: 5, f: 1, curl: 0.82 }, { s: 4, f: 1, curl: 0.78 }] },
  { name: 'D',   baseFret: 2, fingers: [{ s: 3, f: 0, curl: 0.84 }, { s: 5, f: 0, curl: 0.76 }, { s: 4, f: 1, curl: 0.94 }, { s: 2, f: 0, curl: 0.25 }] },
  { name: 'Em',  baseFret: 2, fingers: [{ s: 1, f: 0, curl: 0.90 }, { s: 2, f: 0, curl: 0.94 }, { s: 3, f: 0, curl: 0.28 }, { s: 4, f: 0, curl: 0.24 }] },
  { name: 'F',   baseFret: 1, fingers: [{ s: 0, f: 0, curl: 0.95 }, { s: 3, f: 1, curl: 0.88 }, { s: 1, f: 2, curl: 1.02 }, { s: 2, f: 2, curl: 1.00 }] },
  { name: 'E7',  baseFret: 1, fingers: [{ s: 3, f: 0, curl: 0.82 }, { s: 1, f: 1, curl: 0.96 }, { s: 2, f: 1, curl: 0.30 }, { s: 4, f: 2, curl: 0.86 }] },
  { name: 'A7',  baseFret: 2, fingers: [{ s: 2, f: 0, curl: 0.88 }, { s: 4, f: 0, curl: 0.82 }, { s: 3, f: 0, curl: 0.26 }, { s: 5, f: 1, curl: 0.74 }] }
];

// Optimus 11-DOF Articulated 5-Finger Humanoid Hand (smooth pearl palm + 3-phalanx articulated fingers!)
export function createOptimusHandV11(mats, shellMat, glowMat, thickness = 1.0, isPlayerLeft = false) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.092 * thickness, 0.105 * thickness, 0.036 * thickness), shellMat);
  palm.position.set(0, -0.048 * thickness, 0);
  hand.add(palm);
  const innerPalm = new THREE.Mesh(new THREE.BoxGeometry(0.084 * thickness, 0.095 * thickness, 0.022 * thickness), mats.optimusJoint);
  innerPalm.position.set(0, -0.048 * thickness, 0.012 * thickness);
  hand.add(innerPalm);

  const fingers = [];
  const xOffs = [-0.034, -0.011, 0.012, 0.034];
  const lens  = [0.072, 0.082, 0.076, 0.062];
  xOffs.forEach((xo, i) => {
    const base = new THREE.Group();
    base.position.set(xo * thickness, -0.098 * thickness, 0);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * thickness, 8, 6), mats.optimusJoint);
    base.add(kn);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0072 * thickness, 0.0080 * thickness, lens[i] * 0.50 * thickness, 8), shellMat);
    p1.position.y = -lens[i] * 0.25 * thickness; base.add(p1);
    const mid = new THREE.Group();
    mid.position.y = -lens[i] * 0.50 * thickness;
    const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.0072 * thickness, 8, 6), mats.optimusJoint);
    mid.add(j2);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0058 * thickness, 0.0070 * thickness, lens[i] * 0.32 * thickness, 8), shellMat);
    p2.position.y = -lens[i] * 0.16 * thickness; mid.add(p2);
    const tip = new THREE.Group();
    tip.position.y = -lens[i] * 0.32 * thickness;
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.0068 * thickness, 8, 6), glowMat);
    pad.position.y = -lens[i] * 0.12 * thickness; tip.add(pad);
    mid.add(tip);
    base.add(mid);
    hand.add(base);
    fingers.push({ base, mid, tip, isThumb: false, idx: i });
  });

  const thumbBase = new THREE.Group();
  thumbBase.position.set((isPlayerLeft ? -0.048 : 0.048) * thickness, -0.038 * thickness, 0.018 * thickness);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0085 * thickness, 0.0095 * thickness, 0.052 * thickness, 8), shellMat);
  t1.position.y = -0.025 * thickness; thumbBase.add(t1);
  hand.add(thumbBase);
  fingers.push({ base: thumbBase, mid: null, tip: null, isThumb: true, idx: 4 });
  return { hand, fingers };
}

export function setHandCurlV11(handObj, curl01, spread = 0, chordVoicing = null) {
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.x = -curl01 * 0.78;
      f.base.rotation.z = 0.42 + curl01 * 0.35;
      return;
    }
    let c = curl01;
    let sOff = (idx - 1.5) * spread;
    if (chordVoicing && chordVoicing.fingers && chordVoicing.fingers[idx]) {
      const cf = chordVoicing.fingers[idx];
      c = cf.curl;
      // Spread finger laterally to align over its assigned fret & string!
      sOff = (cf.f - 1.0) * 0.14;
    }
    c = Math.max(0.06, Math.min(1.22, c));
    f.base.rotation.x = -c * 1.15;
    f.base.rotation.z = sOff;
    if (f.mid) f.mid.rotation.x = -c * 1.12;
    if (f.tip) f.tip.rotation.x = -c * 0.75;
  });
}

// Tesla Optimus Anatomical 2-Bone IK Arm (sleek white contoured upper/forearm shells + dark recessed joints!)
export function createOptimusArmV11(parentGroup, shoulderLocalPos, mats, armorMat, glowMat, L1 = 0.54, L2 = 0.52, thickness = 1.0, isPlayerLeft = false) {
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  // Dark mechanical spherical shoulder + smooth sculpted Optimus deltoid fairing
  const ballS = new THREE.Mesh(new THREE.SphereGeometry(0.072 * thickness, 18, 14), mats.optimusJoint);
  shoulderPivot.add(ballS);
  const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.088 * thickness, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), armorMat);
  deltoid.scale.set(1.02, 1.18, 0.96);
  deltoid.position.set(isPlayerLeft ? 0.014 : -0.014, 0.015, 0);
  deltoid.rotation.z = isPlayerLeft ? -0.32 : 0.32;
  shoulderPivot.add(deltoid);

  // Sleek tapered Optimus upper arm shell over dark carbon actuator core
  const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * thickness, 0.032 * thickness, L1 * 0.94, 14), mats.optimusJoint);
  humerus.position.y = -L1 * 0.5; shoulderPivot.add(humerus);
  const bicepShell = new THREE.Mesh(new THREE.CylinderGeometry(0.060 * thickness, 0.048 * thickness, L1 * 0.68, 18), armorMat);
  bicepShell.scale.set(0.95, 1.0, 1.08);
  bicepShell.position.set(0, -L1 * 0.48, 0.008 * thickness); shoulderPivot.add(bicepShell);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -L1, 0);
  shoulderPivot.add(elbowPivot);

  // Dark articulated elbow joint + subtle LED telemetry ring
  const elbowCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * thickness, 0.044 * thickness, 0.085 * thickness, 16), mats.optimusJoint);
  elbowCyl.rotation.z = Math.PI / 2; elbowPivot.add(elbowCyl);
  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.046 * thickness, 0.005 * thickness, 8, 18), glowMat);
  elbowRing.rotation.y = Math.PI / 2; elbowPivot.add(elbowRing);

  // Smooth tapered Optimus forearm shell + dark wrist actuator
  const foreCore = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * thickness, 0.024 * thickness, L2 * 0.95, 14), mats.optimusJoint);
  foreCore.position.y = -L2 * 0.5; elbowPivot.add(foreCore);
  const foreShell = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * thickness, 0.034 * thickness, L2 * 0.72, 18), armorMat);
  foreShell.position.set(0, -L2 * 0.45, 0.006 * thickness); elbowPivot.add(foreShell);
  const wristStrip = new THREE.Mesh(new THREE.TorusGeometry(0.035 * thickness, 0.005 * thickness, 8, 18), glowMat);
  wristStrip.rotation.x = Math.PI / 2; wristStrip.position.y = -L2 * 0.85; elbowPivot.add(wristStrip);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, -L2, 0);
  elbowPivot.add(handPivot);
  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.028 * thickness, 12, 10), mats.optimusJoint);
  handPivot.add(wristBall);

  const handObj = createOptimusHandV11(mats, armorMat, glowMat, thickness, isPlayerLeft);
  handPivot.add(handObj.hand);
  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, stickLen: 0 };
}

const _sPos = new THREE.Vector3(), _toT = new THREE.Vector3(), _pole = new THREE.Vector3();
const _bend = new THREE.Vector3(), _xAxis = new THREE.Vector3(), _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3(), _m = new THREE.Matrix4(), _qW = new THREE.Quaternion();
const _pInv = new THREE.Quaternion(), _ePos = new THREE.Vector3();

export function solveIKArmV11(arm, worldTarget, worldPoleDir) {
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _toT.subVectors(worldTarget, _sPos);
  const maxReach = (arm.L1 + arm.L2) * 0.992;
  const minReach = Math.abs(arm.L1 - arm.L2) + 0.04;
  const dist = Math.max(minReach, Math.min(maxReach, _toT.length()));
  _toT.normalize();

  const cosA = THREE.MathUtils.clamp((arm.L1 * arm.L1 + dist * dist - arm.L2 * arm.L2) / (2 * arm.L1 * dist), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _pole.copy(worldPoleDir).addScaledVector(_toT, -worldPoleDir.dot(_toT));
  if (_pole.lengthSq() < 1e-5) _pole.set(0, -1, 0);
  _pole.normalize();

  _bend.copy(_toT).multiplyScalar(cosA * arm.L1).addScaledVector(_pole, sinA * arm.L1);
  _ePos.copy(_sPos).add(_bend);

  _yAxis.copy(_bend).normalize().negate();
  _zAxis.crossVectors(_yAxis, _pole).normalize();
  if (_zAxis.lengthSq() < 1e-5) _zAxis.set(0, 0, 1);
  _xAxis.crossVectors(_yAxis, _zAxis).normalize();
  _m.makeBasis(_xAxis, _yAxis, _zAxis); _qW.setFromRotationMatrix(_m);
  arm.parentGroup.getWorldQuaternion(_pInv).invert();
  arm.shoulderPivot.quaternion.copy(_pInv).multiply(_qW);
  arm.shoulderPivot.updateWorldMatrix(true, false);

  _yAxis.subVectors(worldTarget, _ePos).normalize().negate();
  _zAxis.crossVectors(_yAxis, _pole).normalize();
  if (_zAxis.lengthSq() < 1e-5) _zAxis.set(0, 0, 1);
  _xAxis.crossVectors(_yAxis, _zAxis).normalize();
  _m.makeBasis(_xAxis, _yAxis, _zAxis); _qW.setFromRotationMatrix(_m);
  arm.shoulderPivot.getWorldQuaternion(_pInv).invert();
  arm.elbowPivot.quaternion.copy(_pInv).multiply(_qW);
}

export function attachDrumstickGripV11(arm, colorHex = 0xffaa22) {
  const stickLen = 0.44;
  arm.stickLen = stickLen;
  setHandCurlV11(arm.handObj, 0.98, 0.02);
  const sg = new THREE.Group(); sg.position.set(0, -0.072, 0.032);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.010, stickLen, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xf4d49c, emissive: colorHex, emissiveIntensity: 0.22, roughness: 0.26, clearcoat: 0.8 })
  );
  shaft.rotation.x = Math.PI * 0.5; shaft.position.z = stickLen * 0.44; sg.add(shaft);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), makeGlowMatV11(0xfff5d6, 0.9));
  tip.position.z = stickLen * 0.92; sg.add(tip);
  arm.handPivot.add(sg);
  return sg;
}

const _wristTgt = new THREE.Vector3(), _dirFromShoulder = new THREE.Vector3();
export function solveStickTipIKV11(arm, hitWorldPos, worldPoleDir, liftOffset = 0) {
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _dirFromShoulder.subVectors(hitWorldPos, _sPos);
  _dirFromShoulder.y = Math.min(_dirFromShoulder.y, -0.05);
  _dirFromShoulder.normalize();
  _wristTgt.copy(hitWorldPos).addScaledVector(_dirFromShoulder, -(arm.stickLen || 0.42) * 0.86);
  _wristTgt.y += 0.08 + liftOffset * 0.55;
  solveIKArmV11(arm, _wristTgt, worldPoleDir);
  arm.handPivot.lookAt(hitWorldPos.x, hitWorldPos.y + liftOffset, hitWorldPos.z);
}

// TESLA OPTIMUS GEN-2/3 HUMANOID ROBOT (True Human Proportions, Pearl-White Contoured Shells, Gloss-Black Curved Faceplate, Dark Articulated Joints!)
export function createOptimusRobotV11(scene, mats, {
  name, style = 'frontman', pos = [0, 0, 0], rotY = 0, accentHex = 0x00e5ff,
  scale = 1.0, isSinger = false, feminine = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  root.userData.robotName = name;
  scene.add(root);

  root.add(createAODiscV11(0.58, 0.72));

  // Signature Optimus pearl-white / champagne shell + obsidian inner joint + member LED accent
  const outfitArmorMat = (feminine || style === 'duet_proto' ? mats.optimusChamp : mats.optimusShell).clone();
  const outfitPlateMat = mats.optimusJoint.clone();
  const outfitGlowMat  = makeGlowMatV11(accentHex, 2.2);

  const isTitan = (style === 'titan_bass');
  const shoulderW = feminine ? 0.29 : (isTitan ? 0.39 : 0.35);
  const legSpread = feminine ? 0.115 : (isTitan ? 0.16 : 0.135);
  const hipY = 0.98;

  // Sleek Optimus Humanoid Legs (Anatomical Thigh/Calf Shells + Dark Knee Actuator + 2-Segment Human Foot!)
  function makeLeg(xSign) {
    const hip = new THREE.Group(); hip.position.set(xSign * legSpread, hipY, 0); root.add(hip);
    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.062 : 0.074, 16, 12), mats.optimusJoint);
    hip.add(hipBall);
    const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.048 : 0.058, feminine ? 0.038 : 0.048, 0.45, 16), mats.optimusJoint);
    thighCore.position.y = -0.225; hip.add(thighCore);
    const thighShell = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.074 : 0.088, feminine ? 0.054 : 0.066, 0.36, 20), outfitArmorMat);
    thighShell.scale.set(0.92, 1.0, 1.08);
    thighShell.position.set(0, -0.21, 0.010); hip.add(thighShell);

    const knee = new THREE.Group(); knee.position.y = -0.45; hip.add(knee);
    const kneeCyl = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.044 : 0.054, feminine ? 0.044 : 0.054, 0.085, 16), mats.optimusJoint);
    kneeCyl.rotation.z = Math.PI / 2; knee.add(kneeCyl);
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.046 : 0.056, 14, 10), outfitArmorMat);
    kneeCap.scale.set(0.85, 1.15, 0.65); kneeCap.position.set(0, 0.01, 0.038); knee.add(kneeCap);

    const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.036 : 0.046, feminine ? 0.028 : 0.036, 0.45, 14), mats.optimusJoint);
    shinCore.position.y = -0.225; knee.add(shinCore);
    const calfShell = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.056 : 0.068, feminine ? 0.036 : 0.044, 0.36, 20), outfitArmorMat);
    calfShell.scale.set(0.90, 1.0, 1.12);
    calfShell.position.set(0, -0.21, 0.008); knee.add(calfShell);
    const shinAccent = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.24, 0.012), outfitGlowMat);
    shinAccent.position.set(0, -0.21, feminine ? 0.056 : 0.068); knee.add(shinAccent);

    // Dark ankle joint + 2-segment articulated Optimus foot
    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.optimusJoint);
    ankle.position.y = -0.45; knee.add(ankle);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.082 : 0.098, 0.056, 0.14), outfitArmorMat);
    heel.position.set(0, -0.485, 0.015); knee.add(heel);
    const toeBox = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.080 : 0.096, 0.042, 0.10), mats.optimusJoint);
    toeBox.position.set(0, -0.492, 0.125); knee.add(toeBox);
    const soleGlow = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.078 : 0.094, 0.010, 0.22), outfitGlowMat);
    soleGlow.position.set(0, -0.515, 0.06); knee.add(soleGlow);
    return { hip, knee };
  }
  const leftLeg = makeLeg(1);   // Robot's LEFT is +X when facing +Z!
  const rightLeg = makeLeg(-1); // Robot's RIGHT is -X when facing +Z!

  // Sculpted Tesla Optimus Humanoid Torso (Slim Athletic Waist + Smooth Contoured White Chest + Recessed Collar)
  const torso = new THREE.Group();
  torso.position.set(0, hipY + 0.07, 0);
  root.add(torso);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.145 : 0.175, feminine ? 0.12 : 0.145, 0.14, 22), outfitArmorMat);
  pelvis.scale.set(1.18, 1.0, 0.72); torso.add(pelvis);

  // Dark articulated athletic waist/core (iconic Optimus slim black midsection!)
  const waistCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.115 : 0.145, feminine ? 0.105 : 0.132, 0.24, 20), mats.optimusJoint);
  waistCore.scale.set(1.16, 1.0, 0.72); waistCore.position.y = 0.18; torso.add(waistCore);
  [-0.08, 0.08].forEach((px) => {
    const tendon = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.24, 8), mats.brightChrome);
    tendon.position.set(px, 0.18, 0.072); torso.add(tendon);
  });

  // Smooth Contoured Optimus Chest Shell (rounded human ribcage & sternum!)
  const chestMain = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 0.78, shoulderW * 0.56, 0.36, 24), outfitArmorMat);
  chestMain.scale.set(1.14, 1.0, 0.68); chestMain.position.y = 0.44; torso.add(chestMain);

  // Subtle sculpted upper-chest contour + dark central V-seam
  const sternumSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.025), mats.optimusJoint);
  sternumSeam.position.set(0, 0.45, feminine ? 0.155 : 0.175); torso.add(sternumSeam);
  const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), outfitGlowMat);
  chestCore.scale.set(1.2, 0.55, 0.35);
  chestCore.position.set(0, 0.52, feminine ? 0.165 : 0.185); torso.add(chestCore);

  // Sleek Optimus Trapezoid Shoulder Collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, shoulderW * 0.72, 0.10, 20), mats.optimusJoint);
  collar.scale.set(1.12, 1.0, 0.70); collar.position.y = 0.64; torso.add(collar);
  const collarLED = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.008, 8, 28), outfitGlowMat);
  collarLED.rotation.x = Math.PI / 2; collarLED.position.y = 0.68; torso.add(collarLED);

  // Tesla Optimus Head: Smooth Pearl-White Cranium + Iconic Continuous Curved Gloss-Black Faceplate!
  const head = new THREE.Group();
  head.position.set(0, 0.71, 0);
  torso.add(head);

  // Articulated dark Optimus neck column + twin side tendons
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.060, 0.14, 16), mats.optimusJoint);
  neck.position.y = 0.04; head.add(neck);
  [-0.034, 0.034].forEach((nx) => {
    const nt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8), mats.brightChrome);
    nt.position.set(nx, 0.04, 0.030); head.add(nt);
  });

  // Smooth human-proportioned Optimus cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.128 : 0.138, 26, 20), outfitArmorMat);
  cranium.scale.set(0.86, 1.12, 1.02); cranium.position.set(0, 0.21, -0.005); head.add(cranium);

  // ICONIC TESLA OPTIMUS CONTINUOUS CURVED GLOSS-BLACK GLASS FACEPLATE
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(feminine ? 0.129 : 0.139, 26, 20, -Math.PI * 0.44, Math.PI * 0.88, Math.PI * 0.16, Math.PI * 0.68),
    mats.optimusVisor
  );
  visor.scale.set(0.87, 1.11, 1.03);
  visor.position.set(0, 0.205, 0.010);
  visor.rotation.y = Math.PI * 0.5;
  head.add(visor);

  // Sleek subtle internal visor optical brow line (minimalist Optimus sensor — NOT bulky cartoon eyes!)
  const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.009, 0.012), outfitGlowMat);
  browBar.position.set(0, 0.245, feminine ? 0.122 : 0.132);
  head.add(browBar);

  // Articulated subtle mouth LED bar inside lower glass faceplate (ONLY illuminates when singer sings!)
  const jawPivot = new THREE.Group(); jawPivot.position.set(0, 0.135, 0.02); head.add(jawPivot);
  const mouthBars = [];
  for (let i = 0; i < 5; i++) {
    const mbMat = makeGlowMatV11(isSinger ? accentHex : 0x101822, isSinger ? 1.8 : 0.02);
    const mb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.014), mbMat);
    mb.position.set((i - 2) * 0.025, 0.005, feminine ? 0.108 : 0.118);
    jawPivot.add(mb); mouthBars.push(mb);
  }

  // IMPORTANT: Facing +Z, robot's LEFT arm is at +shoulderW, robot's RIGHT arm is at -shoulderW!
  const thick = feminine ? 0.86 : (isTitan ? 1.08 : 0.96);
  const L1 = feminine ? 0.46 : 0.52, L2 = feminine ? 0.44 : 0.50;
  const playerLeftArm  = createOptimusArmV11(torso, new THREE.Vector3( shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, true);
  const playerRightArm = createOptimusArmV11(torso, new THREE.Vector3(-shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, false);

  return {
    name, style, root, torso, head, jawPivot, mouthBars, chestCore, visor,
    outfitArmorMat, outfitPlateMat, outfitGlowMat,
    leftLeg, rightLeg,
    // Expose both explicit playerLeft/playerRight and legacy leftArm/rightArm aliases
    playerLeftArm, playerRightArm,
    leftArm: playerLeftArm, rightArm: playerRightArm,
    baseY: pos[1], torsoBaseY: hipY + 0.07, isSinger, feminine
  };
}

// TRUE RIGHT-HANDED ELECTRIC / BASS GUITAR (Neck extends to PLAYER'S LEFT = +X! Body rests on PLAYER'S RIGHT = -X!)
export function createOptimusGuitarV11(parentTorso, mats, { isBass = false, bodyHex = 0x0b3a66, trimHex = 0x00e5ff }) {
  const g = new THREE.Group();
  // Positioned across front of player's torso, angled UP toward player's LEFT (+X)!
  g.position.set(-0.04, 0.25, 0.27);
  g.rotation.set(0.05, -0.10, 0.30);
  parentTorso.add(g);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyHex, metalness: 0.84, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.9 });
  const trimMat = makeGlowMatV11(trimHex, 1.9);

  // Sculpted Double-Cutaway Strat/Superstrat Guitar Body on PLAYER'S RIGHT (-X)
  const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.052, 24), bodyMat);
  lowerBout.rotation.x = Math.PI / 2; lowerBout.scale.set(1.15, 1.0, 0.96);
  lowerBout.position.set(-0.26, -0.02, 0); g.add(lowerBout);

  const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.052, 20), bodyMat);
  upperBout.rotation.x = Math.PI / 2; upperBout.position.set(-0.06, 0.03, 0); g.add(upperBout);

  const pickGuard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.19, 0.010), mats.brightChrome);
  pickGuard.position.set(-0.18, -0.01, 0.030); g.add(pickGuard);

  // Chrome Bridge + 2 Dual-Coil Humbucker Pickups + Volume/Tone Knobs
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.10, 0.016), mats.brightChrome);
  bridge.position.set(-0.30, 0, 0.034); g.add(bridge);
  [-0.22, -0.11].forEach((px) => {
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.095, 0.018), mats.optimusJoint);
    pu.position.set(px, 0, 0.035); g.add(pu);
  });
  [-0.28, -0.22, -0.16].forEach((kx, ki) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 12), mats.brightChrome);
    knob.rotation.x = Math.PI / 2; knob.position.set(kx, -0.115 - ki * 0.01, 0.035); g.add(knob);
  });

  // Neck + Rosewood Fretboard + 12 Metallic Frets extending to PLAYER'S LEFT (+X)!
  const neckLen = isBass ? 0.94 : 0.78;
  const neckBack = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.064, 0.026), mats.mapleNeck);
  neckBack.position.set(neckLen * 0.5 - 0.02, 0, -0.004); g.add(neckBack);
  const fretboard = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.068, 0.012), mats.rosewood);
  fretboard.position.set(neckLen * 0.5 - 0.02, 0, 0.015); g.add(fretboard);

  const fretGlow = new THREE.Mesh(new THREE.BoxGeometry(neckLen * 0.96, 0.008, 0.008), trimMat);
  fretGlow.position.set(neckLen * 0.5 - 0.02, 0.038, 0.020); g.add(fretGlow);

  // 12 Real Metallic Fret Wires along +X
  const fretPositions = [];
  for (let f = 1; f <= 12; f++) {
    const fx = neckLen - 0.04 - (f / 13) * (neckLen * 0.88);
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.068, 0.006), mats.brightChrome);
    wire.position.set(fx, 0, 0.023); g.add(wire);
    fretPositions.push(fx);
  }

  // Headstock + Tuning Pegs at +X (PLAYER'S LEFT!)
  const headStock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.095, 0.028), bodyMat);
  headStock.position.set(neckLen + 0.06, 0.016, 0); g.add(headStock);
  const numStrings = isBass ? 4 : 6;
  for (let t = 0; t < numStrings; t++) {
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 8), mats.brightChrome);
    peg.position.set(neckLen + 0.01 + t * (0.14 / numStrings), 0.068, 0); g.add(peg);
  }

  // 6 (or 4) Strings spanning from Bridge (-0.30) to Nut (+neckLen - 0.02)
  const strings = [];
  const strLen = neckLen + 0.30;
  for (let i = 0; i < numStrings; i++) {
    const sMat = makeGlowMatV11(0xd8f8ff, 0.85);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(isBass ? 0.0036 : 0.0022, isBass ? 0.0036 : 0.0022, strLen, 8), sMat);
    st.rotation.z = Math.PI / 2;
    const sy = ((i / (numStrings - 1)) - 0.5) * 0.046;
    st.position.set(strLen * 0.5 - 0.30, sy, 0.036);
    g.add(st); strings.push({ mesh: st, mat: sMat, y: sy });
  }

  // Glowing Finger-Press Contact Dots on Fretboard (light up under each pressed chord finger!)
  const chordDots = [];
  for (let d = 0; d < 4; d++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), makeGlowMatV11(trimHex, 2.8));
    dot.position.set(0.35, 0, 0.030); dot.visible = false;
    g.add(dot); chordDots.push(dot);
  }

  // Anchors: fretAnchor on +X (player's LEFT hand!), strumAnchor on -X (player's RIGHT hand!)
  const fretAnchor = new THREE.Object3D(); fretAnchor.position.set(neckLen * 0.55, -0.01, 0.048); g.add(fretAnchor);
  const strumAnchor = new THREE.Object3D(); strumAnchor.position.set(-0.20, 0.01, 0.068); g.add(strumAnchor);

  return { group: g, strings, fretGlow, fretAnchor, strumAnchor, neckLen, fretPositions, chordDots };
}

// Update guitar fretboard contact dots & left-hand chord anchor for exact chord voicing!
export function applyChordToGuitarV11(guitar, chord, energy = 0.6) {
  const baseIdx = Math.max(0, Math.min(8, (chord.baseFret || 1) - 1));
  const fxBase = guitar.fretPositions[baseIdx] || (guitar.neckLen * 0.58);
  // Slide left-hand fretAnchor smoothly to exact chord fret zone on +X!
  guitar.fretAnchor.position.x = THREE.MathUtils.lerp(guitar.fretAnchor.position.x, fxBase, 0.25);
  guitar.chordDots.forEach((dot, idx) => {
    const cf = chord.fingers[idx];
    if (cf && cf.curl > 0.5) {
      const fIdx = Math.min(guitar.fretPositions.length - 1, baseIdx + cf.f);
      const sIdx = Math.min(guitar.strings.length - 1, cf.s);
      dot.position.set(guitar.fretPositions[fIdx], guitar.strings[sIdx].y, 0.032);
      dot.visible = true;
      dot.scale.setScalar(0.85 + energy * 0.45);
    } else {
      dot.visible = false;
    }
  });
}

// ULTRA-THIN 45-PIECE RISHAD SHAFI GUINNESS CAGE WITH CYMBAL WOBBLE PHYSICS!
export function createRishadKitV11(scene, mats, basePos = new THREE.Vector3(0, 0.45, -1.85)) {
  const kit = new THREE.Group();
  kit.position.copy(basePos);
  scene.add(kit);

  const riser = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.45, 40), mats.darkAlloy);
  riser.position.set(0, -0.225, -0.2); kit.add(riser);
  const riserAO = createAODiscV11(3.15, 0.78);
  riserAO.position.set(0, -0.44, -0.2); kit.add(riserAO);

  const thronePost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 12), mats.brightChrome);
  thronePost.position.set(0, 0.31, -0.78); kit.add(thronePost);
  const throneSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 22), mats.drumCrimson);
  throneSeat.position.set(0, 0.64, -0.78); kit.add(throneSeat);

  const lowerRack = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.015, 10, 48, Math.PI * 1.35), mats.brightChrome);
  lowerRack.rotation.x = Math.PI / 2; lowerRack.rotation.z = -Math.PI * 0.175;
  lowerRack.position.set(0, 1.12, -0.25); kit.add(lowerRack);
  const upperRack = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.014, 10, 48, Math.PI * 1.35), mats.brightChrome);
  upperRack.rotation.x = Math.PI / 2; upperRack.rotation.z = -Math.PI * 0.175;
  upperRack.position.set(0, 1.98, -0.25); kit.add(upperRack);

  [-1.72, -1.05, 1.05, 1.72].forEach((px, idx) => {
    const pz = (idx === 0 || idx === 3) ? -0.55 : 1.12;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 2.25, 12), mats.brightChrome);
    post.position.set(px, 1.12, pz); kit.add(post);
    [1.12, 1.98].forEach((cy) => {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 12), mats.darkAlloy);
      clamp.position.set(px, cy, pz); kit.add(clamp);
    });
  });

  const kicks = [], kickRings = [];
  [{ x: 0.00, r: 0.48, z: 0.42 }, { x: -0.96, r: 0.42, z: 0.28 }, { x: 0.96, r: 0.42, z: 0.28 }].forEach((ks) => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(ks.r, ks.r, 0.56, 32), mats.drumCrimson);
    k.rotation.x = Math.PI / 2; k.position.set(ks.x, ks.r + 0.02, ks.z); kit.add(k);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ks.r, 0.032, 10, 32), makeGlowMatV11(0xffc044, 1.3));
    ring.position.set(ks.x, ks.r + 0.02, ks.z + 0.285); kit.add(ring);
    const kAO = createAODiscV11(ks.r * 1.1, 0.65); kAO.position.set(ks.x, 0.01, ks.z); kit.add(kAO);
    kicks.push(k); kickRings.push(ring);
  });

  const pedals = [];
  [-0.42, 0.0, 0.42].forEach((px) => {
    const pPivot = new THREE.Group(); pPivot.position.set(px, 0.04, -0.24);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.020, 0.34), mats.goldTrim);
    board.position.set(0, 0.05, 0.14); pPivot.add(board);
    const beaterStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 8), mats.brightChrome);
    beaterStem.position.set(0, 0.22, 0.30); pPivot.add(beaterStem);
    const beaterHead = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10), mats.drumHead);
    beaterHead.position.set(0, 0.38, 0.32); pPivot.add(beaterHead);
    kit.add(pPivot); pedals.push(pPivot);
  });

  const snares = [
    { x: -0.34, y: 0.90, z: -0.28, r: 0.22 },
    { x: -0.92, y: 0.94, z: -0.34, r: 0.17 },
    { x:  0.88, y: 0.94, z: -0.32, r: 0.18 }
  ].map((ss) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, ss.y, 10), mats.brightChrome);
    st.position.set(ss.x, ss.y * 0.5, ss.z); kit.add(st);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(ss.r, ss.r, 0.16, 24), mats.brightChrome);
    s.position.set(ss.x, ss.y, ss.z); kit.add(s);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(ss.r * 0.95, ss.r * 0.95, 0.02, 24), mats.drumHead);
    h.position.set(ss.x, ss.y + 0.085, ss.z); kit.add(h);
    return new THREE.Vector3(basePos.x + ss.x, basePos.y + ss.y + 0.09, basePos.z + ss.z);
  });

  const rackToms = [];
  for (let i = 0; i < 6; i++) {
    const ang = ((i / 5) - 0.5) * 1.95, rad = 1.22;
    const x = Math.sin(ang) * rad, z = Math.cos(ang) * rad - 0.52, y = 1.24 + (i % 2) * 0.05, r = 0.14 + i * 0.018;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24 + i * 0.02, 22), mats.drumCrimson);
    tm.position.set(x, y, z); tm.rotation.x = -0.34; kit.add(tm);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.02, 22), mats.drumHead);
    hd.position.set(x, y + 0.12, z - 0.04); hd.rotation.x = -0.34; kit.add(hd);
    rackToms.push({ mesh: tm, worldTarget: new THREE.Vector3(basePos.x + x, basePos.y + y + 0.12, basePos.z + z - 0.04) });
  }
  for (let i = 0; i < 6; i++) {
    const ang = ((i / 5) - 0.5) * 2.15, rad = 1.48;
    const x = Math.sin(ang) * rad, z = Math.cos(ang) * rad - 0.45, y = 1.78 + Math.cos(ang) * 0.08, r = 0.11 + i * 0.014;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.18, 20), mats.drumCobalt);
    tm.position.set(x, y, z); tm.rotation.x = -0.45; kit.add(tm);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.02, 20), mats.drumHead);
    hd.position.set(x, y + 0.09, z - 0.04); hd.rotation.x = -0.45; kit.add(hd);
    rackToms.push({ mesh: tm, worldTarget: new THREE.Vector3(basePos.x + x, basePos.y + y + 0.09, basePos.z + z - 0.04) });
  }

  [[-1.38, 0.72, -0.46], [-1.52, 0.70, -0.96], [1.38, 0.72, -0.46], [1.52, 0.70, -0.96]].forEach(([fx, fy, fz]) => {
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 22), mats.drumCrimson);
    ft.position.set(fx, fy, fz); kit.add(ft);
    const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 22), mats.drumHead);
    fh.position.set(fx, fy + 0.245, fz); kit.add(fh);
    const fAO = createAODiscV11(0.36, 0.60); fAO.position.set(fx, 0.01, fz); kit.add(fAO);
  });

  [[-1.62, 1.06, -0.10], [1.62, 1.06, -0.10], [-1.56, 1.12, -1.28], [1.56, 1.12, -1.28]].forEach(([ex, ey, ez], idx) => {
    const eth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, idx < 2 ? 0.08 : 0.16, 0.36, 20), mats.brassMat);
    eth.position.set(ex, ey, ez); kit.add(eth);
  });

  const cymbals = [];
  for (let i = 0; i < 14; i++) {
    const upper = i >= 6, idxInRow = upper ? (i - 6) : i, rowCount = upper ? 8 : 6;
    const ang = ((idxInRow / (rowCount - 1)) - 0.5) * (upper ? 2.45 : 2.15), rad = upper ? 1.82 : 1.56;
    const cx = Math.sin(ang) * rad, cz = Math.cos(ang) * rad - 0.35;
    const cy = upper ? (2.26 + (idxInRow % 2) * 0.14) : (1.52 + (idxInRow % 2) * 0.10);
    const cr = upper ? (0.28 + (idxInRow % 3) * 0.06) : (0.26 + (idxInRow % 3) * 0.05);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.34, 8), mats.brightChrome);
    stem.position.set(cx, cy - 0.17, cz); kit.add(stem);
    const cym = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.016, 26), mats.cymbalMat);
    cym.position.set(cx, cy, cz); cym.rotation.z = -Math.sin(ang) * 0.18; kit.add(cym);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(cr * 0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.brightChrome);
    bell.position.set(cx, cy + 0.008, cz); kit.add(bell);
    cymbals.push({ mesh: cym, baseRz: cym.rotation.z, wobble: 0, worldTarget: new THREE.Vector3(basePos.x + cx, basePos.y + cy + 0.02, basePos.z + cz) });
  }

  [-1.05, 1.05].forEach((gx) => {
    const gStand = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.014, 8, 28, Math.PI), mats.brightChrome);
    gStand.position.set(gx, 1.48, -1.58); kit.add(gStand);
    const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.032, 28), mats.brassMat);
    gong.rotation.x = Math.PI / 2; gong.position.set(gx, 1.72, -1.58); kit.add(gong);
  });
  for (let ci = 0; ci < 8; ci++) {
    const chime = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.55 - ci * 0.04, 8), mats.goldTrim);
    chime.position.set(-0.28 + ci * 0.08, 2.38, -1.32); kit.add(chime);
  }

  return {
    kit, kicks, kickRings, pedals, snares, rackToms, cymbals, pieceCount: 45,
    snareTarget: snares[0],
    floorTarget: new THREE.Vector3(basePos.x + 1.38, basePos.y + 0.98, basePos.z - 0.46)
  };
}

// FLEET IMPROVEMENTS #2, #3, #4: 3D Animated Audience + 32-Band Stage Spectrum EQ + Volumetric Light Cones + Pyro Fountains!
export function createArenaAtmosphereV11(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // 1) 32-Band 3D Stage-Edge Spectrum Equalizer Bars
  const eqBars = [];
  for (let i = 0; i < 32; i++) {
    const x = (i - 15.5) * 0.34;
    const mat = makeGlowMatV11(i % 2 === 0 ? 0x00e5ff : 0xff3ec8, 1.8);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.14), mat);
    bar.position.set(x, 0.05, 4.15);
    bar.scale.y = 0.08;
    group.add(bar);
    eqBars.push(bar);
  }

  // 2) Volumetric Stage Light Cones (sweeping overhead stadium beams)
  const beams = [];
  const beamPositions = [-5.5, -2.2, 2.2, 5.5];
  beamPositions.forEach((bx, idx) => {
    const bMat = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x00e5ff : 0xff3ec8,
      transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 10.5, 18, 1, true), bMat);
    cone.position.set(bx, 5.4, -0.8);
    group.add(cone);
    beams.push({ mesh: cone, baseX: bx, phase: idx * 1.4 });
  });

  // 3) 3D Animated Audience Silhouettes with Beat-Synced Phone Flashlights!
  const crowd = [];
  const silMat = new THREE.MeshStandardMaterial({ color: 0x080c16, roughness: 0.9, metalness: 0.1 });
  const phoneMat = makeGlowMatV11(0xdff6ff, 2.6);
  for (let i = 0; i < 42; i++) {
    const row = i < 20 ? 0 : 1;
    const idxInRow = row === 0 ? i : i - 20;
    const count = row === 0 ? 20 : 22;
    const x = ((idxInRow / (count - 1)) - 0.5) * 14.5 + (row * 0.3);
    const z = 5.8 + row * 1.45 + Math.sin(i * 2.1) * 0.28;
    const fan = new THREE.Group();
    fan.position.set(x, -0.55, z);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.85, 8), silMat);
    body.position.y = 0.42; fan.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), silMat);
    head.position.y = 0.96; fan.add(head);
    let lightDot = null;
    if (i % 3 === 0) {
      lightDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), phoneMat);
      lightDot.position.set(0.14, 1.24, -0.05);
      fan.add(lightDot);
    }
    group.add(fan);
    crowd.push({ grp: fan, baseY: -0.55, phase: i * 0.73, lightDot });
  }

  // 4) Front-Stage Pyro Spark Fountains (4 jets pulsing on heavy bass hits!)
  const pyroJets = [];
  [-3.8, -1.5, 1.5, 3.8].forEach((px) => {
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffaa33, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.2, 10, 1, true), pMat);
    jet.rotation.x = Math.PI;
    jet.position.set(px, 1.1, 3.85);
    group.add(jet);
    pyroJets.push(jet);
  });

  function update(t, bass, mid, high, freqData, concertMode = 'arena_rock') {
    const showPyro = (concertMode === 'arena_rock' || concertMode === 'cyber_rave');
    const isStudio = (concertMode === 'optimus_studio');
    // Update 32-band EQ
    for (let i = 0; i < eqBars.length; i++) {
      let v = 0.12;
      if (freqData && freqData.length > 64) {
        v = (freqData[Math.min(freqData.length - 1, 2 + i * 3)] || 0) / 255;
      } else {
        v = 0.15 + Math.abs(Math.sin(t * 4.5 + i * 0.45)) * (bass * 0.5 + mid * 0.5);
      }
      const h = Math.max(0.06, v * 1.15);
      eqBars[i].scale.y = THREE.MathUtils.lerp(eqBars[i].scale.y, h, 0.35);
      eqBars[i].position.y = eqBars[i].scale.y * 0.5;
      eqBars[i].visible = !isStudio;
    }
    // Sweep volumetric beams
    beams.forEach((b) => {
      b.mesh.visible = !isStudio;
      b.mesh.rotation.z = Math.sin(t * 0.85 + b.phase) * 0.42;
      b.mesh.rotation.x = Math.cos(t * 0.55 + b.phase) * 0.22;
      b.mesh.material.opacity = 0.04 + bass * 0.08 + high * 0.04;
    });
    // Bounce crowd & sway flashlights
    crowd.forEach((c) => {
      c.grp.visible = !isStudio;
      c.grp.position.y = c.baseY + Math.abs(Math.sin(t * 4.2 + c.phase)) * (0.04 + bass * 0.18);
      if (c.lightDot) c.lightDot.position.x = 0.14 + Math.sin(t * 2.6 + c.phase) * 0.12;
    });
    // Pyro jets on heavy bass peaks
    pyroJets.forEach((jet, ji) => {
      const burst = (showPyro && bass > 0.62) ? Math.min(0.85, (bass - 0.58) * 2.4) : 0;
      jet.material.opacity = THREE.MathUtils.lerp(jet.material.opacity, burst, 0.25);
      jet.scale.y = 0.4 + burst * (1.2 + Math.sin(t * 18 + ji) * 0.25);
    });
  }

  return { group, eqBars, beams, crowd, pyroJets, update };
}
