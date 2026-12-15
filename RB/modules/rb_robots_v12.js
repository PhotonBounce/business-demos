// RB v12.0 PHOTONBOUNCE ORIGINAL HUMANOID MASTER
// (1) Original PhotonBounce organic ergonomic sculpted humanoid anatomy (LatheGeometry anatomical contours, NOT Tesla copy)
// (2) Curvier, more beautiful hourglass female background singers (DUET-05, DIVA-1..3)
// (3) Articulated vowel-shaped luminous vocal mouths ONLY on singers (reacting strictly to vocals, never instrumentals)
// (4) NO articulated mouths on guitarists & drummer — crisp symbolic holographic smiles on their obsidian faceplates
// (5) Human-accurate 2-bone arm IK + per-finger fretboard IK placing each fingertip on exact chord fret & string + guitar strap + seated drum pedal rig + realistic mic grips!
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMatV12(hex, intensity = 2.0) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.14, metalness: 0.25
  });
}

let _aoTex = null;
export function createAODiscV12(radius = 0.65, opacity = 0.72) {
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

// Helper: smooth organic LatheGeometry from [radius, y] control points
function makeOrganicLathe(points, segs = 28) {
  const pts = points.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
  const g = new THREE.LatheGeometry(pts, segs);
  g.computeVertexNormals();
  return g;
}

export function createPaletteMaterialsV12() {
  return {
    // Original PhotonBounce Organic Palette: Iridescent Alabaster-Titanium + Rose-Champagne Pearl (feminine) + Sculpted Anthracite-Carbon Joints + Smoked Obsidian Visor
    pbShell:       new THREE.MeshPhysicalMaterial({ color: 0xf0f4fa, metalness: 0.34, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05, iridescence: 0.35, iridescenceIOR: 1.32, envMapIntensity: 1.85 }),
    pbRosePearl:   new THREE.MeshPhysicalMaterial({ color: 0xf7e8ec, metalness: 0.30, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.04, iridescence: 0.55, iridescenceIOR: 1.38, envMapIntensity: 1.95 }),
    pbChampSilk:   new THREE.MeshPhysicalMaterial({ color: 0xf2e4d8, metalness: 0.38, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05, iridescence: 0.45, iridescenceIOR: 1.35, envMapIntensity: 1.90 }),
    pbJoint:       new THREE.MeshPhysicalMaterial({ color: 0x151a24, metalness: 0.78, roughness: 0.28, clearcoat: 0.55, envMapIntensity: 1.4 }),
    pbVisor:       new THREE.MeshPhysicalMaterial({ color: 0x050811, metalness: 0.22, roughness: 0.03, clearcoat: 1.0, clearcoatRoughness: 0.01, envMapIntensity: 2.6 }),
    pbLeather:     new THREE.MeshStandardMaterial({ color: 0x181518, roughness: 0.65, metalness: 0.12 }),
    darkAlloy:     new THREE.MeshPhysicalMaterial({ color: 0x161c28, metalness: 0.90, roughness: 0.26, clearcoat: 0.5, envMapIntensity: 1.5 }),
    carbonFiber:   new THREE.MeshPhysicalMaterial({ color: 0x1a1f29, metalness: 0.65, roughness: 0.34, clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 1.4 }),
    brightChrome:  new THREE.MeshPhysicalMaterial({ color: 0xecf4ff, metalness: 0.98, roughness: 0.06, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 2.1 }),
    brassMat:      new THREE.MeshPhysicalMaterial({ color: 0xe3b44c, metalness: 0.94, roughness: 0.16, clearcoat: 0.85, envMapIntensity: 1.8 }),
    cymbalMat:     new THREE.MeshPhysicalMaterial({ color: 0xe8be54, metalness: 0.96, roughness: 0.13, clearcoat: 0.9, clearcoatRoughness: 0.09, envMapIntensity: 1.9 }),
    goldTrim:      new THREE.MeshPhysicalMaterial({ color: 0xf7ca52, metalness: 0.95, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.9 }),
    rosewood:      new THREE.MeshPhysicalMaterial({ color: 0x3b2012, roughness: 0.34, metalness: 0.06, clearcoat: 0.55 }),
    mapleNeck:     new THREE.MeshPhysicalMaterial({ color: 0xd2a66c, roughness: 0.28, metalness: 0.06, clearcoat: 0.65 }),
    drumCrimson:   new THREE.MeshPhysicalMaterial({ color: 0xa61228, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumCobalt:    new THREE.MeshPhysicalMaterial({ color: 0x1c4496, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumHead:      new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.48, metalness: 0.05 }),
    // Legacy aliases so stage themes work seamlessly
    get optimusShell() { return this.pbShell; },
    get optimusChamp() { return this.pbRosePearl; },
    get optimusJoint() { return this.pbJoint; },
    get optimusVisor() { return this.pbVisor; }
  };
}

// Real 8-Chord Guitar Voicing Library (accurate real guitar fingerings!)
// stringIdx: 0 = Low E (top of neck, +Y), 1 = A, 2 = D, 3 = G, 4 = B, 5 = High E (bottom of neck, -Y)
// fret: absolute fret number (1..12); pressed: true if finger presses fretboard
export const CHORD_LIBRARY_V12 = [
  { name: 'Am', baseFret: 1, fingers: [
    { name: 'Index',  s: 4, fret: 1, pressed: true  }, // B string, 1st fret
    { name: 'Middle', s: 2, fret: 2, pressed: true  }, // D string, 2nd fret
    { name: 'Ring',   s: 3, fret: 2, pressed: true  }, // G string, 2nd fret
    { name: 'Pinky',  s: 5, fret: 3, pressed: false }  // hovering naturally
  ]},
  { name: 'C', baseFret: 1, fingers: [
    { name: 'Index',  s: 4, fret: 1, pressed: true  }, // B string, 1st fret
    { name: 'Middle', s: 2, fret: 2, pressed: true  }, // D string, 2nd fret
    { name: 'Ring',   s: 1, fret: 3, pressed: true  }, // A string, 3rd fret
    { name: 'Pinky',  s: 5, fret: 3, pressed: false }
  ]},
  { name: 'G', baseFret: 2, fingers: [
    { name: 'Index',  s: 1, fret: 2, pressed: true  }, // A string, 2nd fret
    { name: 'Middle', s: 0, fret: 3, pressed: true  }, // Low E, 3rd fret
    { name: 'Ring',   s: 4, fret: 3, pressed: true  }, // B string, 3rd fret
    { name: 'Pinky',  s: 5, fret: 3, pressed: true  }  // High E, 3rd fret
  ]},
  { name: 'D', baseFret: 2, fingers: [
    { name: 'Index',  s: 3, fret: 2, pressed: true  }, // G string, 2nd fret
    { name: 'Middle', s: 5, fret: 2, pressed: true  }, // High E, 2nd fret
    { name: 'Ring',   s: 4, fret: 3, pressed: true  }, // B string, 3rd fret
    { name: 'Pinky',  s: 5, fret: 4, pressed: false }
  ]},
  { name: 'Em', baseFret: 2, fingers: [
    { name: 'Index',  s: 1, fret: 2, pressed: true  }, // A string, 2nd fret
    { name: 'Middle', s: 2, fret: 2, pressed: true  }, // D string, 2nd fret
    { name: 'Ring',   s: 3, fret: 3, pressed: false },
    { name: 'Pinky',  s: 4, fret: 4, pressed: false }
  ]},
  { name: 'F', baseFret: 1, fingers: [
    { name: 'Index',  s: 0, fret: 1, pressed: true  }, // Barre 1st fret
    { name: 'Middle', s: 3, fret: 2, pressed: true  }, // G string, 2nd fret
    { name: 'Ring',   s: 1, fret: 3, pressed: true  }, // A string, 3rd fret
    { name: 'Pinky',  s: 2, fret: 3, pressed: true  }  // D string, 3rd fret
  ]},
  { name: 'E7', baseFret: 1, fingers: [
    { name: 'Index',  s: 3, fret: 1, pressed: true  }, // G string, 1st fret
    { name: 'Middle', s: 1, fret: 2, pressed: true  }, // A string, 2nd fret
    { name: 'Ring',   s: 2, fret: 2, pressed: false },
    { name: 'Pinky',  s: 4, fret: 3, pressed: true  }  // B string, 3rd fret
  ]},
  { name: 'A7', baseFret: 2, fingers: [
    { name: 'Index',  s: 2, fret: 2, pressed: true  }, // D string, 2nd fret
    { name: 'Middle', s: 4, fret: 2, pressed: true  }, // B string, 2nd fret
    { name: 'Ring',   s: 3, fret: 3, pressed: false },
    { name: 'Pinky',  s: 5, fret: 3, pressed: true  }  // High E, 3rd fret
  ]}
];

// Human-Accurate 5-Finger Articulated Hand (with exposed fingertip world targets for exact fretboard IK!)
export function createOrganicHandV12(mats, shellMat, glowMat, thickness = 1.0, isPlayerLeft = false) {
  const hand = new THREE.Group();
  // Sculpted tapered palm (organic rounded bevel)
  const palmGeo = makeOrganicLathe([
    [0.030 * thickness,  0.00],
    [0.046 * thickness, -0.025 * thickness],
    [0.050 * thickness, -0.072 * thickness],
    [0.044 * thickness, -0.098 * thickness],
    [0.015 * thickness, -0.104 * thickness]
  ], 18);
  const palm = new THREE.Mesh(palmGeo, shellMat);
  palm.scale.set(1.02, 1.0, 0.44);
  hand.add(palm);

  const innerPad = new THREE.Mesh(new THREE.BoxGeometry(0.074 * thickness, 0.082 * thickness, 0.018 * thickness), mats.pbJoint);
  innerPad.position.set(0, -0.052 * thickness, 0.014 * thickness);
  hand.add(innerPad);

  const fingers = [];
  // For Player's LEFT hand (+X), facing palm in +Z: Index is on -X (closest to nut when fretting), Pinky on +X!
  const xOffs = isPlayerLeft ? [-0.034, -0.012, 0.011, 0.033] : [0.034, 0.012, -0.011, -0.033];
  const lens  = [0.076, 0.086, 0.080, 0.064];
  xOffs.forEach((xo, i) => {
    const base = new THREE.Group();
    base.position.set(xo * thickness, -0.096 * thickness, 0.002);
    const L1 = lens[i] * 0.48 * thickness;
    const L2 = lens[i] * 0.34 * thickness;
    const L3 = lens[i] * 0.22 * thickness;

    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * thickness, 10, 8), mats.pbJoint);
    base.add(kn);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0070 * thickness, 0.0082 * thickness, L1, 10), shellMat);
    p1.position.y = -L1 * 0.5; base.add(p1);

    const mid = new THREE.Group();
    mid.position.y = -L1;
    const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.0070 * thickness, 10, 8), mats.pbJoint);
    mid.add(j2);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0058 * thickness, 0.0068 * thickness, L2, 10), shellMat);
    p2.position.y = -L2 * 0.5; mid.add(p2);

    const tip = new THREE.Group();
    tip.position.y = -L2;
    const p3 = new THREE.Mesh(new THREE.CylinderGeometry(0.0046 * thickness, 0.0056 * thickness, L3, 10), shellMat);
    p3.position.y = -L3 * 0.5; tip.add(p3);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.0064 * thickness, 10, 8), glowMat);
    pad.position.y = -L3; tip.add(pad);

    mid.add(tip);
    base.add(mid);
    hand.add(base);
    fingers.push({ base, mid, tip, pad, isThumb: false, idx: i, L1, L2: L2 + L3, baseX: xo * thickness });
  });

  // Opposing 2-segment human thumb!
  const thumbBase = new THREE.Group();
  thumbBase.position.set((isPlayerLeft ? -0.048 : 0.048) * thickness, -0.038 * thickness, 0.016 * thickness);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0082 * thickness, 0.0096 * thickness, 0.042 * thickness, 10), shellMat);
  t1.position.y = -0.021 * thickness; thumbBase.add(t1);
  const thumbTip = new THREE.Group();
  thumbTip.position.y = -0.042 * thickness;
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0066 * thickness, 0.0080 * thickness, 0.032 * thickness, 10), shellMat);
  t2.position.y = -0.016 * thickness; thumbTip.add(t2);
  thumbBase.add(thumbTip);
  hand.add(thumbBase);
  fingers.push({ base: thumbBase, mid: thumbTip, tip: null, isThumb: true, idx: 4 });

  return { hand, fingers, isPlayerLeft, thickness };
}

