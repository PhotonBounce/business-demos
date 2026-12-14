// RB v9.0 Module — 8 Distinct Custom-Rigged Robots (No Two Alike)
// + Exact Hand/Stick-Tip Contact IK + 45-Piece Rishad Shafi Guinness/Museum Multi-Tier Drum Cage
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMat(hex, intensity = 2.0) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.18, metalness: 0.25
  });
}

export function createPaletteMaterialsV9() {
  return {
    darkAlloy:    new THREE.MeshStandardMaterial({ color: 0x161c28, metalness: 0.86, roughness: 0.30 }),
    brightChrome: new THREE.MeshStandardMaterial({ color: 0xdce7f5, metalness: 0.94, roughness: 0.12 }),
    brassMat:     new THREE.MeshStandardMaterial({ color: 0xd9a843, metalness: 0.88, roughness: 0.22 }),
    cymbalMat:    new THREE.MeshStandardMaterial({ color: 0xdfb24c, metalness: 0.92, roughness: 0.16 }),
    goldTrim:     new THREE.MeshStandardMaterial({ color: 0xf4c44e, metalness: 0.90, roughness: 0.18 }),
    woodNeck:     new THREE.MeshStandardMaterial({ color: 0x5c371e, roughness: 0.45, metalness: 0.08 }),
    drumCrimson:  new THREE.MeshStandardMaterial({ color: 0x991124, metalness: 0.72, roughness: 0.22 }),
    drumCobalt:   new THREE.MeshStandardMaterial({ color: 0x1c3d82, metalness: 0.72, roughness: 0.24 }),
    drumHead:     new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.55, metalness: 0.05 })
  };
}

// Articulated 5-Finger Mechanical Hand (grips drumsticks & guitar necks cleanly!)
export function createFiveFingerHandV9(mats, glowMat, thickness = 1.0, isLeft = false) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11 * thickness, 0.12 * thickness, 0.055 * thickness), mats.darkAlloy);
  palm.position.set(0, -0.05 * thickness, 0);
  hand.add(palm);

  const fingers = [];
  const xOffs = [-0.038, -0.013, 0.013, 0.038];
  const lens  = [0.070, 0.082, 0.076, 0.062];
  xOffs.forEach((xo, i) => {
    const base = new THREE.Group();
    base.position.set(xo * thickness, -0.105 * thickness, 0);
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.018 * thickness, lens[i] * 0.55 * thickness, 0.020 * thickness), mats.brightChrome);
    p1.position.y = -lens[i] * 0.27 * thickness;
    base.add(p1);
    const mid = new THREE.Group();
    mid.position.y = -lens[i] * 0.55 * thickness;
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.015 * thickness, lens[i] * 0.52 * thickness, 0.016 * thickness), glowMat);
    p2.position.y = -lens[i] * 0.26 * thickness;
    mid.add(p2);
    base.add(mid);
    hand.add(base);
    fingers.push({ base, mid, isThumb: false });
  });

  // Opposable Thumb
  const thumbBase = new THREE.Group();
  thumbBase.position.set((isLeft ? 0.055 : -0.055) * thickness, -0.045 * thickness, 0.025 * thickness);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.020 * thickness, 0.055 * thickness, 0.020 * thickness), mats.brightChrome);
  t1.position.y = -0.026 * thickness;
  thumbBase.add(t1);
  hand.add(thumbBase);
  fingers.push({ base: thumbBase, mid: null, isThumb: true });
  return { hand, fingers };
}

export function setHandCurlV9(handObj, curl01, spread = 0) {
  const c = Math.max(0, Math.min(1.15, curl01));
  handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.x = -c * 0.85;
      f.base.rotation.z = (idx % 2 === 0 ? 1 : -1) * (0.35 + c * 0.45);
    } else {
      f.base.rotation.x = -c * 1.18;
      f.base.rotation.z = (idx - 1.5) * spread;
      if (f.mid) f.mid.rotation.x = -c * 1.15;
    }
  });
}

