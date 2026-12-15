// RB v13.0 PHOTONBOUNCE ANATOMICAL MASTER
// Focused massive push on Dmitri's 3 priorities (PB-20261215-001856-d7fe41):
// (1) LIMBS: Full-body beat-synced hip-sway, knee-bend, foot-planted ankle compensation & satin-ceramic sculpted multi-layer limbs
// (2) FINGERS: Sculpted anatomical LatheGeometry 3-phalanx tapered fingers with matte silicone tactile pads (ZERO white cylinder pegs!) + exact per-chord fretboard contact IK + thumb behind neck + clean pick-pinch
// (3) LIP-SYNC: Real 6-viseme formant-driven articulated vocal mouth (REST, AH, EE, OO, FF, SS) with contoured upper/lower lips, subtle dental ridge & inner vocal cavity (ZERO flat oval!)
// + Guitarists & Drummer keep ZERO articulated mouths & crisp symbolic holographic smiles!
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMatV13(hex, intensity = 1.9) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.18, metalness: 0.25
  });
}

let _aoTex = null;
export function createAODiscV13(radius = 0.65, opacity = 0.72) {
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

function makeOrganicLathe(points, segs = 28) {
  const pts = points.map(([r, y]) => new THREE.Vector2(Math.max(0.0008, r), y));
  const g = new THREE.LatheGeometry(pts, segs);
  g.computeVertexNormals();
  return g;
}

export function createPaletteMaterialsV13() {
  return {
    // Museum-grade Satin-Ceramic Aerospace Finish (replaces toy-like high-gloss plastic!)
    pbShell:       new THREE.MeshPhysicalMaterial({ color: 0xeaf0f7, metalness: 0.26, roughness: 0.29, clearcoat: 0.42, clearcoatRoughness: 0.22, iridescence: 0.22, iridescenceIOR: 1.30, envMapIntensity: 1.45 }),
    pbRosePearl:   new THREE.MeshPhysicalMaterial({ color: 0xf4e3e8, metalness: 0.24, roughness: 0.26, clearcoat: 0.48, clearcoatRoughness: 0.18, iridescence: 0.38, iridescenceIOR: 1.35, envMapIntensity: 1.55 }),
    pbChampSilk:   new THREE.MeshPhysicalMaterial({ color: 0xeee0d2, metalness: 0.30, roughness: 0.27, clearcoat: 0.46, clearcoatRoughness: 0.19, iridescence: 0.32, iridescenceIOR: 1.33, envMapIntensity: 1.50 }),
    pbJoint:       new THREE.MeshPhysicalMaterial({ color: 0x161b25, metalness: 0.78, roughness: 0.34, clearcoat: 0.30, envMapIntensity: 1.25 }),
    pbTactilePad:  new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.78, metalness: 0.12 }), // Matte tactile silicone fingertip pads!
    pbDental:      new THREE.MeshStandardMaterial({ color: 0xeef6ff, emissive: 0x99ccff, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.1 }),
    pbVisor:       new THREE.MeshPhysicalMaterial({ color: 0x050811, metalness: 0.22, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.4 }),
    pbLeather:     new THREE.MeshStandardMaterial({ color: 0x181518, roughness: 0.65, metalness: 0.12 }),
    darkAlloy:     new THREE.MeshPhysicalMaterial({ color: 0x161c28, metalness: 0.90, roughness: 0.28, clearcoat: 0.4, envMapIntensity: 1.4 }),
    carbonFiber:   new THREE.MeshPhysicalMaterial({ color: 0x1a1f29, metalness: 0.65, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 1.3 }),
    brightChrome:  new THREE.MeshPhysicalMaterial({ color: 0xecf4ff, metalness: 0.96, roughness: 0.08, clearcoat: 0.9, clearcoatRoughness: 0.05, envMapIntensity: 2.0 }),
    brassMat:      new THREE.MeshPhysicalMaterial({ color: 0xe3b44c, metalness: 0.94, roughness: 0.16, clearcoat: 0.85, envMapIntensity: 1.8 }),
    cymbalMat:     new THREE.MeshPhysicalMaterial({ color: 0xe8be54, metalness: 0.96, roughness: 0.13, clearcoat: 0.9, clearcoatRoughness: 0.09, envMapIntensity: 1.9 }),
    goldTrim:      new THREE.MeshPhysicalMaterial({ color: 0xf7ca52, metalness: 0.95, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.9 }),
    rosewood:      new THREE.MeshPhysicalMaterial({ color: 0x3b2012, roughness: 0.36, metalness: 0.06, clearcoat: 0.50 }),
    mapleNeck:     new THREE.MeshPhysicalMaterial({ color: 0xd2a66c, roughness: 0.30, metalness: 0.06, clearcoat: 0.58 }),
    drumCrimson:   new THREE.MeshPhysicalMaterial({ color: 0xa61228, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumCobalt:    new THREE.MeshPhysicalMaterial({ color: 0x1c4496, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumHead:      new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.48, metalness: 0.05 }),
    get optimusShell() { return this.pbShell; },
    get optimusChamp() { return this.pbRosePearl; },
    get optimusJoint() { return this.pbJoint; },
    get optimusVisor() { return this.pbVisor; }
  };
}

// Accurate 8-Chord Guitar Voicing Library (real guitar string/fret fingerings!)
// stringIdx: 0 = Low E (+Y top of neck), 1 = A, 2 = D, 3 = G, 4 = B, 5 = High E (-Y bottom of neck)
export const CHORD_LIBRARY_V13 = [
  { name: 'Am', baseFret: 1, fingers: [
    { name: 'Index',  s: 4, fret: 1, pressed: true  },
    { name: 'Middle', s: 2, fret: 2, pressed: true  },
    { name: 'Ring',   s: 3, fret: 2, pressed: true  },
    { name: 'Pinky',  s: 5, fret: 3, pressed: false }
  ]},
  { name: 'C', baseFret: 1, fingers: [
    { name: 'Index',  s: 4, fret: 1, pressed: true  },
    { name: 'Middle', s: 2, fret: 2, pressed: true  },
    { name: 'Ring',   s: 1, fret: 3, pressed: true  },
    { name: 'Pinky',  s: 5, fret: 3, pressed: false }
  ]},
  { name: 'G', baseFret: 2, fingers: [
    { name: 'Index',  s: 1, fret: 2, pressed: true  },
    { name: 'Middle', s: 0, fret: 3, pressed: true  },
    { name: 'Ring',   s: 4, fret: 3, pressed: true  },
    { name: 'Pinky',  s: 5, fret: 3, pressed: true  }
  ]},
  { name: 'D', baseFret: 2, fingers: [
    { name: 'Index',  s: 3, fret: 2, pressed: true  },
    { name: 'Middle', s: 5, fret: 2, pressed: true  },
    { name: 'Ring',   s: 4, fret: 3, pressed: true  },
    { name: 'Pinky',  s: 5, fret: 4, pressed: false }
  ]},
  { name: 'Em', baseFret: 2, fingers: [
    { name: 'Index',  s: 1, fret: 2, pressed: true  },
    { name: 'Middle', s: 2, fret: 2, pressed: true  },
    { name: 'Ring',   s: 3, fret: 3, pressed: false },
    { name: 'Pinky',  s: 4, fret: 4, pressed: false }
  ]},
  { name: 'F', baseFret: 1, fingers: [
    { name: 'Index',  s: 0, fret: 1, pressed: true  },
    { name: 'Middle', s: 3, fret: 2, pressed: true  },
    { name: 'Ring',   s: 1, fret: 3, pressed: true  },
    { name: 'Pinky',  s: 2, fret: 3, pressed: true  }
  ]},
  { name: 'E7', baseFret: 1, fingers: [
    { name: 'Index',  s: 3, fret: 1, pressed: true  },
    { name: 'Middle', s: 1, fret: 2, pressed: true  },
    { name: 'Ring',   s: 2, fret: 2, pressed: false },
    { name: 'Pinky',  s: 4, fret: 3, pressed: true  }
  ]},
  { name: 'A7', baseFret: 2, fingers: [
    { name: 'Index',  s: 2, fret: 2, pressed: true  },
    { name: 'Middle', s: 4, fret: 2, pressed: true  },
    { name: 'Ring',   s: 3, fret: 3, pressed: false },
    { name: 'Pinky',  s: 5, fret: 3, pressed: true  }
  ]}
];

// =========================================================================
// ANATOMICAL SCULPTED HUMAN-PROPORTION 5-FINGER HAND (ZERO WHITE PEGS!)
// Uses tapered LatheGeometry bone phalanges + recessed dark knuckle joints + matte silicone tactile fingertip pads!
// =========================================================================
function makeTaperedPhalanx(rTop, rMid, rBot, len) {
  return makeOrganicLathe([
    [rTop * 0.85,  0.0],
    [rTop,        -len * 0.14],
    [rMid,        -len * 0.52],
    [rBot,        -len * 0.86],
    [rBot * 0.78, -len]
  ], 14);
}

export function createAnatomicalHandV13(mats, shellMat, thickness = 1.0, isPlayerLeft = false) {
  const hand = new THREE.Group();
  const s = thickness;

  // Sculpted ergonomic metacarpal palm (curved human back-of-hand + tapered wrist transition)
  const palmGeo = makeOrganicLathe([
    [0.024 * s,  0.00],
    [0.038 * s, -0.022 * s],
    [0.043 * s, -0.064 * s],
    [0.039 * s, -0.088 * s],
    [0.014 * s, -0.095 * s]
  ], 20);
  const palm = new THREE.Mesh(palmGeo, shellMat);
  palm.scale.set(1.02, 1.0, 0.38);
  hand.add(palm);

  // Subtle dark ergonomic palm grip liner
  const palmPad = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 14, 10), mats.pbTactilePad);
  palmPad.scale.set(1.08, 1.12, 0.24);
  palmPad.position.set(0, -0.052 * s, 0.011 * s);
  hand.add(palmPad);

  const fingers = [];
  // Realistic human knuckle arch (middle slightly longer & forward, pinky slightly recessed)
  const xOffs = isPlayerLeft ? [-0.031, -0.010, 0.011, 0.031] : [0.031, 0.010, -0.011, -0.031];
  const yArch = [-0.088, -0.092, -0.089, -0.082];
  const lens  = [0.074, 0.083, 0.078, 0.062];
  const radii = [0.0068, 0.0070, 0.0066, 0.0056];

  xOffs.forEach((xo, i) => {
    const base = new THREE.Group();
    base.position.set(xo * s, yArch[i] * s, 0.002);
    const r = radii[i] * s;
    const L1 = lens[i] * 0.46 * s;
    const L2 = lens[i] * 0.31 * s;
    const L3 = lens[i] * 0.23 * s;

    // Subtle dark MCP knuckle sphere
    base.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, 10, 8), mats.pbJoint));
    // Proximal phalanx (sculpted tapered satin shell)
    base.add(new THREE.Mesh(makeTaperedPhalanx(r * 0.98, r * 0.86, r * 0.88, L1), shellMat));

    const mid = new THREE.Group();
    mid.position.y = -L1;
    mid.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.86, 10, 8), mats.pbJoint));
    mid.add(new THREE.Mesh(makeTaperedPhalanx(r * 0.84, r * 0.74, r * 0.74, L2), shellMat));

    const tip = new THREE.Group();
    tip.position.y = -L2;
    tip.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 8, 6), mats.pbJoint));
    // Sculpted rounded distal fingertip + matte tactile silicone pad on underside!
    tip.add(new THREE.Mesh(makeTaperedPhalanx(r * 0.72, r * 0.64, r * 0.48, L3), shellMat));
    const tipCap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.56, 10, 8), mats.pbTactilePad);
    tipCap.scale.set(0.96, 1.15, 0.92);
    tipCap.position.set(0, -L3 * 0.92, -r * 0.14);
    tip.add(tipCap);

    mid.add(tip);
    base.add(mid);
    hand.add(base);
    fingers.push({ base, mid, tip, pad: tipCap, isThumb: false, idx: i, L1, L2: L2 + L3, baseX: xo * s });
  });

  // Opposing sculpted 2-phalanx anatomical thumb with matte tactile pad!
  const thumbBase = new THREE.Group();
  thumbBase.position.set((isPlayerLeft ? -0.042 : 0.042) * s, -0.036 * s, 0.012 * s);
  const tr = 0.0080 * s;
  thumbBase.add(new THREE.Mesh(new THREE.SphereGeometry(tr * 1.05, 10, 8), mats.pbJoint));
  thumbBase.add(new THREE.Mesh(makeTaperedPhalanx(tr, tr * 0.90, tr * 0.86, 0.038 * s), shellMat));
  const thumbTip = new THREE.Group();
  thumbTip.position.y = -0.038 * s;
  thumbTip.add(new THREE.Mesh(new THREE.SphereGeometry(tr * 0.84, 10, 8), mats.pbJoint));
  thumbTip.add(new THREE.Mesh(makeTaperedPhalanx(tr * 0.82, tr * 0.72, tr * 0.56, 0.030 * s), shellMat));
  const tPad = new THREE.Mesh(new THREE.SphereGeometry(tr * 0.64, 10, 8), mats.pbTactilePad);
  tPad.position.set(0, -0.028 * s, -tr * 0.15);
  thumbTip.add(tPad);
  thumbBase.add(thumbTip);
  hand.add(thumbBase);
  fingers.push({ base: thumbBase, mid: thumbTip, tip: null, isThumb: true, idx: 4 });

  return { hand, fingers, isPlayerLeft, thickness };
}