export function setHandCurlV12(handObj, curl01, spread = 0) {
  const sgn = handObj.isPlayerLeft ? 1 : -1;
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.set(-curl01 * 0.72, sgn * 0.45, sgn * (0.42 + curl01 * 0.30));
      if (f.mid) f.mid.rotation.set(-curl01 * 0.65, 0, 0);
      return;
    }
    const c = Math.max(0.06, Math.min(1.22, curl01));
    f.base.rotation.set(-c * 1.05, 0, (idx - 1.5) * spread);
    if (f.mid) f.mid.rotation.set(-c * 1.08, 0, 0);
    if (f.tip) f.tip.rotation.set(-c * 0.72, 0, 0);
  });
}

// Sculpted Organic Ergonomic 2-Bone IK Arm (LatheGeometry anatomical bicep & forearm shells!)
export function createOrganicArmV12(parentGroup, shoulderLocalPos, mats, armorMat, glowMat, L1 = 0.52, L2 = 0.49, thickness = 1.0, isPlayerLeft = false, feminine = false) {
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  const ballS = new THREE.Mesh(new THREE.SphereGeometry(0.066 * thickness, 18, 14), mats.pbJoint);
  shoulderPivot.add(ballS);

  // Smooth sculpted teardrop deltoid cap
  const deltoid = new THREE.Mesh(
    new THREE.SphereGeometry(0.082 * thickness, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.60),
    armorMat
  );
  deltoid.scale.set(feminine ? 0.90 : 1.04, 1.22, 0.96);
  deltoid.position.set(isPlayerLeft ? 0.012 : -0.012, 0.014, 0);
  deltoid.rotation.z = isPlayerLeft ? -0.30 : 0.30;
  shoulderPivot.add(deltoid);

  // Sculpted organic Lathe upper arm (deltoid taper -> bicep fullness -> sleek elbow)
  const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * thickness, 0.028 * thickness, L1 * 0.94, 14), mats.pbJoint);
  humerus.position.y = -L1 * 0.5; shoulderPivot.add(humerus);
  const bicepGeo = makeOrganicLathe([
    [0.044 * thickness, -L1 * 0.14],
    [0.060 * thickness, -L1 * 0.36],
    [0.056 * thickness, -L1 * 0.62],
    [0.042 * thickness, -L1 * 0.84],
    [0.032 * thickness, -L1 * 0.88]
  ], 22);
  const bicepShell = new THREE.Mesh(bicepGeo, armorMat);
  bicepShell.scale.set(0.92, 1.0, 1.08);
  shoulderPivot.add(bicepShell);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -L1, 0);
  shoulderPivot.add(elbowPivot);

  const elbowCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * thickness, 0.038 * thickness, 0.074 * thickness, 16), mats.pbJoint);
  elbowCyl.rotation.z = Math.PI / 2; elbowPivot.add(elbowCyl);
  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.040 * thickness, 0.004 * thickness, 8, 18), glowMat);
  elbowRing.rotation.y = Math.PI / 2; elbowPivot.add(elbowRing);

  // Sculpted organic Lathe forearm (brachioradialis curve -> slender wrist!)
  const foreCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * thickness, 0.020 * thickness, L2 * 0.95, 14), mats.pbJoint);
  foreCore.position.y = -L2 * 0.5; elbowPivot.add(foreCore);
  const foreGeo = makeOrganicLathe([
    [0.042 * thickness, -L2 * 0.08],
    [0.052 * thickness, -L2 * 0.28],
    [0.042 * thickness, -L2 * 0.58],
    [0.029 * thickness, -L2 * 0.84],
    [0.024 * thickness, -L2 * 0.88]
  ], 22);
  const foreShell = new THREE.Mesh(foreGeo, armorMat);
  foreShell.scale.set(0.92, 1.0, 1.06);
  elbowPivot.add(foreShell);
  const wristStrip = new THREE.Mesh(new THREE.TorusGeometry(0.030 * thickness, 0.004 * thickness, 8, 18), glowMat);
  wristStrip.rotation.x = Math.PI / 2; wristStrip.position.y = -L2 * 0.86; elbowPivot.add(wristStrip);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, -L2, 0);
  elbowPivot.add(handPivot);
  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.024 * thickness, 12, 10), mats.pbJoint);
  handPivot.add(wristBall);

  const handObj = createOrganicHandV12(mats, armorMat, glowMat, thickness, isPlayerLeft);
  handPivot.add(handObj.hand);
  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, stickLen: 0, isPlayerLeft };
}