// 2-Bone Analytic IK Arm with Optional Drumstick Grip + Tip-Offset Solver
export function createIKArmV9(parentGroup, shoulderLocalPos, mats, armorMat, glowMat, L1 = 0.56, L2 = 0.54, thickness = 1.0, isLeft = false) {
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  const jointS = new THREE.Mesh(new THREE.SphereGeometry(0.088 * thickness, 14, 12), mats.brightChrome);
  shoulderPivot.add(jointS);
  const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.058 * thickness, 0.050 * thickness, L1 * 0.9, 12), armorMat);
  upperTube.position.y = -L1 * 0.5;
  shoulderPivot.add(upperTube);
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * thickness, 0.018 * thickness, L1 * 0.72, 8), mats.brightChrome);
  piston.position.set(0, -L1 * 0.5, 0.052 * thickness);
  shoulderPivot.add(piston);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -L1, 0);
  shoulderPivot.add(elbowPivot);

  const jointE = new THREE.Mesh(new THREE.SphereGeometry(0.072 * thickness, 12, 10), mats.darkAlloy);
  elbowPivot.add(jointE);
  const foreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * thickness, 0.038 * thickness, L2 * 0.92, 12), armorMat);
  foreTube.position.y = -L2 * 0.5;
  elbowPivot.add(foreTube);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046 * thickness, 0.011 * thickness, 8, 16), glowMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = -L2 * 0.85;
  elbowPivot.add(cuff);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, -L2, 0);
  elbowPivot.add(handPivot);

  const handObj = createFiveFingerHandV9(mats, glowMat, thickness, isLeft);
  handPivot.add(handObj.hand);
  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, stickLen: 0 };
}

const _sPos = new THREE.Vector3();
const _toT = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _bend = new THREE.Vector3();
const _xAxis = new THREE.Vector3();
const _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _qW = new THREE.Quaternion();
const _pInv = new THREE.Quaternion();
const _ePos = new THREE.Vector3();

export function solveIKArmV9(arm, worldTarget, worldPoleDir) {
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

  // Align shoulder -Y along upper arm
  _yAxis.copy(_bend).normalize().negate();
  _zAxis.crossVectors(_yAxis, _pole).normalize();
  if (_zAxis.lengthSq() < 1e-5) _zAxis.set(0, 0, 1);
  _xAxis.crossVectors(_yAxis, _zAxis).normalize();
  _m.makeBasis(_xAxis, _yAxis, _zAxis);
  _qW.setFromRotationMatrix(_m);
  arm.parentGroup.getWorldQuaternion(_pInv).invert();
  arm.shoulderPivot.quaternion.copy(_pInv).multiply(_qW);
  arm.shoulderPivot.updateWorldMatrix(true, false);

  // Align elbow -Y toward worldTarget
  _yAxis.subVectors(worldTarget, _ePos).normalize().negate();
  _zAxis.crossVectors(_yAxis, _pole).normalize();
  if (_zAxis.lengthSq() < 1e-5) _zAxis.set(0, 0, 1);
  _xAxis.crossVectors(_yAxis, _zAxis).normalize();
  _m.makeBasis(_xAxis, _yAxis, _zAxis);
  _qW.setFromRotationMatrix(_m);
  arm.shoulderPivot.getWorldQuaternion(_pInv).invert();
  arm.elbowPivot.quaternion.copy(_pInv).multiply(_qW);
}

// Attach drumstick firmly gripped inside the 5-finger palm & solve wrist so STICK TIP hits drumhead!
export function attachDrumstickGripV9(arm, colorHex = 0xffaa22) {
  const stickLen = 0.44;
  arm.stickLen = stickLen;
  setHandCurlV9(arm.handObj, 0.96, 0.02); // Tight 5-finger grip around stick shaft!
  const stickGroup = new THREE.Group();
  stickGroup.position.set(0, -0.08, 0.04);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.013, stickLen, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4d49c, emissive: colorHex, emissiveIntensity: 0.28, roughness: 0.35 })
  );
  shaft.rotation.x = Math.PI * 0.5;
  shaft.position.z = stickLen * 0.44;
  stickGroup.add(shaft);
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 10, 8),
    makeGlowMat(0xfff2cc, 0.8)
  );
  tip.position.z = stickLen * 0.92;
  stickGroup.add(tip);
  arm.handPivot.add(stickGroup);
  return stickGroup;
}