export function setHandCurlV13(handObj, curl01, spread = 0) {
  const sgn = handObj.isPlayerLeft ? 1 : -1;
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.set(-curl01 * 0.72, sgn * 0.45, sgn * (0.42 + curl01 * 0.30));
      if (f.mid) f.mid.rotation.set(-curl01 * 0.62, 0, 0);
      return;
    }
    const c = Math.max(0.06, Math.min(1.22, curl01));
    f.base.rotation.set(-c * 1.02, 0, (idx - 1.5) * spread);
    if (f.mid) f.mid.rotation.set(-c * 1.05, 0, 0);
    if (f.tip) f.tip.rotation.set(-c * 0.68, 0, 0);
  });
}

// Sculpted Organic Multi-Layer 2-Bone IK Arm (anatomical deltoid + bicep + mechanical tendon + forearm!)
export function createOrganicArmV13(parentGroup, shoulderLocalPos, mats, armorMat, glowMat, L1 = 0.52, L2 = 0.49, thickness = 1.0, isPlayerLeft = false, feminine = false) {
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  shoulderPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.062 * thickness, 18, 14), mats.pbJoint));

  const deltoid = new THREE.Mesh(
    new THREE.SphereGeometry(0.078 * thickness, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
    armorMat
  );
  deltoid.scale.set(feminine ? 0.88 : 1.02, 1.24, 0.96);
  deltoid.position.set(isPlayerLeft ? 0.010 : -0.010, 0.014, 0);
  deltoid.rotation.z = isPlayerLeft ? -0.28 : 0.28;
  shoulderPivot.add(deltoid);

  const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * thickness, 0.024 * thickness, L1 * 0.94, 14), mats.pbJoint);
  humerus.position.y = -L1 * 0.5; shoulderPivot.add(humerus);
  // Sculpted organic bicep/tricep fairing (covers core cleanly with ergonomic contour!)
  const bicepGeo = makeOrganicLathe([
    [0.048 * thickness, -L1 * 0.12],
    [0.062 * thickness, -L1 * 0.36],
    [0.056 * thickness, -L1 * 0.64],
    [0.040 * thickness, -L1 * 0.86],
    [0.030 * thickness, -L1 * 0.90]
  ], 24);
  const bicepShell = new THREE.Mesh(bicepGeo, armorMat);
  bicepShell.scale.set(0.94, 1.0, 1.08);
  shoulderPivot.add(bicepShell);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -L1, 0);
  shoulderPivot.add(elbowPivot);

  const elbowCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * thickness, 0.035 * thickness, 0.068 * thickness, 16), mats.pbJoint);
  elbowCyl.rotation.z = Math.PI / 2; elbowPivot.add(elbowCyl);
  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.037 * thickness, 0.0035 * thickness, 8, 18), glowMat);
  elbowRing.rotation.y = Math.PI / 2; elbowPivot.add(elbowRing);

  const foreCore = new THREE.Mesh(new THREE.CylinderGeometry(0.024 * thickness, 0.018 * thickness, L2 * 0.95, 14), mats.pbJoint);
  foreCore.position.y = -L2 * 0.5; elbowPivot.add(foreCore);
  const foreGeo = makeOrganicLathe([
    [0.042 * thickness, -L2 * 0.06],
    [0.052 * thickness, -L2 * 0.28],
    [0.040 * thickness, -L2 * 0.60],
    [0.027 * thickness, -L2 * 0.86],
    [0.022 * thickness, -L2 * 0.90]
  ], 24);
  const foreShell = new THREE.Mesh(foreGeo, armorMat);
  foreShell.scale.set(0.92, 1.0, 1.06);
  elbowPivot.add(foreShell);
  const wristStrip = new THREE.Mesh(new THREE.TorusGeometry(0.026 * thickness, 0.0035 * thickness, 8, 18), glowMat);
  wristStrip.rotation.x = Math.PI / 2; wristStrip.position.y = -L2 * 0.88; elbowPivot.add(wristStrip);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, -L2, 0);
  elbowPivot.add(handPivot);
  handPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.021 * thickness, 12, 10), mats.pbJoint));

  const handObj = createAnatomicalHandV13(mats, armorMat, thickness, isPlayerLeft);
  handPivot.add(handObj.hand);
  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, stickLen: 0, isPlayerLeft };
}