const _sPos = new THREE.Vector3(), _toT = new THREE.Vector3(), _pole = new THREE.Vector3();
const _bend = new THREE.Vector3(), _xAxis = new THREE.Vector3(), _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3(), _m = new THREE.Matrix4(), _qW = new THREE.Quaternion();
const _pInv = new THREE.Quaternion(), _ePos = new THREE.Vector3();

export function solveIKArmV12(arm, worldTarget, worldPoleDir) {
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

// HUMAN-ACCURATE PER-CHORD FRETBOARD HAND & FINGER IK SOLVER!
// Places wrist under guitar neck, aligns palm cleanly along the neck, wraps thumb behind maple neck,
// and drives each of the 4 fingers (Index, Middle, Ring, Pinky) directly onto its EXACT (fret, string) coordinate!
const _gWorldPos = new THREE.Vector3(), _gWorldQ = new THREE.Quaternion();
const _handLocalTgt = new THREE.Vector3(), _fingerTargetW = new THREE.Vector3(), _fBaseLocal = new THREE.Vector3();
const _eWorldQInv = new THREE.Quaternion(), _targetHandQ = new THREE.Quaternion(), _qRotHand = new THREE.Quaternion();

export function solveFretHandV12(arm, guitar, chord, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.fretAnchor.getWorldPosition(_gWorldPos);
  solveIKArmV12(arm, _gWorldPos, poleDir);

  // Align left hand palm cleanly under the neck so fingers wrap UP & OVER onto the FRONT (+Z) of the fretboard!
  // Guitar local: +X = toward headstock, +Y = Low E (top), +Z = out of fretboard toward camera.
  // Hand local: -Y = along fingers, +Z = palm face, -X = Index side.
  // With Euler(0.28, 0, Math.PI, 'YXZ'):
  //   - Hand -Y (fingers) points +Y (UP across the front of the fretboard!)
  //   - Hand -X (Index)   points +X (toward headstock / lower frets!)
  //   - Hand +Z (palm)    points +Z -> tilted back by -0.55 around X so fingertips curl INWARD (-Z) pressing down onto strings!
  guitar.group.getWorldQuaternion(_gWorldQ);
  _qRotHand.setFromEuler(new THREE.Euler(0.52, 0.0, Math.PI, 'YXZ'));
  _targetHandQ.copy(_gWorldQ).multiply(_qRotHand);
  arm.elbowPivot.getWorldQuaternion(_eWorldQInv).invert();
  arm.handPivot.quaternion.copy(_eWorldQInv).multiply(_targetHandQ);
  arm.handPivot.updateWorldMatrix(true, false);

  // Now solve EACH of the 4 fretting fingers + opposing thumb onto the exact chord fret & string!
  const handObj = arm.handObj;
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      // Opposing thumb wrapped cleanly behind the back (-Z) of the maple neck!
      f.base.rotation.set(0.75, 0.45, -0.35);
      if (f.mid) f.mid.rotation.set(0.45, 0, 0);
      return;
    }
    const cf = chord && chord.fingers ? chord.fingers[idx] : null;
    if (!cf) return;

    const fIdx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (cf.fret || 1) - 1));
    const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, cf.s || 0));
    const fx = guitar.fretPositions[fIdx] - 0.014;
    const sy = guitar.strings[sIdx].y;
    // Pressed = directly touching the front of the string; Unpressed = hovering slightly in front of fretboard
    const sz = cf.pressed ? 0.036 : 0.068;

    _fingerTargetW.set(fx, sy, sz).applyMatrix4(guitar.group.matrixWorld);
    _handLocalTgt.copy(_fingerTargetW);
    arm.handPivot.worldToLocal(_handLocalTgt);

    _fBaseLocal.copy(f.base.position);
    const dx = _handLocalTgt.x - _fBaseLocal.x;
    const dy = _handLocalTgt.y - _fBaseLocal.y; // fingers extend in -Y
    const dz = _handLocalTgt.z - _fBaseLocal.z; // curl toward fretboard (-Z in hand local!)

    // Lateral splay along the neck to align finger directly over its exact fret!
    const splayZ = THREE.MathUtils.clamp(Math.atan2(dx, Math.max(0.03, -dy)), -0.52, 0.52);

    // 2-bone planar finger curl in (-Y, -Z) plane (positive X rotation curls -Y toward -Z into the strings!)
    const reachY = Math.max(0.015, -dy);
    const reachIn = -dz; // positive = deeper toward fretboard!
    const distYZ = Math.hypot(reachY, reachIn);
    const maxF = (f.L1 + f.L2) * 0.99;
    const clampedD = Math.max(0.025, Math.min(maxF, distYZ));
    const baseAng = Math.atan2(reachIn, reachY);
    const cosKnee = THREE.MathUtils.clamp((f.L1 * f.L1 + clampedD * clampedD - f.L2 * f.L2) / (2 * f.L1 * clampedD), -1, 1);
    const alpha = Math.acos(cosKnee);
    const cosBend = THREE.MathUtils.clamp((f.L1 * f.L1 + f.L2 * f.L2 - clampedD * clampedD) / (2 * f.L1 * f.L2), -1, 1);
    const bend = Math.PI - Math.acos(cosBend);

    // Natural arched human guitarist finger posture: knuckle slightly arched out, mid & tip curving cleanly DOWN onto string!
    const rxBase = baseAng - alpha * 0.72;
    const rxMid  = Math.min(1.45, Math.max(0.28, bend * 0.92));
    const rxTip  = cf.pressed ? 0.65 : 0.18;

    f.base.rotation.set(THREE.MathUtils.clamp(rxBase, -0.55, 1.15), 0, splayZ);
    if (f.mid) f.mid.rotation.set(rxMid, 0, 0);
    if (f.tip) f.tip.rotation.set(rxTip, 0, 0);
  });
}