const _wristTgt = new THREE.Vector3();
const _dirFromShoulder = new THREE.Vector3();
export function solveStickTipIK(arm, hitWorldPos, worldPoleDir) {
  // Position wrist back from hitWorldPos by stickLen along the approach vector so stick TIP touches hitWorldPos!
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _dirFromShoulder.subVectors(hitWorldPos, _sPos);
  _dirFromShoulder.y = Math.min(_dirFromShoulder.y, -0.05);
  _dirFromShoulder.normalize();
  _wristTgt.copy(hitWorldPos).addScaledVector(_dirFromShoulder, -(arm.stickLen || 0.40) * 0.85);
  _wristTgt.y += 0.08; // Slight wrist elevation so stick angles cleanly downward onto drumhead/cymbal!
  solveIKArmV9(arm, _wristTgt, worldPoleDir);
  arm.handPivot.lookAt(hitWorldPos);
}

// Create 8 DISTINCT Custom-Rigged Robots (NO TWO ALIKE — distinct silhouette, outfit, armor, headgear!)
export function createDistinctRobotV9(scene, mats, {
  name, style = 'frontman', pos = [0, 0, 0], rotY = 0, accentHex = 0x00e5ff,
  scale = 1.0, isSinger = false, feminine = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  scene.add(root);

  // Per-robot outfit materials (transformed dynamically on EVERY song change!)
  const outfitArmorMat = new THREE.MeshStandardMaterial({ color: 0xd8e6f5, metalness: 0.86, roughness: 0.20 });
  const outfitPlateMat = new THREE.MeshStandardMaterial({ color: 0x1b2b48, metalness: 0.80, roughness: 0.28 });
  const outfitGlowMat  = makeGlowMat(accentHex, 2.2);

  // Proportions vary distinctly by style!
  const isTitan = (style === 'titan_bass');
  const isRocker = (style === 'rocker');
  const isDuet = (style === 'duet_proto');
  const isRishad = (style === 'rishad');
  const shoulderW = isTitan ? 0.56 : (feminine ? 0.34 : (isRocker ? 0.50 : 0.44));
  const waistW    = isTitan ? 0.38 : (feminine ? 0.20 : 0.28);
  const legSpread = feminine ? 0.14 : (isTitan ? 0.22 : 0.18);
  const hipY      = 0.94;

  // Articulated Legs with Knee Pivots (enables REAL dance knee-bends & Rishad kick-pedal pumping!)
  function makeLeg(xSign) {
    const hip = new THREE.Group();
    hip.position.set(xSign * legSpread, hipY, 0);
    root.add(hip);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.072 : 0.092, feminine ? 0.056 : 0.076, 0.44, 12), outfitArmorMat);
    thigh.position.y = -0.22; hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.44; hip.add(knee);
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.060 : 0.076, 12, 10), outfitPlateMat);
    knee.add(kneeCap);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.052 : 0.072, feminine ? 0.042 : 0.060, 0.44, 12), outfitArmorMat);
    shin.position.y = -0.22; knee.add(shin);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.30, 0.022), outfitGlowMat);
    stripe.position.set(0, -0.22, feminine ? 0.052 : 0.068); knee.add(stripe);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.11 : 0.15, 0.07, 0.26), outfitPlateMat);
    boot.position.set(0, -0.46, 0.06); knee.add(boot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.115 : 0.155, 0.018, 0.265), outfitGlowMat);
    sole.position.set(0, -0.495, 0.06); knee.add(sole);
    return { hip, knee };
  }
  const leftLeg  = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Pelvis + Exposed Hydraulic Spine
  const torso = new THREE.Group();
  torso.position.set(0, hipY + 0.10, 0);
  root.add(torso);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(waistW * 1.45, 0.15, 0.24), outfitPlateMat);
  torso.add(pelvis);

  // Visible mechanical spine coils & twin chrome hydraulic tendons
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(waistW * 0.48, 0.020, 8, 16), mats.darkAlloy);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = 0.11 + i * 0.065;
    torso.add(rib);
  }
  [-0.08, 0.08].forEach((tx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8), mats.brightChrome);
    rod.position.set(tx, 0.20, 0.06);
    torso.add(rod);
  });

  // Distinct Chest Shell by Archetype!
  const chestW = shoulderW * 1.65;
  const chestH = feminine ? 0.34 : (isTitan ? 0.44 : 0.39);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(chestW, chestH, feminine ? 0.24 : 0.30), outfitArmorMat);
  chest.position.y = 0.44;
  torso.add(chest);

  // Glowing Arc-Reactor / Outfit Core
  const coreGeo = isDuet ? new THREE.OctahedronGeometry(0.10, 0) : (isTitan ? new THREE.BoxGeometry(0.22, 0.14, 0.05) : new THREE.CylinderGeometry(0.095, 0.095, 0.04, 20));
  const chestCore = new THREE.Mesh(coreGeo, outfitGlowMat);
  if (!isDuet && !isTitan) chestCore.rotation.x = Math.PI / 2;
  chestCore.position.set(0, 0.45, feminine ? 0.13 : 0.16);
  torso.add(chestCore);

  // Style-Specific Outfit Armor / Pauldrons / Accessories (NO TWO ALIKE!)
  if (style === 'frontman') {
    // High glowing cyber-collar behind neck
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 20, Math.PI), outfitGlowMat);
    collar.position.set(0, 0.64, -0.06); collar.rotation.y = Math.PI;
    torso.add(collar);
  } else if (style === 'duet_proto') {
    // Sculpted swept Concept-A/B wing pauldrons + obsidian-gold chest chevrons
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 4), mats.goldTrim);
      wing.position.set(s * (shoulderW + 0.06), 0.62, -0.02);
      wing.rotation.z = -s * 0.55;
      torso.add(wing);
    });
  } else if (style === 'rocker') {
    // Asymmetric spiked heavy-metal shoulder guard + twin dorsal exhaust pipes
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 5), outfitPlateMat);
    spike.position.set(-shoulderW - 0.04, 0.68, 0); spike.rotation.z = 0.42;
    torso.add(spike);
    [-0.14, 0.14].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.52, 10), mats.brightChrome);
      pipe.position.set(ex, 0.62, -0.18); pipe.rotation.x = -0.25;
      torso.add(pipe);
    });
  } else if (style === 'titan_bass') {
    // Broad heavy shoulder beacon pods
    [-1, 1].forEach((s) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.28), outfitPlateMat);
      pod.position.set(s * (shoulderW + 0.02), 0.62, 0);
      torso.add(pod);
      const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), outfitGlowMat);
      bcn.position.set(s * (shoulderW + 0.02), 0.72, 0.08);
      torso.add(bcn);
    });
  } else if (style === 'rishad') {
    // Rishad Shafi "Magic Robe" gold-trimmed sensor cape shoulder mantle!
    [-1, 1].forEach((s) => {
      const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.34), mats.goldTrim);
      mantle.position.set(s * shoulderW, 0.62, -0.02);
      torso.add(mantle);
    });
  } else if (style === 'diva_crown' || style === 'diva_cyber' || style === 'diva_prism') {
    // Sleek feminine hip-belt + flared shoulder fins (each Diva has a unique crest below!)
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 8, 20), outfitGlowMat);
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.04;
    torso.add(belt);
  }

  // Head + Unique Headgear + Enlarged Bright Articulating 5-Bar Singing Mouth EQ!
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.14, 12), mats.darkAlloy);
  neck.position.y = 0.02; head.add(neck);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.25 : 0.29, 0.26, 0.27), outfitArmorMat);
  cranium.position.y = 0.19; head.add(cranium);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.23 : 0.27, 0.072, 0.05), outfitGlowMat);
  visor.position.set(0, 0.22, 0.13); head.add(visor);

  // Unique Headgear per Robot!
  if (style === 'diva_crown') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 24, Math.PI), outfitGlowMat);
    halo.position.set(0, 0.32, 0); head.add(halo);
  } else if (style === 'diva_cyber') {
    [-0.14, 0.14].forEach((ax) => {
      const ant = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.20, 6), outfitGlowMat);
      ant.position.set(ax, 0.37, -0.02); ant.rotation.z = ax < 0 ? 0.32 : -0.32; head.add(ant);
    });
  } else if (style === 'diva_prism') {
    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), outfitGlowMat);
    prism.position.set(0, 0.38, 0.04); head.add(prism);
  } else if (style === 'duet_proto') {
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.28), mats.goldTrim);
    crest.position.set(0, 0.35, 0); head.add(crest);
  } else if (style === 'rishad') {
    // Rishad gold headband + sculpted dark beard/mustache!
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 20), mats.goldTrim);
    band.rotation.x = Math.PI / 2; band.position.y = 0.28; head.add(band);
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.09), mats.darkAlloy);
    beard.position.set(0, 0.08, 0.12); head.add(beard);
  } else if (style === 'frontman') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.22), outfitGlowMat);
    fin.position.set(0, 0.35, 0); head.add(fin);
  }

  // Articulating Jaw + Bright 5-Bar Mouth EQ (ONLY active on Singers & Divas!)
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.11, 0.05);
  head.add(jawPivot);
  const jawPlate = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.21 : 0.24, 0.075, 0.21), outfitPlateMat);
  jawPlate.position.set(0, -0.03, 0.03);
  jawPivot.add(jawPlate);

  const mouthBars = [];
  for (let i = 0; i < 5; i++) {
    const mbMat = makeGlowMat(isSinger ? accentHex : 0x223344, isSinger ? 1.8 : 0.06);
    const mb = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.048, 0.03), mbMat);
    mb.position.set((i - 2) * 0.038, 0.015, 0.12);
    jawPivot.add(mb);
    mouthBars.push(mb);
  }

  // Arms
  const thick = feminine ? 0.84 : (isTitan ? 1.18 : 1.0);
  const L1 = feminine ? 0.48 : 0.56;
  const L2 = feminine ? 0.46 : 0.54;
  const leftArm  = createIKArmV9(torso, new THREE.Vector3(-shoulderW, 0.58, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, true);
  const rightArm = createIKArmV9(torso, new THREE.Vector3( shoulderW, 0.58, 0), mats, outfitArmorMat, outfitGlowMat, L1, L2, thick, false);

  return {
    name, style, root, torso, head, jawPivot, mouthBars, chestCore, visor,
    outfitArmorMat, outfitPlateMat, outfitGlowMat,
    leftLeg, rightLeg, leftArm, rightArm,
    baseY: pos[1], torsoBaseY: hipY + 0.10, isSinger, feminine
  };
}