const _sPos = new THREE.Vector3(), _toT = new THREE.Vector3(), _pole = new THREE.Vector3();
const _bend = new THREE.Vector3(), _xAxis = new THREE.Vector3(), _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3(), _m = new THREE.Matrix4(), _qW = new THREE.Quaternion();
const _pInv = new THREE.Quaternion(), _ePos = new THREE.Vector3();

export function solveIKArmV13(arm, worldTarget, worldPoleDir) {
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
  arm.elbowPivot.updateWorldMatrix(true, false);
}

// =========================================================================
// HUMAN-ACCURATE ARCHED GUITARIST FRETBOARD FINGER CONTACT IK (v13.0!)
// =========================================================================
const _gWorldPos = new THREE.Vector3(), _gWorldQ = new THREE.Quaternion();
const _handLocalTgt = new THREE.Vector3(), _fingerTargetW = new THREE.Vector3(), _fBaseLocal = new THREE.Vector3();
const _eWorldQInv = new THREE.Quaternion(), _targetHandQ = new THREE.Quaternion(), _qRotHand = new THREE.Quaternion();

export function solveFretHandV13(arm, guitar, chord, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.fretAnchor.getWorldPosition(_gWorldPos);
  solveIKArmV13(arm, _gWorldPos, poleDir);

  guitar.group.getWorldQuaternion(_gWorldQ);
  _qRotHand.setFromEuler(new THREE.Euler(0.48, 0.0, Math.PI, 'YXZ'));
  _targetHandQ.copy(_gWorldQ).multiply(_qRotHand);
  arm.elbowPivot.getWorldQuaternion(_eWorldQInv).invert();
  arm.handPivot.quaternion.copy(_eWorldQInv).multiply(_targetHandQ);
  arm.handPivot.updateWorldMatrix(true, false);

  const handObj = arm.handObj;
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.set(0.78, 0.42, -0.32);
      if (f.mid) f.mid.rotation.set(0.42, 0, 0);
      return;
    }
    const cf = chord && chord.fingers ? chord.fingers[idx] : null;
    if (!cf) return;

    const fIdx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (cf.fret || 1) - 1));
    const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, cf.s || 0));
    const fx = guitar.fretPositions[fIdx] - 0.013;
    const sy = guitar.strings[sIdx].y;
    const sz = cf.pressed ? 0.034 : 0.064;

    _fingerTargetW.set(fx, sy, sz).applyMatrix4(guitar.group.matrixWorld);
    _handLocalTgt.copy(_fingerTargetW);
    arm.handPivot.worldToLocal(_handLocalTgt);

    _fBaseLocal.copy(f.base.position);
    const dx = _handLocalTgt.x - _fBaseLocal.x;
    const dy = _handLocalTgt.y - _fBaseLocal.y;
    const dz = _handLocalTgt.z - _fBaseLocal.z;

    const splayZ = THREE.MathUtils.clamp(Math.atan2(dx, Math.max(0.025, -dy)), -0.52, 0.52);
    const reachY = Math.max(0.014, -dy);
    const reachIn = -dz;
    const distYZ = Math.hypot(reachY, reachIn);
    const maxF = (f.L1 + f.L2) * 0.99;
    const clampedD = Math.max(0.024, Math.min(maxF, distYZ));
    const baseAng = Math.atan2(reachIn, reachY);
    const cosKnee = THREE.MathUtils.clamp((f.L1 * f.L1 + clampedD * clampedD - f.L2 * f.L2) / (2 * f.L1 * clampedD), -1, 1);
    const alpha = Math.acos(cosKnee);
    const cosBend = THREE.MathUtils.clamp((f.L1 * f.L1 + f.L2 * f.L2 - clampedD * clampedD) / (2 * f.L1 * f.L2), -1, 1);
    const bend = Math.PI - Math.acos(cosBend);

    // Classic arched guitarist finger bridge: knuckle arched cleanly outward, distal tip pressing straight down onto string!
    const rxBase = baseAng - alpha * 0.78;
    const rxMid  = Math.min(1.50, Math.max(0.32, bend * 0.95));
    const rxTip  = cf.pressed ? 0.72 : 0.16;

    f.base.rotation.set(THREE.MathUtils.clamp(rxBase, -0.55, 1.15), 0, splayZ);
    if (f.mid) f.mid.rotation.set(rxMid, 0, 0);
    if (f.tip) f.tip.rotation.set(rxTip, 0, 0);
  });
}