// Attach a real visible glowing guitar pick pinched between thumb & index finger on right hand!
export function attachGuitarPickV12(arm, pickHex = 0x00e5ff) {
  const pickShape = new THREE.Shape();
  pickShape.moveTo(0, -0.022);
  pickShape.quadraticCurveTo(0.018, 0.004, 0.012, 0.016);
  pickShape.quadraticCurveTo(0, 0.022, -0.012, 0.016);
  pickShape.quadraticCurveTo(-0.018, 0.004, 0, -0.022);
  const pick = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pickShape, { depth: 0.003, bevelEnabled: false }),
    makeGlowMatV12(pickHex, 1.4)
  );
  pick.position.set(0.032, -0.105, 0.035);
  pick.rotation.set(0.3, 0.5, -0.4);
  arm.handPivot.add(pick);
  return pick;
}

// Orient strumming right hand naturally over the guitar bridge/pickups!
export function solveStrumHandV12(arm, guitar, strumOffsetY, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.strumAnchor.getWorldPosition(_gWorldPos);
  _gWorldPos.y += strumOffsetY;
  solveIKArmV12(arm, _gWorldPos, poleDir);
  guitar.group.getWorldQuaternion(_gWorldQ);
  _qRotHand.setFromEuler(new THREE.Euler(0.35, -0.30, -0.25, 'YXZ'));
  _targetHandQ.copy(_gWorldQ).multiply(_qRotHand);
  arm.elbowPivot.getWorldQuaternion(_eWorldQInv).invert();
  arm.handPivot.quaternion.copy(_eWorldQInv).multiply(_targetHandQ);
  setHandCurlV12(arm.handObj, 0.88, 0.03);
}

export function attachDrumstickGripV12(arm, colorHex = 0xffaa22) {
  const stickLen = 0.44;
  arm.stickLen = stickLen;
  setHandCurlV12(arm.handObj, 0.98, 0.02);
  const sg = new THREE.Group(); sg.position.set(0, -0.072, 0.032);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.010, stickLen, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xf4d49c, emissive: colorHex, emissiveIntensity: 0.22, roughness: 0.26, clearcoat: 0.8 })
  );
  shaft.rotation.x = Math.PI * 0.5; shaft.position.z = stickLen * 0.44; sg.add(shaft);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), makeGlowMatV12(0xfff5d6, 0.9));
  tip.position.z = stickLen * 0.92; sg.add(tip);
  arm.handPivot.add(sg);
  return sg;
}

const _wristTgt = new THREE.Vector3(), _dirFromShoulder = new THREE.Vector3();
export function solveStickTipIKV12(arm, hitWorldPos, worldPoleDir, liftOffset = 0) {
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _dirFromShoulder.subVectors(hitWorldPos, _sPos);
  _dirFromShoulder.y = Math.min(_dirFromShoulder.y, -0.05);
  _dirFromShoulder.normalize();
  _wristTgt.copy(hitWorldPos).addScaledVector(_dirFromShoulder, -(arm.stickLen || 0.42) * 0.86);
  _wristTgt.y += 0.08 + liftOffset * 0.55;
  solveIKArmV12(arm, _wristTgt, worldPoleDir);
  arm.handPivot.lookAt(hitWorldPos.x, hitWorldPos.y + liftOffset, hitWorldPos.z);
}