// Detailed Upright Right-Handed Electric / Bass Guitar with Exact String-Contact Anchors
export function createDetailedGuitarV9(parentTorso, mats, { isBass = false, bodyHex = 0x0b3a66, trimHex = 0x00e5ff }) {
  const g = new THREE.Group();
  // Upright right-handed rock posture: neck goes UP-LEFT (-X, +Y), body sits DOWN-RIGHT (+X, -Y)!
  g.position.set(0.06, 0.28, 0.29);
  g.rotation.set(0.06, 0.12, -0.30);
  parentTorso.add(g);

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, metalness: 0.72, roughness: 0.20 });
  const trimMat = makeGlowMat(trimHex, 1.8);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.065), bodyMat);
  body.position.set(0.24, 0, 0); g.add(body);
  const pickGuard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.016), mats.brightChrome);
  pickGuard.position.set(0.20, -0.02, 0.036); g.add(pickGuard);

  const neckLen = isBass ? 0.92 : 0.78;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.072, 0.042), mats.woodNeck);
  neck.position.set(-neckLen * 0.5 + 0.04, 0, 0); g.add(neck);
  const fretGlow = new THREE.Mesh(new THREE.BoxGeometry(neckLen * 0.96, 0.012, 0.012), trimMat);
  fretGlow.position.set(-neckLen * 0.5 + 0.04, 0.040, 0.022); g.add(fretGlow);

  const headStock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.034), bodyMat);
  headStock.position.set(-neckLen - 0.04, 0.015, 0); g.add(headStock);

  const numStrings = isBass ? 4 : 6;
  const strings = [];
  for (let i = 0; i < numStrings; i++) {
    const sMat = makeGlowMat(0xc8f5ff, 0.9);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(isBass ? 0.004 : 0.0025, isBass ? 0.004 : 0.0025, neckLen + 0.38, 6), sMat);
    st.rotation.z = Math.PI / 2;
    const yOff = ((i / (numStrings - 1)) - 0.5) * 0.046;
    st.position.set(-neckLen * 0.36 + 0.10, yOff, 0.044);
    g.add(st);
    strings.push({ mesh: st, mat: sMat });
  }

  // Exact Hand Contact Anchors RIGHT ON THE FRETBOARD & BRIDGE STRINGS!
  const fretAnchor = new THREE.Object3D();
  fretAnchor.position.set(-neckLen * 0.52, -0.01, 0.055);
  g.add(fretAnchor);

  const strumAnchor = new THREE.Object3D();
  strumAnchor.position.set(0.22, 0.02, 0.075);
  g.add(strumAnchor);

  return { group: g, strings, fretGlow, fretAnchor, strumAnchor };
}