export function attachGuitarPickV13(arm, pickHex = 0x00e5ff) {
  const pickShape = new THREE.Shape();
  pickShape.moveTo(0, -0.020);
  pickShape.quadraticCurveTo(0.015, 0.004, 0.010, 0.014);
  pickShape.quadraticCurveTo(0, 0.019, -0.010, 0.014);
  pickShape.quadraticCurveTo(-0.015, 0.004, 0, -0.020);
  const pick = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pickShape, { depth: 0.0025, bevelEnabled: false }),
    makeGlowMatV13(pickHex, 1.4)
  );
  pick.position.set(0.028, -0.095, 0.032);
  pick.rotation.set(0.3, 0.5, -0.4);
  arm.handPivot.add(pick);
  return pick;
}

export function solveStrumHandV13(arm, guitar, strumOffsetY, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.strumAnchor.getWorldPosition(_gWorldPos);
  _gWorldPos.y += strumOffsetY;
  solveIKArmV13(arm, _gWorldPos, poleDir);
  guitar.group.getWorldQuaternion(_gWorldQ);
  _qRotHand.setFromEuler(new THREE.Euler(0.32, -0.26, -0.22, 'YXZ'));
  _targetHandQ.copy(_gWorldQ).multiply(_qRotHand);
  arm.elbowPivot.getWorldQuaternion(_eWorldQInv).invert();
  arm.handPivot.quaternion.copy(_eWorldQInv).multiply(_targetHandQ);
  // Real pick-grip posture: index & thumb pinched firmly, middle/ring/pinky gently fanned!
  arm.handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.set(-0.68, -0.45, -0.62);
      if (f.mid) f.mid.rotation.set(-0.55, 0, 0);
    } else if (idx === 0) {
      f.base.rotation.set(-0.98, 0, -0.04);
      if (f.mid) f.mid.rotation.set(-1.12, 0, 0);
      if (f.tip) f.tip.rotation.set(-0.72, 0, 0);
    } else {
      const c = 0.52 - idx * 0.08;
      f.base.rotation.set(-c * 0.95, 0, (idx - 1) * 0.08);
      if (f.mid) f.mid.rotation.set(-c * 0.90, 0, 0);
      if (f.tip) f.tip.rotation.set(-c * 0.55, 0, 0);
    }
  });
}

export function attachDrumstickGripV13(arm, colorHex = 0xffaa22) {
  const stickLen = 0.44;
  arm.stickLen = stickLen;
  setHandCurlV13(arm.handObj, 0.98, 0.02);
  const sg = new THREE.Group(); sg.position.set(0, -0.068, 0.028);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.0095, stickLen, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xf4d49c, emissive: colorHex, emissiveIntensity: 0.22, roughness: 0.26, clearcoat: 0.8 })
  );
  shaft.rotation.x = Math.PI * 0.5; shaft.position.z = stickLen * 0.44; sg.add(shaft);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), makeGlowMatV13(0xfff5d6, 0.9));
  tip.position.z = stickLen * 0.92; sg.add(tip);
  arm.handPivot.add(sg);
  return sg;
}