// =========================================================================
// ORIGINAL PHOTONBOUNCE ORGANIC ERGONOMIC HUMANOID ROBOT (v12.0!)
// - Singers (isSinger=true): Articulated luminous sculpted vocal mouth (upper lip + lower lip + inner harmonic aperture)
// - Non-Singers (guitarists & drummer, isSinger=false): ZERO articulated mouth — crisp symbolic HOLOGRAPHIC SMILE only!
// - Feminine (DUET-05, DIVA-1..3): Curvier, more beautiful hourglass LatheGeometry sculpture!
// =========================================================================
export function createPhotonHumanoidV12(scene, mats, {
  name, style = 'frontman', pos = [0, 0, 0], rotY = 0, accentHex = 0x00e5ff,
  scale = 1.0, isSinger = false, feminine = false, seated = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  root.userData.robotName = name;
  scene.add(root);

  root.add(createAODiscV12(0.58, 0.72));

  // Original PhotonBounce materials: Feminine singers get luminous Rose-Pearl / Champagne Silk; Male/Band get Iridescent Alabaster-Titanium
  const outfitArmorMat = (feminine ? (style === 'duet_proto' ? mats.pbChampSilk : mats.pbRosePearl) : mats.pbShell).clone();
  const outfitPlateMat = mats.pbJoint.clone();
  const outfitGlowMat  = makeGlowMatV12(accentHex, 2.2);

  const isTitan   = (style === 'titan_bass');
  const shoulderW = feminine ? 0.255 : (isTitan ? 0.39 : 0.345);
  const legSpread = feminine ? 0.105 : (isTitan ? 0.155 : 0.132);
  const hipY      = 0.98;

  // Sculpted Organic Anatomical Legs (LatheGeometry quadriceps + sculpted calf curve + graceful heels for feminine!)
  function makeLeg(xSign) {
    const hip = new THREE.Group(); hip.position.set(xSign * legSpread, hipY, 0); root.add(hip);
    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.064 : 0.072, 18, 14), mats.pbJoint);
    hip.add(hipBall);

    const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.038 : 0.050, feminine ? 0.030 : 0.040, 0.44, 16), mats.pbJoint);
    thighCore.position.y = -0.225; hip.add(thighCore);

    // Organic sculpted continuous pearl thigh shell (fuller graceful hourglass curve on feminine!)
    const thighGeo = makeOrganicLathe(feminine ? [
      [0.084, -0.02], [0.098, -0.11], [0.090, -0.23], [0.068, -0.34], [0.052, -0.42]
    ] : [
      [0.084, -0.02], [0.094, -0.12], [0.088, -0.25], [0.070, -0.36], [0.056, -0.42]
    ], 28);
    const thighShell = new THREE.Mesh(thighGeo, outfitArmorMat);
    thighShell.scale.set(feminine ? 0.98 : 0.94, 1.0, feminine ? 1.12 : 1.08);
    hip.add(thighShell);

    const knee = new THREE.Group(); knee.position.y = -0.45; hip.add(knee);
    const kneeCyl = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.038 : 0.050, feminine ? 0.038 : 0.050, 0.072, 16), mats.pbJoint);
    kneeCyl.rotation.z = Math.PI / 2; knee.add(kneeCyl);
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.044 : 0.054, 16, 12), outfitArmorMat);
    kneeCap.scale.set(0.86, 1.18, 0.65); kneeCap.position.set(0, 0.008, 0.036); knee.add(kneeCap);

    const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.026 : 0.038, feminine ? 0.020 : 0.030, 0.44, 14), mats.pbJoint);
    shinCore.position.y = -0.225; knee.add(shinCore);

    // Organic sculpted continuous calf (graceful gastrocnemius curve tapering to slender ankle!)
    const calfGeo = makeOrganicLathe(feminine ? [
      [0.048, -0.02], [0.066, -0.14], [0.058, -0.26], [0.038, -0.36], [0.030, -0.42]
    ] : [
      [0.056, -0.02], [0.074, -0.15], [0.066, -0.27], [0.046, -0.37], [0.038, -0.42]
    ], 28);
    const calfShell = new THREE.Mesh(calfGeo, outfitArmorMat);
    calfShell.scale.set(0.92, 1.0, 1.14);
    knee.add(calfShell);

    const shinSeam = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.24, 0.010), outfitGlowMat);
    shinSeam.position.set(0, -0.21, feminine ? 0.056 : 0.068); knee.add(shinSeam);

    const ankle = new THREE.Group(); ankle.position.y = -0.45; knee.add(ankle);
    const ankleBall = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.030 : 0.035, 12, 10), mats.pbJoint);
    ankle.add(ankleBall);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.072 : 0.096, 0.046, 0.14), outfitArmorMat);
    foot.position.set(0, -0.034, 0.02); ankle.add(foot);
    const toeBox = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.068 : 0.092, 0.036, 0.10), mats.pbJoint);
    toeBox.position.set(0, -0.040, 0.12); ankle.add(toeBox);
    const soleGlow = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.064 : 0.088, 0.008, 0.21), outfitGlowMat);
    soleGlow.position.set(0, -0.060, 0.06); ankle.add(soleGlow);

    if (seated) {
      // True seated drummer leg pose: thighs forward, knees bent down, feet over pedals!
      hip.rotation.x = -1.28;
      knee.rotation.x = 1.32;
    }
    return { hip, knee, ankle };
  }
  const leftLeg  = makeLeg(1);
  const rightLeg = makeLeg(-1);

  // =========================================================================
  // SCULPTED ORGANIC HUMANOID TORSO (Original PhotonBounce Hourglass / Athletic Lathe!)
  // =========================================================================
  const torso = new THREE.Group();
  torso.position.set(0, hipY + 0.06, 0);
  root.add(torso);

  if (feminine) {
    // CURVIER, MORE BEAUTIFUL HOURGLASS FEMININE SCULPTURE!
    // Fuller curved hips -> cinched slender ergonomic waist -> graceful flared ribcage!
    const femPelvisGeo = makeOrganicLathe([
      [0.125, -0.08], [0.168, 0.00], [0.172, 0.07], [0.140, 0.13], [0.095, 0.18]
    ], 32);
    const pelvis = new THREE.Mesh(femPelvisGeo, outfitArmorMat);
    pelvis.scale.set(1.16, 1.0, 0.78);
    torso.add(pelvis);

    // Slender articulated hourglass waist core
    const waistGeo = makeOrganicLathe([
      [0.098, 0.15], [0.084, 0.23], [0.096, 0.31]
    ], 24);
    const waistCore = new THREE.Mesh(waistGeo, mats.pbJoint);
    waistCore.scale.set(1.12, 1.0, 0.74);
    torso.add(waistCore);

    // Glowing cinched waist belt contour
    const waistRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.006, 10, 32), outfitGlowMat);
    waistRibbon.rotation.x = Math.PI / 2;
    waistRibbon.scale.set(1.14, 0.76, 1.0);
    waistRibbon.position.y = 0.225;
    torso.add(waistRibbon);

    // Sculpted graceful upper torso carapace (smooth organic feminine contour)
    const femChestGeo = makeOrganicLathe([
      [0.092, 0.28], [0.142, 0.37], [0.172, 0.46], [0.156, 0.57], [0.098, 0.64]
    ], 36);
    const chestMain = new THREE.Mesh(femChestGeo, outfitArmorMat);
    chestMain.scale.set(1.10, 1.0, 0.80);
    torso.add(chestMain);

    // Softly blended teardrop feminine bust contour (sculptural couture — seamlessly merged into carapace!)
    [-0.062, 0.062].forEach((bx) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 18), outfitArmorMat);
      lobe.scale.set(1.06, 1.02, 0.72);
      lobe.position.set(bx, 0.455, 0.072);
      torso.add(lobe);
    });
    // Graceful luminous collarbone & sternum V-contour (original PhotonBounce signature!)
    [-1, 1].forEach((s) => {
      const clav = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.007, 0.012), outfitGlowMat);
      clav.position.set(s * 0.068, 0.575, 0.118);
      clav.rotation.z = -s * 0.22;
      torso.add(clav);
    });
  } else {
    // ATHLETIC ORGANIC ERGONOMIC MALE/BAND SCULPTURE (Clean seamless carved carapace — zero round bumps!)
    const pelvisGeo = makeOrganicLathe([
      [0.130, -0.07], [0.162, 0.01], [0.160, 0.08], [0.138, 0.13]
    ], 28);
    const pelvis = new THREE.Mesh(pelvisGeo, outfitArmorMat);
    pelvis.scale.set(1.16, 1.0, 0.72);
    torso.add(pelvis);

    const waistGeo = makeOrganicLathe([
      [0.132, 0.11], [0.120, 0.21], [0.144, 0.30]
    ], 24);
    const waistCore = new THREE.Mesh(waistGeo, mats.pbJoint);
    waistCore.scale.set(1.14, 1.0, 0.72);
    torso.add(waistCore);

    // Sculpted ergonomic athletic ribcage & broad chest carapace
    const chestGeo = makeOrganicLathe([
      [0.144, 0.28], [shoulderW * 0.64, 0.40], [shoulderW * 0.80, 0.53], [shoulderW * 0.72, 0.61], [0.112, 0.65]
    ], 36);
    const chestMain = new THREE.Mesh(chestGeo, outfitArmorMat);
    chestMain.scale.set(1.14, 1.0, 0.70);
    torso.add(chestMain);

    // Sleek recessed athletic sternum contour line
    const sternumLine = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.24, 0.014), mats.pbJoint);
    sternumLine.position.set(0, 0.44, 0.184);
    torso.add(sternumLine);
  }

  // Original PhotonBounce Twin-Chevron Luminous Chest Crest (NOT Tesla T!)
  const chestCore = new THREE.Group();
  chestCore.position.set(0, 0.505, feminine ? 0.145 : 0.184);
  [-1, 1].forEach((s) => {
    const chev = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.008, 0.010), outfitGlowMat);
    chev.position.set(s * 0.018, 0, 0);
    chev.rotation.z = -s * 0.42;
    chestCore.add(chev);
  });
  torso.add(chestCore);

  // Sculpted ergonomic collar & luminous halo ring
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, shoulderW * 0.64, 0.09, 24), mats.pbJoint);
  collar.scale.set(1.10, 1.0, 0.70); collar.position.y = 0.65; torso.add(collar);
  const collarLED = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.006, 8, 28), outfitGlowMat);
  collarLED.rotation.x = Math.PI / 2; collarLED.position.y = 0.685; torso.add(collarLED);

  // =========================================================================
  // SCULPTED ORIGINAL PHOTONBOUNCE HEAD + FACEPLATE
  // - Singers: Articulated vowel-shaped luminous vocal mouth!
  // - Non-Singers (guitarists & drummer): NO articulated mouth -> Symbolic Holographic Smile ONLY!
  // =========================================================================
  const head = new THREE.Group();
  head.position.set(0, 0.71, 0);
  torso.add(head);

  // Graceful elongated ergonomic neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.036 : 0.044, feminine ? 0.048 : 0.058, feminine ? 0.16 : 0.14, 18), mats.pbJoint);
  neck.position.y = 0.05; head.add(neck);
  [-0.028, 0.028].forEach((nx) => {
    const nt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 8), mats.brightChrome);
    nt.position.set(nx, 0.045, 0.026); head.add(nt);
  });

  // Sculpted organic ovoid cranium (narrower delicate jawline for feminine!)
  const headGeo = makeOrganicLathe(feminine ? [
    [0.036, 0.08], [0.082, 0.12], [0.112, 0.18], [0.124, 0.25], [0.114, 0.31], [0.072, 0.35], [0.005, 0.365]
  ] : [
    [0.048, 0.08], [0.098, 0.12], [0.124, 0.18], [0.134, 0.25], [0.124, 0.31], [0.082, 0.355], [0.005, 0.370]
  ], 32);
  const cranium = new THREE.Mesh(headGeo, outfitArmorMat);
  cranium.scale.set(0.86, 1.0, 1.04);
  head.add(cranium);

  // Original PhotonBounce Sculpted Crown Crest & Audio Ear-Pods (distinctive original silhouette!)
  const crownArc = new THREE.Mesh(
    new THREE.TorusGeometry(feminine ? 0.126 : 0.136, 0.007, 10, 28, Math.PI * 0.78),
    outfitGlowMat
  );
  crownArc.rotation.y = Math.PI / 2;
  crownArc.rotation.z = Math.PI * 0.11;
  crownArc.position.set(0, 0.23, -0.008);
  head.add(crownArc);

  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.020, 16), mats.pbJoint);
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * (feminine ? 0.106 : 0.116), 0.22, 0.0);
    head.add(earPod);
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 18), outfitGlowMat);
    earRing.rotation.y = Math.PI / 2;
    earRing.position.set(side * (feminine ? 0.117 : 0.127), 0.22, 0.0);
    head.add(earRing);
  });

  // Feminine singers get a delicate sculpted luminous halo tiara crown!
  if (feminine) {
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.006, 10, 32, Math.PI * 0.72), mats.goldTrim);
    tiara.rotation.x = Math.PI * 0.42;
    tiara.rotation.z = Math.PI * 0.14;
    tiara.position.set(0, 0.325, 0.015);
    head.add(tiara);
  }

  // Smooth Curved Smoked-Obsidian Glass Faceplate (proud of cranium — ZERO Z-fighting or white clipping!)
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(feminine ? 0.129 : 0.139, 32, 24, -Math.PI * 0.45, Math.PI * 0.90, Math.PI * 0.16, Math.PI * 0.70),
    mats.pbVisor
  );
  visor.scale.set(0.89, 1.06, 1.06);
  visor.position.set(0, 0.222, 0.022);
  visor.rotation.y = Math.PI * 0.5;
  head.add(visor);

  // Expressive sculpted luminous eyes (cleanly floating just in front of smoked obsidian glass!)
  const faceZ = feminine ? 0.152 : 0.163;
  [-1, 1].forEach((side) => {
    const eyeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.018, 0.252, faceZ - 0.004),
      new THREE.Vector3(side * 0.040, feminine ? 0.264 : 0.259, faceZ + 0.006),
      new THREE.Vector3(side * 0.062, feminine ? 0.256 : 0.251, faceZ - 0.010)
    );
    const eyeArc = new THREE.Mesh(
      new THREE.TubeGeometry(eyeCurve, 14, feminine ? 0.0048 : 0.0042, 8, false),
      outfitGlowMat
    );
    head.add(eyeArc);
  });

  // =========================================================================
  // MOUTH SYSTEM:
  // - IF isSinger === true  -> ARTICULATED VOCAL MOUTH (upper lip, lower lip, harmonic vocal core — reacts ONLY to vocals!)
  // - IF isSinger === false -> NO ARTICULATED MOUTH! Symbolic HOLOGRAPHIC SMILE ONLY!
  // =========================================================================
  let vocalMouth = null;
  let holoSmile = null;
  const mouthBars = []; // kept empty for non-singers

  if (isSinger) {
    const mGroup = new THREE.Group();
    mGroup.position.set(0, 0.162, faceZ + 0.002);
    head.add(mGroup);

    // Sculpted upper lip curve (graceful Cupid's bow arc)
    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.044,  0.000, -0.010),
      new THREE.Vector3(-0.018,  0.007,  0.002),
      new THREE.Vector3( 0.000,  0.004,  0.004),
      new THREE.Vector3( 0.018,  0.007,  0.002),
      new THREE.Vector3( 0.044,  0.000, -0.010)
    ]);
    const lipMat = makeGlowMatV12(accentHex, 2.2);
    const upperLip = new THREE.Mesh(new THREE.TubeGeometry(upperCurve, 20, feminine ? 0.0048 : 0.0042, 8, false), lipMat);
    mGroup.add(upperLip);

    // Articulated lower lip curve (drops & rounds dynamically with vocal energy & vowel formant!)
    const lowerPivot = new THREE.Group();
    mGroup.add(lowerPivot);
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.042,  0.000, -0.010),
      new THREE.Vector3(-0.018, -0.006,  0.002),
      new THREE.Vector3( 0.000, -0.008,  0.004),
      new THREE.Vector3( 0.018, -0.006,  0.002),
      new THREE.Vector3( 0.042,  0.000, -0.010)
    ]);
    const lowerLip = new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 20, feminine ? 0.0052 : 0.0044, 8, false), lipMat);
    lowerPivot.add(lowerLip);

    // Inner luminous vocal cavity / harmonic wave glow (ONLY visible when mouth opens on vocals!)
    const cavityMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const cavity = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), cavityMat);
    cavity.scale.set(1.25, 0.05, 0.35);
    cavity.position.set(0, -0.002, -0.003);
    mGroup.add(cavity);

    vocalMouth = { group: mGroup, upperLip, lowerPivot, lowerLip, cavity, cavityMat, lipMat, currentOpen: 0, currentWidth: 1.0 };
  } else {
    // NON-SINGERS (LEAD-01, BASS-02, RISHAD-03): ZERO articulated mouth — SYMBOLIC HOLOGRAPHIC SMILE ONLY!
    const smileGroup = new THREE.Group();
    smileGroup.position.set(0, 0.168, faceZ + 0.004);
    head.add(smileGroup);

    const smileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.046,  0.012, -0.012),
      new THREE.Vector3( 0.000, -0.014,  0.005),
      new THREE.Vector3( 0.046,  0.012, -0.012)
    );
    const smileMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.95 });
    const smileCore = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 22, 0.0044, 8, false), smileMat);
    smileGroup.add(smileCore);

    // Soft translucent holographic bloom halo behind the symbolic smile!
    const haloMat = new THREE.MeshBasicMaterial({
      color: accentHex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const smileHalo = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 22, 0.0115, 8, false), haloMat);
    smileGroup.add(smileHalo);

    // Subtle holographic corner dimple sparkles
    [-0.049, 0.049].forEach((cx) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), smileMat);
      dot.position.set(cx, 0.014, -0.012);
      smileGroup.add(dot);
    });

    holoSmile = { group: smileGroup, smileMat, haloMat };
  }

  // Arms: facing +Z, robot's LEFT arm is at +shoulderW, robot's RIGHT arm is at -shoulderW!
  const thick = feminine ? 0.80 : (isTitan ? 1.06 : 0.94);
  const L1 = feminine ? 0.45 : 0.51, L2 = feminine ? 0.43 : 0.49;
  const playerLeftArm  = createOrganicArmV12(torso, new THREE.Vector3( shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, true, feminine);
  const playerRightArm = createOrganicArmV12(torso, new THREE.Vector3(-shoulderW, 0.57, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, false, feminine);

  return {
    name, style, root, torso, head, vocalMouth, holoSmile, mouthBars, chestCore, visor,
    outfitArmorMat, outfitPlateMat, outfitGlowMat,
    leftLeg, rightLeg,
    playerLeftArm, playerRightArm,
    leftArm: playerLeftArm, rightArm: playerRightArm,
    baseY: pos[1], torsoBaseY: hipY + 0.06, isSinger, feminine
  };
}

// Drive Singer's Articulated Vocal Mouth strictly from vocals-only envelope + vowel formant!
// When vocalLevel <= 0.01 (instrumental/silence), smoothly returns to closed relaxed smile!
export function updateSingerVocalMouthV12(robot, vocalLevel, vowelF2 = 0.5, t = 0) {
  const vm = robot.vocalMouth;
  if (!vm) return; // Non-singers have NO vocalMouth!
  const targetOpen = vocalLevel > 0.02 ? Math.min(1.0, vocalLevel * (0.85 + Math.sin(t * 22) * 0.15)) : 0.0;
  // Vowel shape: high F2 ("eee"/"ih") = wider mouth; low F2 ("ooo"/"oh") = narrower rounded mouth
  const targetWidth = targetOpen > 0.04 ? (0.76 + vowelF2 * 0.42) : 1.0;

  vm.currentOpen  = THREE.MathUtils.lerp(vm.currentOpen,  targetOpen,  targetOpen > vm.currentOpen ? 0.46 : 0.28);
  vm.currentWidth = THREE.MathUtils.lerp(vm.currentWidth, targetWidth, 0.30);

  const o = vm.currentOpen;
  vm.group.scale.x = vm.currentWidth;
  vm.upperLip.position.y = o * 0.008;
  vm.lowerPivot.position.y = -o * 0.028;
  vm.lowerPivot.scale.y = 1.0 + o * 1.15;
  vm.cavity.position.y = -o * 0.011;
  vm.cavity.scale.set(0.95 + (vm.currentWidth - 0.8) * 0.5, Math.max(0.02, o * 0.88), 0.35);
  vm.cavityMat.opacity = o > 0.04 ? Math.min(0.85, o * 0.92) : 0.0;
  vm.lipMat.emissiveIntensity = 1.6 + o * 2.4;
}

// TRUE RIGHT-HANDED ELECTRIC / BASS GUITAR + REAL SHOULDER STRAP!
export function createOrganicGuitarV12(parentTorso, mats, { isBass = false, bodyHex = 0x0b3a66, trimHex = 0x00e5ff }) {
  const g = new THREE.Group();
  g.position.set(-0.04, 0.25, 0.28);
  g.rotation.set(0.06, -0.08, 0.28);
  parentTorso.add(g);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyHex, metalness: 0.84, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.9 });
  const trimMat = makeGlowMatV12(trimHex, 1.9);

  // Sculpted Double-Cutaway Body on PLAYER'S RIGHT (-X)
  const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.052, 24), bodyMat);
  lowerBout.rotation.x = Math.PI / 2; lowerBout.scale.set(1.15, 1.0, 0.96);
  lowerBout.position.set(-0.26, -0.02, 0); g.add(lowerBout);

  const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.052, 20), bodyMat);
  upperBout.rotation.x = Math.PI / 2; upperBout.position.set(-0.06, 0.03, 0); g.add(upperBout);

  const pickGuard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.19, 0.010), mats.brightChrome);
  pickGuard.position.set(-0.18, -0.01, 0.030); g.add(pickGuard);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.10, 0.016), mats.brightChrome);
  bridge.position.set(-0.30, 0, 0.034); g.add(bridge);
  [-0.22, -0.11].forEach((px) => {
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.095, 0.018), mats.pbJoint);
    pu.position.set(px, 0, 0.035); g.add(pu);
  });
  [-0.28, -0.22, -0.16].forEach((kx, ki) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 12), mats.brightChrome);
    knob.rotation.x = Math.PI / 2; knob.position.set(kx, -0.115 - ki * 0.01, 0.035); g.add(knob);
  });

  // Real Guitar Strap hugging neatly from upper horn (+X) over player's LEFT shoulder down back to lower bout (-X)!
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 0.04, 0.11, -0.01),
    new THREE.Vector3( 0.25, 0.28, -0.08),
    new THREE.Vector3( 0.34, 0.30, -0.26),
    new THREE.Vector3( 0.02, 0.18, -0.40),
    new THREE.Vector3(-0.38,-0.02, -0.04)
  ]);
  const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 24, 0.013, 8, false), mats.pbLeather);
  strap.scale.set(1.0, 1.0, 0.38);
  g.add(strap);

  // Neck + Rosewood Fretboard + 12 Metallic Frets extending to PLAYER'S LEFT (+X)!
  const neckLen = isBass ? 0.94 : 0.78;
  const neckBack = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.064, 0.026), mats.mapleNeck);
  neckBack.position.set(neckLen * 0.5 - 0.02, 0, -0.004); g.add(neckBack);
  const fretboard = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.068, 0.012), mats.rosewood);
  fretboard.position.set(neckLen * 0.5 - 0.02, 0, 0.015); g.add(fretboard);

  const fretGlow = new THREE.Mesh(new THREE.BoxGeometry(neckLen * 0.96, 0.007, 0.007), trimMat);
  fretGlow.position.set(neckLen * 0.5 - 0.02, 0.038, 0.020); g.add(fretGlow);

  // 12 Real Metallic Fret Wires along +X (Fret 1 closest to nut at +neckLen, Fret 12 closest to body!)
  const fretPositions = [];
  for (let f = 1; f <= 12; f++) {
    const fx = neckLen - 0.04 - (f / 13) * (neckLen * 0.88);
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.068, 0.006), mats.brightChrome);
    wire.position.set(fx, 0, 0.023); g.add(wire);
    fretPositions.push(fx);
  }
  // Pearloid fretboard position inlays (frets 3, 5, 7, 9)
  [2, 4, 6, 8].forEach((fi) => {
    const inlay = new THREE.Mesh(new THREE.CircleGeometry(0.006, 12), mats.brightChrome);
    inlay.position.set(fretPositions[fi] + 0.016, 0, 0.023);
    g.add(inlay);
  });

  // Headstock + Tuning Pegs at +X (PLAYER'S LEFT!)
  const headStock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.095, 0.028), bodyMat);
  headStock.position.set(neckLen + 0.06, 0.016, 0); g.add(headStock);
  const numStrings = isBass ? 4 : 6;
  for (let t = 0; t < numStrings; t++) {
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 8), mats.brightChrome);
    peg.position.set(neckLen + 0.01 + t * (0.14 / numStrings), 0.068, 0); g.add(peg);
  }

  // 6 (or 4) Strings: index 0 = Low E (+Y top of neck), index 5 = High E (-Y bottom of neck)!
  const strings = [];
  const strLen = neckLen + 0.30;
  for (let i = 0; i < numStrings; i++) {
    const sMat = makeGlowMatV12(0xd8f8ff, 0.85);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(isBass ? 0.0036 : 0.0022, isBass ? 0.0036 : 0.0022, strLen, 8), sMat);
    st.rotation.z = Math.PI / 2;
    const sy = (0.5 - (i / (numStrings - 1))) * 0.048; // 0=LowE at +0.024, 5=HighE at -0.024!
    st.position.set(strLen * 0.5 - 0.30, sy, 0.032);
    g.add(st); strings.push({ mesh: st, mat: sMat, y: sy });
  }

  // Glowing Finger-Press Contact Dots on Fretboard under each exact pressed finger!
  const chordDots = [];
  for (let d = 0; d < 4; d++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), makeGlowMatV12(trimHex, 2.8));
    dot.position.set(0.35, 0, 0.030); dot.visible = false;
    g.add(dot); chordDots.push(dot);
  }

  // fretAnchor sits cleanly under & slightly forward of the neck so fingers curl OVER the front (+Z) fretboard onto strings!
  const fretAnchor = new THREE.Object3D(); fretAnchor.position.set(neckLen * 0.65, -0.115, 0.055); g.add(fretAnchor);
  const strumAnchor = new THREE.Object3D(); strumAnchor.position.set(-0.18, 0.055, 0.125); g.add(strumAnchor);

  return { group: g, strings, fretGlow, fretAnchor, strumAnchor, neckLen, fretPositions, chordDots };
}