// Bite 3/4: Rishad Shafi 45-Piece Guinness World Record / Moscow Museum Multi-Tier Drum Cage!
// 3 Kicks + Patented 3-Beater Zmey Gorynych Pedal (#46427) + 3 Snares + 12 Toms (2 Stacked Tiers)
// + 4 Floor Toms + 4 Ethnic Drums + 14 Cymbals + 2 Rear Brass Gongs + Tubular Chimes + Rotating Throne!
export function createRishadKitV9(scene, mats, basePos = new THREE.Vector3(0, 0.45, -1.85)) {
  const kit = new THREE.Group();
  kit.position.copy(basePos);
  scene.add(kit);

  // Drum Riser Platform + Rotating Center Throne
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.45, 32), mats.darkAlloy);
  riser.position.set(0, -0.225, -0.2); kit.add(riser);
  const thronePost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.62, 10), mats.brightChrome);
  thronePost.position.set(0, 0.31, -0.78); kit.add(thronePost);
  const throneSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), mats.drumCrimson);
  throneSeat.position.set(0, 0.64, -0.78); kit.add(throneSeat);

  // Full Multi-Tier Overhead Chrome Cage (lower wrap-around + upper overhead arch!)
  const lowerRack = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.036, 10, 36, Math.PI * 1.35), mats.brightChrome);
  lowerRack.rotation.x = Math.PI / 2; lowerRack.rotation.z = -Math.PI * 0.175;
  lowerRack.position.set(0, 1.12, -0.25); kit.add(lowerRack);

  const upperRack = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.034, 10, 36, Math.PI * 1.35), mats.brightChrome);
  upperRack.rotation.x = Math.PI / 2; upperRack.rotation.z = -Math.PI * 0.175;
  upperRack.position.set(0, 1.98, -0.25); kit.add(upperRack);

  [-1.72, -1.05, 1.05, 1.72].forEach((px, idx) => {
    const pz = (idx === 0 || idx === 3) ? -0.55 : 1.12;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 2.25, 10), mats.brightChrome);
    post.position.set(px, 1.12, pz); kit.add(post);
  });

  // 1-3: THREE Giant Bass Drums (Center 24" + Twin Flanking 22" Kicks!)
  const kicks = [];
  const kickRings = [];
  [
    { x:  0.00, r: 0.48, z: 0.42 },
    { x: -0.96, r: 0.42, z: 0.28 },
    { x:  0.96, r: 0.42, z: 0.28 }
  ].forEach((ks) => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(ks.r, ks.r, 0.56, 26), mats.drumCrimson);
    k.rotation.x = Math.PI / 2; k.position.set(ks.x, ks.r + 0.02, ks.z); kit.add(k);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ks.r, 0.038, 8, 26), makeGlowMat(0xffc044, 1.2));
    ring.position.set(ks.x, ks.r + 0.02, ks.z + 0.285); kit.add(ring);
    kicks.push(k); kickRings.push(ring);
  });

  // Patented 3-Beater "Zmey Gorynych" Pedal System (Patent #46427 — 3 articulated footboards + 3 beaters!)
  const pedals = [];
  [-0.42, 0.0, 0.42].forEach((px) => {
    const pPivot = new THREE.Group();
    pPivot.position.set(px, 0.04, -0.24);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.34), mats.goldTrim);
    board.position.set(0, 0.05, 0.14); pPivot.add(board);
    const beaterStem = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.34, 8), mats.brightChrome);
    beaterStem.position.set(0, 0.22, 0.30); pPivot.add(beaterStem);
    const beaterHead = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mats.drumHead);
    beaterHead.position.set(0, 0.38, 0.32); pPivot.add(beaterHead);
    kit.add(pPivot);
    pedals.push(pPivot);
  });

  // 4-6: THREE Snares (Main + Side Piccolo + Ethnic Frame Snare)
  const snareSpecs = [
    { x: -0.34, y: 0.90, z: -0.28, r: 0.22 },
    { x: -0.92, y: 0.94, z: -0.34, r: 0.17 },
    { x:  0.88, y: 0.94, z: -0.32, r: 0.18 }
  ];
  const snares = snareSpecs.map((ss) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(ss.r, ss.r, 0.16, 20), mats.brightChrome);
    s.position.set(ss.x, ss.y, ss.z); kit.add(s);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(ss.r * 0.95, ss.r * 0.95, 0.02, 20), mats.drumHead);
    h.position.set(ss.x, ss.y + 0.085, ss.z); kit.add(h);
    return new THREE.Vector3(basePos.x + ss.x, basePos.y + ss.y + 0.09, basePos.z + ss.z);
  });

  // 7-18: TWELVE Concert & Roto Toms in TWO Stacked Wrap-Around Tiers!
  const rackToms = [];
  // Lower Tier: 6 Concert Toms
  for (let i = 0; i < 6; i++) {
    const ang = ((i / 5) - 0.5) * 1.95;
    const rad = 1.22;
    const x = Math.sin(ang) * rad;
    const z = Math.cos(ang) * rad - 0.52;
    const y = 1.24 + (i % 2) * 0.05;
    const r = 0.14 + i * 0.018;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24 + i * 0.02, 18), mats.drumCrimson);
    tm.position.set(x, y, z); tm.rotation.x = -0.34; kit.add(tm);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.02, 18), mats.drumHead);
    hd.position.set(x, y + 0.12, z - 0.04); hd.rotation.x = -0.34; kit.add(hd);
    rackToms.push({ mesh: tm, worldTarget: new THREE.Vector3(basePos.x + x, basePos.y + y + 0.12, basePos.z + z - 0.04) });
  }
  // Upper Overhead Tier: 6 High/Roto Toms (signature Rishad upward-swing upper tier!)
  for (let i = 0; i < 6; i++) {
    const ang = ((i / 5) - 0.5) * 2.15;
    const rad = 1.48;
    const x = Math.sin(ang) * rad;
    const z = Math.cos(ang) * rad - 0.45;
    const y = 1.78 + Math.cos(ang) * 0.08;
    const r = 0.11 + i * 0.014;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.18, 16), mats.drumCobalt);
    tm.position.set(x, y, z); tm.rotation.x = -0.45; kit.add(tm);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.02, 16), mats.drumHead);
    hd.position.set(x, y + 0.09, z - 0.04); hd.rotation.x = -0.45; kit.add(hd);
    rackToms.push({ mesh: tm, worldTarget: new THREE.Vector3(basePos.x + x, basePos.y + y + 0.09, basePos.z + z - 0.04) });
  }

  // 19-22: FOUR Deep Floor Toms (2L, 2R)
  [[-1.38, 0.72, -0.46], [-1.52, 0.70, -0.96], [1.38, 0.72, -0.46], [1.52, 0.70, -0.96]].forEach(([fx, fy, fz]) => {
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 18), mats.drumCrimson);
    ft.position.set(fx, fy, fz); kit.add(ft);
    const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 18), mats.drumHead);
    fh.position.set(fx, fy + 0.245, fz); kit.add(fh);
  });

  // 23-26: FOUR Turkmen/Caucasian Ethnic Percussion Pieces (2 Brass Darbukas + 2 Nagara Drums)
  [[-1.62, 1.06, -0.10], [1.62, 1.06, -0.10], [-1.56, 1.12, -1.28], [1.56, 1.12, -1.28]].forEach(([ex, ey, ez], idx) => {
    const eth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, idx < 2 ? 0.08 : 0.16, 0.36, 16), mats.brassMat);
    eth.position.set(ex, ey, ez); kit.add(eth);
  });

  // 27-40: FOURTEEN Sweeping Cymbals Mounted Around Lower + Overhead Cage!
  const cymbals = [];
  for (let i = 0; i < 14; i++) {
    const upper = i >= 6;
    const idxInRow = upper ? (i - 6) : i;
    const rowCount = upper ? 8 : 6;
    const ang = ((idxInRow / (rowCount - 1)) - 0.5) * (upper ? 2.45 : 2.15);
    const rad = upper ? 1.82 : 1.56;
    const cx = Math.sin(ang) * rad;
    const cz = Math.cos(ang) * rad - 0.35;
    const cy = upper ? (2.26 + (idxInRow % 2) * 0.14) : (1.52 + (idxInRow % 2) * 0.10);
    const cr = upper ? (0.28 + (idxInRow % 3) * 0.06) : (0.26 + (idxInRow % 3) * 0.05);
    const cym = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.020, 20), mats.cymbalMat);
    cym.position.set(cx, cy, cz);
    cym.rotation.z = -Math.sin(ang) * 0.18;
    kit.add(cym);
    cymbals.push({ mesh: cym, baseRz: cym.rotation.z, worldTarget: new THREE.Vector3(basePos.x + cx, basePos.y + cy + 0.02, basePos.z + cz) });
  }

  // 41-42: TWO Giant Rear Brass Gongs + 43: Tubular Chimes Tree (45 total pieces incl. throne & Zmey Gorynych!)
  [-1.05, 1.05].forEach((gx) => {
    const gStand = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.028, 8, 24, Math.PI), mats.brightChrome);
    gStand.position.set(gx, 1.48, -1.58); kit.add(gStand);
    const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.035, 24), mats.brassMat);
    gong.rotation.x = Math.PI / 2; gong.position.set(gx, 1.72, -1.58); kit.add(gong);
  });
  for (let ci = 0; ci < 8; ci++) {
    const chime = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55 - ci * 0.04, 8), mats.goldTrim);
    chime.position.set(-0.28 + ci * 0.08, 2.38, -1.32); kit.add(chime);
  }

  return {
    kit, kicks, kickRings, pedals, snares, rackToms, cymbals,
    pieceCount: 45,
    snareTarget: snares[0],
    floorTarget: new THREE.Vector3(basePos.x + 1.38, basePos.y + 0.98, basePos.z - 0.46)
  };
}