const _wristTgt = new THREE.Vector3(), _dirFromShoulder = new THREE.Vector3();
export function solveStickTipIKV13(arm, hitWorldPos, worldPoleDir, liftOffset = 0) {
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _dirFromShoulder.subVectors(hitWorldPos, _sPos);
  _dirFromShoulder.y = Math.min(_dirFromShoulder.y, -0.05);
  _dirFromShoulder.normalize();
  _wristTgt.copy(hitWorldPos).addScaledVector(_dirFromShoulder, -(arm.stickLen || 0.42) * 0.86);
  _wristTgt.y += 0.08 + liftOffset * 0.55;
  solveIKArmV13(arm, _wristTgt, worldPoleDir);
  arm.handPivot.lookAt(hitWorldPos.x, hitWorldPos.y + liftOffset, hitWorldPos.z);
}

// =========================================================================
// 6-VISEME SCULPTED ARTICULATED VOCAL MOUTH (REST, AH, EE, OO, FF, SS)
// Replaces simple stylized oval with true multi-part contoured lips + subtle teeth ridge + harmonic cavity!
// =========================================================================
const VISEME_SHAPES = {
  REST: { jaw: 0.00, width: 1.00, round: 0.00, upperLift: 0.000, teeth: 0.00, tuckLower: 0.00 },
  AH:   { jaw: 1.00, width: 1.02, round: 0.15, upperLift: 0.009, teeth: 0.85, tuckLower: 0.00 },
  EE:   { jaw: 0.44, width: 1.32, round: 0.00, upperLift: 0.007, teeth: 1.00, tuckLower: 0.00 },
  OO:   { jaw: 0.72, width: 0.62, round: 0.95, upperLift: 0.005, teeth: 0.10, tuckLower: 0.00 },
  FF:   { jaw: 0.22, width: 1.12, round: 0.00, upperLift: 0.006, teeth: 0.95, tuckLower: 0.75 },
  SS:   { jaw: 0.26, width: 1.24, round: 0.00, upperLift: 0.005, teeth: 0.90, tuckLower: 0.15 }
};

function createSculptedVocalMouthV13(accentHex, feminine, faceZ) {
  const mGroup = new THREE.Group();
  mGroup.position.set(0, 0.160, faceZ + 0.003);

  const lipMat = makeGlowMatV13(accentHex, 2.0);
  const lipRadius = feminine ? 0.0044 : 0.0038;

  // Contoured upper Cupid's-bow lip (graceful anatomical arch!)
  const upperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.044, -0.002, -0.011),
    new THREE.Vector3(-0.022,  0.005,  0.000),
    new THREE.Vector3(-0.009,  0.008,  0.004),
    new THREE.Vector3( 0.000,  0.005,  0.005),
    new THREE.Vector3( 0.009,  0.008,  0.004),
    new THREE.Vector3( 0.022,  0.005,  0.000),
    new THREE.Vector3( 0.044, -0.002, -0.011)
  ]);
  const upperLip = new THREE.Mesh(new THREE.TubeGeometry(upperCurve, 28, lipRadius, 10, false), lipMat);
  mGroup.add(upperLip);

  // Articulated lower lip (drops, rounds, or tucks for FF/VV!)
  const lowerPivot = new THREE.Group();
  mGroup.add(lowerPivot);
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.042, -0.002, -0.011),
    new THREE.Vector3(-0.020, -0.008,  0.000),
    new THREE.Vector3( 0.000, -0.010,  0.005),
    new THREE.Vector3( 0.020, -0.008,  0.000),
    new THREE.Vector3( 0.042, -0.002, -0.011)
  ]);
  const lowerLip = new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 28, lipRadius * 1.15, 10, false), lipMat);
  lowerPivot.add(lowerLip);

  // Subtle recessed upper dental ridge (visible during EE, FF, SS, AH — hidden at REST & OO!)
  const teethCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.028, 0.001, -0.005),
    new THREE.Vector3( 0.000, 0.002,  0.001),
    new THREE.Vector3( 0.028, 0.001, -0.005)
  ]);
  const teethMat = new THREE.MeshBasicMaterial({ color: 0xeef8ff, transparent: true, opacity: 0.0 });
  const upperTeeth = new THREE.Mesh(new THREE.TubeGeometry(teethCurve, 16, 0.0036, 8, false), teethMat);
  upperTeeth.position.set(0, 0.001, -0.002);
  mGroup.add(upperTeeth);

  // Deep recessed vocal cavity (dark shadowed interior + soft subtle inner harmonic pulse — NOT a flat white oval!)
  const backMat = new THREE.MeshBasicMaterial({ color: 0x03050a, transparent: true, opacity: 0.0 });
  const cavityBack = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), backMat);
  cavityBack.scale.set(1.15, 0.04, 0.25);
  cavityBack.position.set(0, -0.004, -0.006);
  mGroup.add(cavityBack);

  const tongueMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const tongueArc = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), tongueMat);
  tongueArc.scale.set(1.05, 0.35, 0.35);
  tongueArc.position.set(0, -0.014, -0.004);
  mGroup.add(tongueArc);

  return {
    group: mGroup, upperLip, lowerPivot, lowerLip, upperTeeth, teethMat,
    cavityBack, backMat, tongueArc, tongueMat, lipMat,
    curJaw: 0, curWidth: 1.0, curRound: 0, curUpper: 0, curTeeth: 0, curTuck: 0,
    activeViseme: 'REST'
  };
}