export function applyChordToGuitarV12(guitar, chord, energy = 0.6) {
  const baseIdx = Math.max(0, Math.min(8, (chord.baseFret || 1) - 1));
  const fxBase = guitar.fretPositions[Math.min(guitar.fretPositions.length - 1, baseIdx + 1)] || (guitar.neckLen * 0.65);
  guitar.fretAnchor.position.x = THREE.MathUtils.lerp(guitar.fretAnchor.position.x, fxBase, 0.28);
  guitar.chordDots.forEach((dot, idx) => {
    const cf = chord.fingers[idx];
    if (cf && cf.pressed) {
      const fIdx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (cf.fret || 1) - 1));
      const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, cf.s));
      dot.position.set(guitar.fretPositions[fIdx] - 0.014, guitar.strings[sIdx].y, 0.031);
      dot.visible = true;
      dot.scale.setScalar(0.85 + energy * 0.40);
    } else {
      dot.visible = false;
    }
  });
}

// ULTRA-THIN 45-PIECE RISHAD SHAFI GUINNESS CAGE WITH CYMBAL WOBBLE PHYSICS!
export function createRishadKitV12(scene, mats, basePos = new THREE.Vector3(0, 0.45, -1.85)) {
  const kit = new THREE.Group();
  kit.position.copy(basePos);
  scene.add(kit);

  const riser = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.45, 40), mats.darkAlloy);
  riser.position.set(0, -0.225, -0.2); kit.add(riser);
  const riserAO = createAODiscV12(3.15, 0.78);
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
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ks.r, 0.032, 10, 32), makeGlowMatV12(0xffc044, 1.3));
    ring.position.set(ks.x, ks.r + 0.02, ks.z + 0.285); kit.add(ring);
    const kAO = createAODiscV12(ks.r * 1.1, 0.65); kAO.position.set(ks.x, 0.01, ks.z); kit.add(kAO);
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
    const fAO = createAODiscV12(0.36, 0.60); fAO.position.set(fx, 0.01, fz); kit.add(fAO);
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

// 3D Animated Audience + 32-Band Stage Spectrum EQ + Volumetric Light Cones + Pyro Fountains!
export function createArenaAtmosphereV12(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const eqBars = [];
  for (let i = 0; i < 32; i++) {
    const x = (i - 15.5) * 0.34;
    const mat = makeGlowMatV12(i % 2 === 0 ? 0x00e5ff : 0xff3ec8, 1.8);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.14), mat);
    bar.position.set(x, 0.05, 4.15);
    bar.scale.y = 0.08;
    group.add(bar);
    eqBars.push(bar);
  }

  const beams = [];
  [-5.5, -2.2, 2.2, 5.5].forEach((bx, idx) => {
    const bMat = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x00e5ff : 0xff3ec8,
      transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 10.5, 18, 1, true), bMat);
    cone.position.set(bx, 5.4, -0.8);
    group.add(cone);
    beams.push({ mesh: cone, baseX: bx, phase: idx * 1.4 });
  });

  const crowd = [];
  const silMat = new THREE.MeshStandardMaterial({ color: 0x080c16, roughness: 0.9, metalness: 0.1 });
  const phoneMat = makeGlowMatV12(0xdff6ff, 2.6);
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
    beams.forEach((b) => {
      b.mesh.visible = !isStudio;
      b.mesh.rotation.z = Math.sin(t * 0.7 + b.phase) * 0.38;
      b.mesh.material.opacity = 0.055 + high * 0.09;
    });
    crowd.forEach((c) => {
      c.grp.visible = !isStudio;
      c.grp.position.y = c.baseY + Math.abs(Math.sin(t * 4.2 + c.phase)) * (0.06 + bass * 0.14);
    });
    pyroJets.forEach((j, idx) => {
      const burst = showPyro && bass > 0.68 ? Math.min(0.65, (bass - 0.62) * 2.2) : 0;
      j.material.opacity = THREE.MathUtils.lerp(j.material.opacity, burst, 0.35);
      j.scale.y = 0.6 + Math.sin(t * 18 + idx) * 0.25 + bass * 0.5;
    });
  }
  return { group, update };
}