export function updateSingerVisemeV13(robot, vocalLevel, visemeName = 'REST', t = 0) {
  const vm = robot.vocalMouth;
  if (!vm) return;
  const active = vocalLevel > 0.02 && visemeName !== 'REST';
  const targetVis = active ? (VISEME_SHAPES[visemeName] || VISEME_SHAPES.AH) : VISEME_SHAPES.REST;
  const amp = active ? Math.min(1.0, vocalLevel * (0.88 + Math.sin(t * 24) * 0.12)) : 0.0;

  const tJaw   = targetVis.jaw * amp;
  const tWidth = active ? THREE.MathUtils.lerp(1.0, targetVis.width, Math.min(1, amp * 1.25)) : 1.0;
  const tRound = targetVis.round * amp;
  const tUpper = targetVis.upperLift * amp;
  const tTeeth = targetVis.teeth * amp;
  const tTuck  = targetVis.tuckLower * amp;

  const atk = tJaw > vm.curJaw ? 0.50 : 0.32;
  vm.curJaw   = THREE.MathUtils.lerp(vm.curJaw,   tJaw,   atk);
  vm.curWidth = THREE.MathUtils.lerp(vm.curWidth, tWidth, 0.36);
  vm.curRound = THREE.MathUtils.lerp(vm.curRound, tRound, 0.36);
  vm.curUpper = THREE.MathUtils.lerp(vm.curUpper, tUpper, 0.36);
  vm.curTeeth = THREE.MathUtils.lerp(vm.curTeeth, tTeeth, 0.36);
  vm.curTuck  = THREE.MathUtils.lerp(vm.curTuck,  tTuck,  0.36);
  vm.activeViseme = vm.curJaw > 0.04 ? visemeName : 'REST';

  const j = vm.curJaw;
  vm.group.scale.set(vm.curWidth, 1.0 + vm.curRound * 0.25, 1.0 + vm.curRound * 0.35);
  vm.upperLip.position.y = vm.curUpper;
  vm.lowerPivot.position.y = -j * 0.028 + vm.curTuck * 0.008;
  vm.lowerPivot.position.z = -vm.curTuck * 0.005;
  vm.lowerPivot.scale.y = 1.0 + j * 0.95;

  vm.teethMat.opacity = j > 0.08 ? Math.min(0.88, vm.curTeeth * 0.90) : 0.0;
  vm.upperTeeth.position.y = vm.curUpper - 0.004;

  vm.cavityBack.position.y = -j * 0.012;
  vm.cavityBack.scale.set(1.05, Math.max(0.02, j * 0.92), 0.25);
  vm.backMat.opacity = j > 0.05 ? Math.min(0.92, j * 1.1) : 0.0;

  vm.tongueArc.position.y = -j * 0.018;
  vm.tongueArc.scale.set(0.85, Math.max(0.02, j * 0.42), 0.35);
  vm.tongueMat.opacity = j > 0.06 ? Math.min(0.62, j * 0.65) : 0.0;
  vm.lipMat.emissiveIntensity = 1.65 + j * 2.1;
}

// =========================================================================
// FULL-BODY FOOT-PLANTED GROOVE & KNEE/HIP/ANKLE ARTICULATION (v13.0!)
// Keeps both feet planted firmly on the stage while bending knees, swaying hips,
// and executing natural musician weight-shifts + beat-synced heel taps!
// =========================================================================
export function updateLimbGrooveV13(robot, t, energy = 0.5, phase = 0) {
  if (robot.seated) return;
  const groove = Math.sin(t * 3.4 + phase);
  const bounce = Math.abs(Math.sin(t * 3.4 + phase));
  const kneeBend = 0.12 + bounce * (0.16 + energy * 0.20); // real visible knee articulation!
  const L = 0.45;
  // Exact vertical drop so feet stay planted flat on stage floor: yDrop = 2*L*(1 - cos(kneeBend/2))
  const halfB = kneeBend * 0.5;
  const yDrop = 2 * L * (1 - Math.cos(halfB));

  // Lateral hip sway + subtle hip shift
  const swayX = groove * (robot.feminine ? 0.048 : 0.032) * (0.6 + energy * 0.6);
  const hipRoll = groove * (robot.feminine ? 0.075 : 0.042);

  robot.hipsGroup.position.set(swayX, robot.hipBaseY - yDrop, 0);
  robot.hipsGroup.rotation.z = hipRoll;

  // Left & Right leg bend + alternating musical heel-tap on strong beats!
  const tapL = Math.max(0, Math.sin(t * 6.8 + phase)) * 0.14 * energy;
  const tapR = Math.max(0, -Math.sin(t * 6.8 + phase)) * 0.10 * energy;

  robot.leftLeg.hip.rotation.x  = -halfB - tapL * 0.35;
  robot.leftLeg.hip.rotation.z  = -hipRoll * 0.85;
  robot.leftLeg.knee.rotation.x =  kneeBend + tapL * 0.50;
  robot.leftLeg.ankle.rotation.x = -halfB + tapL * 0.65;

  robot.rightLeg.hip.rotation.x  = -halfB - tapR * 0.35;
  robot.rightLeg.hip.rotation.z  = -hipRoll * 0.85;
  robot.rightLeg.knee.rotation.x =  kneeBend + tapR * 0.50;
  robot.rightLeg.ankle.rotation.x = -halfB + tapR * 0.65;

  // Counter-balance torso tilt for graceful S-curve posture!
  robot.torso.position.y = 0.06;
  robot.torso.rotation.z = -hipRoll * 0.65;
}

// =========================================================================
// ORIGINAL PHOTONBOUNCE ANATOMICAL HUMANOID ROBOT (v13.0!)
// =========================================================================
export function createPhotonHumanoidV13(scene, mats, {
  name, style = 'frontman', pos = [0, 0, 0], rotY = 0, accentHex = 0x00e5ff,
  scale = 1.0, isSinger = false, feminine = false, seated = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  root.userData.robotName = name;
  scene.add(root);

  root.add(createAODiscV13(0.58, 0.72));

  const outfitArmorMat = (feminine ? (style === 'duet_proto' ? mats.pbChampSilk : mats.pbRosePearl) : mats.pbShell).clone();
  const outfitPlateMat = mats.pbJoint.clone();
  const outfitGlowMat  = makeGlowMatV13(accentHex, 2.0);

  const isTitan   = (style === 'titan_bass');
  const shoulderW = feminine ? 0.255 : (isTitan ? 0.385 : 0.340);
  const legSpread = feminine ? 0.105 : (isTitan ? 0.155 : 0.132);
  const hipY      = 0.98;

  // Pelvis/Hips master group — allows full-body foot-planted knee-bend & hip-sway!
  const hipsGroup = new THREE.Group();
  hipsGroup.position.set(0, hipY, 0);
  root.add(hipsGroup);

  function makeLeg(xSign) {
    const hip = new THREE.Group(); hip.position.set(xSign * legSpread, 0, 0); hipsGroup.add(hip);
    hip.add(new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.062 : 0.070, 18, 14), mats.pbJoint));

    const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.036 : 0.048, feminine ? 0.028 : 0.038, 0.44, 16), mats.pbJoint);
    thighCore.position.y = -0.225; hip.add(thighCore);

    const thighGeo = makeOrganicLathe(feminine ? [
      [0.084, -0.02], [0.098, -0.11], [0.090, -0.23], [0.068, -0.34], [0.052, -0.42]
    ] : [
      [0.084, -0.02], [0.094, -0.12], [0.088, -0.25], [0.070, -0.36], [0.056, -0.42]
    ], 28);
    const thighShell = new THREE.Mesh(thighGeo, outfitArmorMat);
    thighShell.scale.set(feminine ? 0.98 : 0.94, 1.0, feminine ? 1.12 : 1.08);
    hip.add(thighShell);

    // Mechanical piston tendon behind thigh -> knee
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), mats.brightChrome);
    piston.position.set(0, -0.22, -0.058); hip.add(piston);

    const knee = new THREE.Group(); knee.position.y = -0.45; hip.add(knee);
    const kneeCyl = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.038 : 0.048, feminine ? 0.038 : 0.048, 0.072, 16), mats.pbJoint);
    kneeCyl.rotation.z = Math.PI / 2; knee.add(kneeCyl);
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.042 : 0.052, 16, 12), outfitArmorMat);
    kneeCap.scale.set(0.86, 1.18, 0.65); kneeCap.position.set(0, 0.008, 0.036); knee.add(kneeCap);

    const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.026 : 0.036, feminine ? 0.020 : 0.028, 0.44, 14), mats.pbJoint);
    shinCore.position.y = -0.225; knee.add(shinCore);

    const calfGeo = makeOrganicLathe(feminine ? [
      [0.048, -0.02], [0.066, -0.14], [0.058, -0.26], [0.038, -0.36], [0.030, -0.42]
    ] : [
      [0.056, -0.02], [0.074, -0.15], [0.066, -0.27], [0.046, -0.37], [0.038, -0.42]
    ], 28);
    const calfShell = new THREE.Mesh(calfGeo, outfitArmorMat);
    calfShell.scale.set(0.92, 1.0, 1.14);
    knee.add(calfShell);

    const shinSeam = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.22, 0.009), outfitGlowMat);
    shinSeam.position.set(0, -0.21, feminine ? 0.056 : 0.068); knee.add(shinSeam);

    const ankle = new THREE.Group(); ankle.position.y = -0.45; knee.add(ankle);
    ankle.add(new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.028 : 0.034, 12, 10), mats.pbJoint));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.072 : 0.094, 0.044, 0.14), outfitArmorMat);
    foot.position.set(0, -0.034, 0.02); ankle.add(foot);
    const toeBox = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.068 : 0.090, 0.034, 0.10), mats.pbJoint);
    toeBox.position.set(0, -0.040, 0.12); ankle.add(toeBox);
    const soleGlow = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.064 : 0.086, 0.008, 0.21), outfitGlowMat);
    soleGlow.position.set(0, -0.060, 0.06); ankle.add(soleGlow);

    if (seated) {
      hip.rotation.x = -1.28;
      knee.rotation.x = 1.32;
    }
    return { hip, knee, ankle };
  }
  const leftLeg  = makeLeg(1);
  const rightLeg = makeLeg(-1);

  const torso = new THREE.Group();
  torso.position.set(0, 0.06, 0);
  hipsGroup.add(torso);

  if (feminine) {
    const femPelvisGeo = makeOrganicLathe([
      [0.125, -0.08], [0.168, 0.00], [0.172, 0.07], [0.140, 0.13], [0.095, 0.18]
    ], 32);
    const pelvis = new THREE.Mesh(femPelvisGeo, outfitArmorMat);
    pelvis.scale.set(1.16, 1.0, 0.78); torso.add(pelvis);

    const waistGeo = makeOrganicLathe([[0.098, 0.15], [0.084, 0.23], [0.096, 0.31]], 24);
    const waistCore = new THREE.Mesh(waistGeo, mats.pbJoint);
    waistCore.scale.set(1.12, 1.0, 0.74); torso.add(waistCore);

    const waistRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.0055, 10, 32), outfitGlowMat);
    waistRibbon.rotation.x = Math.PI / 2; waistRibbon.scale.set(1.14, 0.76, 1.0);
    waistRibbon.position.y = 0.225; torso.add(waistRibbon);

    const femChestGeo = makeOrganicLathe([
      [0.092, 0.28], [0.142, 0.37], [0.172, 0.46], [0.156, 0.57], [0.098, 0.64]
    ], 36);
    const chestMain = new THREE.Mesh(femChestGeo, outfitArmorMat);
    chestMain.scale.set(1.10, 1.0, 0.80); torso.add(chestMain);

    [-0.062, 0.062].forEach((bx) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 18), outfitArmorMat);
      lobe.scale.set(1.06, 1.02, 0.72); lobe.position.set(bx, 0.455, 0.072); torso.add(lobe);
    });
    [-1, 1].forEach((s) => {
      const clav = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.006, 0.010), outfitGlowMat);
      clav.position.set(s * 0.068, 0.575, 0.118); clav.rotation.z = -s * 0.22; torso.add(clav);
    });
  } else {
    const pelvisGeo = makeOrganicLathe([[0.130, -0.07], [0.162, 0.01], [0.160, 0.08], [0.138, 0.13]], 28);
    const pelvis = new THREE.Mesh(pelvisGeo, outfitArmorMat);
    pelvis.scale.set(1.16, 1.0, 0.72); torso.add(pelvis);

    const waistGeo = makeOrganicLathe([[0.132, 0.11], [0.120, 0.21], [0.144, 0.30]], 24);
    const waistCore = new THREE.Mesh(waistGeo, mats.pbJoint);
    waistCore.scale.set(1.14, 1.0, 0.72); torso.add(waistCore);

    const chestGeo = makeOrganicLathe([
      [0.144, 0.28], [shoulderW * 0.64, 0.40], [shoulderW * 0.80, 0.53], [shoulderW * 0.72, 0.61], [0.112, 0.65]
    ], 36);
    const chestMain = new THREE.Mesh(chestGeo, outfitArmorMat);
    chestMain.scale.set(1.14, 1.0, 0.70); torso.add(chestMain);

    const sternumLine = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.24, 0.012), mats.pbJoint);
    sternumLine.position.set(0, 0.44, 0.184); torso.add(sternumLine);
  }

  const chestCore = new THREE.Group();
  chestCore.position.set(0, 0.505, feminine ? 0.145 : 0.184);
  [-1, 1].forEach((s) => {
    const chev = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.007, 0.009), outfitGlowMat);
    chev.position.set(s * 0.018, 0, 0); chev.rotation.z = -s * 0.42; chestCore.add(chev);
  });
  torso.add(chestCore);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, shoulderW * 0.64, 0.09, 24), mats.pbJoint);
  collar.scale.set(1.10, 1.0, 0.70); collar.position.y = 0.65; torso.add(collar);
  const collarLED = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.0055, 8, 28), outfitGlowMat);
  collarLED.rotation.x = Math.PI / 2; collarLED.position.y = 0.685; torso.add(collarLED);

  const head = new THREE.Group();
  head.position.set(0, 0.71, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.036 : 0.044, feminine ? 0.048 : 0.058, feminine ? 0.16 : 0.14, 18), mats.pbJoint);
  neck.position.y = 0.05; head.add(neck);
  [-0.028, 0.028].forEach((nx) => {
    const nt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 8), mats.brightChrome);
    nt.position.set(nx, 0.045, 0.026); head.add(nt);
  });

  const headGeo = makeOrganicLathe(feminine ? [
    [0.036, 0.08], [0.082, 0.12], [0.112, 0.18], [0.124, 0.25], [0.114, 0.31], [0.072, 0.35], [0.005, 0.365]
  ] : [
    [0.048, 0.08], [0.098, 0.12], [0.124, 0.18], [0.134, 0.25], [0.124, 0.31], [0.082, 0.355], [0.005, 0.370]
  ], 32);
  const cranium = new THREE.Mesh(headGeo, outfitArmorMat);
  cranium.scale.set(0.86, 1.0, 1.04); head.add(cranium);

  const crownArc = new THREE.Mesh(new THREE.TorusGeometry(feminine ? 0.126 : 0.136, 0.0065, 10, 28, Math.PI * 0.78), outfitGlowMat);
  crownArc.rotation.y = Math.PI / 2; crownArc.rotation.z = Math.PI * 0.11;
  crownArc.position.set(0, 0.23, -0.008); head.add(crownArc);

  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.020, 16), mats.pbJoint);
    earPod.rotation.z = Math.PI / 2; earPod.position.set(side * (feminine ? 0.106 : 0.116), 0.22, 0.0); head.add(earPod);
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0038, 8, 18), outfitGlowMat);
    earRing.rotation.y = Math.PI / 2; earRing.position.set(side * (feminine ? 0.117 : 0.127), 0.22, 0.0); head.add(earRing);
  });

  if (feminine) {
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.0055, 10, 32, Math.PI * 0.72), mats.goldTrim);
    tiara.rotation.x = Math.PI * 0.42; tiara.rotation.z = Math.PI * 0.14;
    tiara.position.set(0, 0.325, 0.015); head.add(tiara);
  }

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(feminine ? 0.129 : 0.139, 32, 24, -Math.PI * 0.45, Math.PI * 0.90, Math.PI * 0.16, Math.PI * 0.70),
    mats.pbVisor
  );
  visor.scale.set(0.89, 1.06, 1.06); visor.position.set(0, 0.222, 0.022); visor.rotation.y = Math.PI * 0.5;
  head.add(visor);

  const faceZ = feminine ? 0.152 : 0.163;
  [-1, 1].forEach((side) => {
    const eyeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.018, 0.252, faceZ - 0.004),
      new THREE.Vector3(side * 0.040, feminine ? 0.264 : 0.259, faceZ + 0.006),
      new THREE.Vector3(side * 0.062, feminine ? 0.256 : 0.251, faceZ - 0.010)
    );
    head.add(new THREE.Mesh(new THREE.TubeGeometry(eyeCurve, 14, feminine ? 0.0044 : 0.0038, 8, false), outfitGlowMat));
  });

  let vocalMouth = null;
  let holoSmile = null;
  const mouthBars = [];

  if (isSinger) {
    vocalMouth = createSculptedVocalMouthV13(accentHex, feminine, faceZ);
    head.add(vocalMouth.group);
  } else {
    const smileGroup = new THREE.Group();
    smileGroup.position.set(0, 0.168, faceZ + 0.004);
    head.add(smileGroup);
    const smileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.046,  0.012, -0.012),
      new THREE.Vector3( 0.000, -0.014,  0.005),
      new THREE.Vector3( 0.046,  0.012, -0.012)
    );
    const smileMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.95 });
    smileGroup.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 22, 0.0042, 8, false), smileMat));
    const haloMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false });
    smileGroup.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 22, 0.011, 8, false), haloMat));
    [-0.049, 0.049].forEach((cx) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 8), smileMat);
      dot.position.set(cx, 0.014, -0.012); smileGroup.add(dot);
    });
    holoSmile = { group: smileGroup, smileMat, haloMat };
  }

  const thick = feminine ? 0.80 : (isTitan ? 1.05 : 0.94);
  const L1 = feminine ? 0.45 : 0.51, L2 = feminine ? 0.43 : 0.49;
  const playerLeftArm  = createOrganicArmV13(torso, new THREE.Vector3( shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, true, feminine);
  const playerRightArm = createOrganicArmV13(torso, new THREE.Vector3(-shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, false, feminine);

  return {
    name, style, root, hipsGroup, torso, head, vocalMouth, holoSmile, mouthBars, chestCore, visor,
    outfitArmorMat, outfitPlateMat, outfitGlowMat,
    leftLeg, rightLeg,
    playerLeftArm, playerRightArm,
    leftArm: playerLeftArm, rightArm: playerRightArm,
    baseY: pos[1], hipBaseY: hipY, torsoBaseY: 0.06, isSinger, feminine, seated
  };
}

// Re-export guitar, Rishad kit, and arena atmosphere cleanly from v12 so zero regressions!
export {
  createOrganicGuitarV12 as createOrganicGuitarV13,
  applyChordToGuitarV12 as applyChordToGuitarV13,
  createRishadKitV12 as createRishadKitV13,
  createArenaAtmosphereV12 as createArenaAtmosphereV13
} from './rb_robots_v12.js';
