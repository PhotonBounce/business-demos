// RB v8.0 Module — Bite 2 (Optimus Robotics, 5-Finger Hands, Upright Detailed Guitars),
// Bite 3 (Rishad Shafi 12-Piece Guinness Drum Kit + Bearded Drummer),
// Bite 4 (Background Singer-Dancer Robot Trio)
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMat(hex, intensity = 1.8) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, metalness: 0.25, roughness: 0.2
  });
}

export function createPaletteMaterials() {
  return {
    titaniumArmor: new THREE.MeshStandardMaterial({ color: 0x526584, metalness: 0.78, roughness: 0.24 }),
    slatePlate:    new THREE.MeshStandardMaterial({ color: 0x28344a, metalness: 0.82, roughness: 0.30 }),
    carbonFrame:   new THREE.MeshStandardMaterial({ color: 0x161d2c, metalness: 0.65, roughness: 0.45 }),
    brightChrome:  new THREE.MeshStandardMaterial({ color: 0xe2ecf8, metalness: 0.96, roughness: 0.12 }),
    goldTrim:      new THREE.MeshStandardMaterial({ color: 0xf0be52, metalness: 0.88, roughness: 0.18 }),
    cymbalMat:     new THREE.MeshStandardMaterial({ color: 0xffd654, metalness: 0.92, roughness: 0.15 }),
    brassMat:      new THREE.MeshStandardMaterial({ color: 0xd99b38, metalness: 0.88, roughness: 0.22 })
  };
}

// Precise 5-Finger Articulated Robotic Hand (Thumb + 4 fingers, 2 phalanges each!)
export function createFiveFingerHand(mats, accentMat, thickness = 1.0, isLeft = false) {
  const hand = new THREE.Group();
  const s = thickness;
  const side = isLeft ? -1 : 1;

  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.068 * s, 0.075 * s, 12), mats.brightChrome);
  hand.add(wrist);
  const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.064 * s, 0.012 * s, 8, 16), accentMat);
  wristRing.rotation.x = Math.PI * 0.5;
  wristRing.position.y = 0.02 * s;
  hand.add(wristRing);

  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.135 * s, 0.12 * s, 0.058 * s), mats.titaniumArmor);
  palm.position.set(0, 0.085 * s, 0);
  hand.add(palm);

  const knuckleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * s, 0.022 * s, 0.135 * s, 10), mats.brightChrome);
  knuckleBar.rotation.z = Math.PI * 0.5;
  knuckleBar.position.set(0, 0.145 * s, 0);
  hand.add(knuckleBar);

  const fingers = [];
  // 4 fingers: Index, Middle, Ring, Pinky
  const fSpecs = [
    { x: -0.048 * side, len1: 0.058, len2: 0.048 },
    { x: -0.016 * side, len1: 0.066, len2: 0.052 },
    { x:  0.016 * side, len1: 0.062, len2: 0.050 },
    { x:  0.046 * side, len1: 0.050, len2: 0.040 }
  ];
  fSpecs.forEach((fs) => {
    const fBase = new THREE.Group();
    fBase.position.set(fs.x * s, 0.145 * s, 0);
    hand.add(fBase);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.013 * s, 0.015 * s, fs.len1 * s, 8), mats.slatePlate);
    p1.position.y = fs.len1 * 0.5 * s;
    fBase.add(p1);
    const midJoint = new THREE.Group();
    midJoint.position.y = fs.len1 * s;
    fBase.add(midJoint);
    const jSphere = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 8, 6), mats.brightChrome);
    midJoint.add(jSphere);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.010 * s, 0.013 * s, fs.len2 * s, 8), mats.titaniumArmor);
    p2.position.y = fs.len2 * 0.5 * s;
    midJoint.add(p2);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011 * s, 8, 6), accentMat);
    tip.position.y = fs.len2 * s;
    midJoint.add(tip);
    fingers.push({ base: fBase, tip: midJoint });
  });

  // Opposable Thumb (5th finger!)
  const thumbBase = new THREE.Group();
  thumbBase.position.set(-0.072 * side * s, 0.078 * s, 0.018 * s);
  thumbBase.rotation.z = side * 0.55;
  thumbBase.rotation.x = 0.25;
  hand.add(thumbBase);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * s, 0.017 * s, 0.052 * s, 8), mats.slatePlate);
  t1.position.y = 0.026 * s;
  thumbBase.add(t1);
  const thumbTip = new THREE.Group();
  thumbTip.position.y = 0.052 * s;
  thumbBase.add(thumbTip);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.015 * s, 0.044 * s, 8), mats.titaniumArmor);
  t2.position.y = 0.022 * s;
  thumbTip.add(t2);
  fingers.push({ base: thumbBase, tip: thumbTip, isThumb: true });

  return { hand, fingers };
}

export function setHandCurl(handObj, curl01, spread = 0) {
  if (!handObj || !handObj.fingers) return;
  for (let i = 0; i < handObj.fingers.length; i++) {
    const f = handObj.fingers[i];
    if (f.isThumb) {
      f.base.rotation.x = 0.22 + curl01 * 0.55;
      f.tip.rotation.x = curl01 * 0.7;
    } else {
      const phase = spread * Math.sin(i * 1.3);
      f.base.rotation.x = curl01 * 0.85 + phase;
      f.tip.rotation.x = curl01 * 0.95;
    }
  }
}

export function createIKArm(parentGroup, shoulderLocalPos, mats, accentHex, L1 = 0.62, L2 = 0.58, thickness = 1.0, isLeft = false) {
  const accentMat = makeGlowMat(accentHex, 1.6);
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.135 * thickness, 16, 12), mats.brightChrome);
  shoulderPivot.add(shoulderBall);
  const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.30 * thickness, 0.22 * thickness, 0.30 * thickness), mats.titaniumArmor);
  pauldron.position.set(0, 0.08 * thickness, 0);
  pauldron.rotation.z = isLeft ? 0.20 : -0.20;
  shoulderPivot.add(pauldron);
  const pauldronStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32 * thickness, 0.045 * thickness, 0.32 * thickness), accentMat);
  pauldronStripe.position.set(0, 0.17 * thickness, 0);
  pauldronStripe.rotation.z = pauldron.rotation.z;
  shoulderPivot.add(pauldronStripe);

  // Exposed mechanical humerus + dual chrome hydraulic actuators
  const upperCore = new THREE.Mesh(new THREE.CylinderGeometry(0.088 * thickness, 0.075 * thickness, L1 * 0.84, 12), mats.carbonFrame);
  upperCore.position.set(0, L1 * 0.5, 0);
  shoulderPivot.add(upperCore);
  const bicepPlate = new THREE.Mesh(new THREE.BoxGeometry(0.15 * thickness, L1 * 0.56, 0.16 * thickness), mats.slatePlate);
  bicepPlate.position.set(0, L1 * 0.48, 0);
  shoulderPivot.add(bicepPlate);
  [-0.072, 0.072].forEach((pz) => {
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * thickness, 0.022 * thickness, L1 * 0.78, 8), mats.brightChrome);
    piston.position.set(0, L1 * 0.5, pz * thickness);
    shoulderPivot.add(piston);
  });

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, L1, 0);
  shoulderPivot.add(elbowPivot);

  const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.102 * thickness, 14, 12), mats.brightChrome);
  elbowPivot.add(elbowJoint);
  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.105 * thickness, 0.02 * thickness, 8, 18), accentMat);
  elbowRing.rotation.y = Math.PI * 0.5;
  elbowPivot.add(elbowRing);

  // Sculpted forearm + servo conduit
  const foreMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.092 * thickness, 0.112 * thickness, L2 * 0.84, 10), mats.titaniumArmor);
  foreMesh.position.set(0, L2 * 0.46, 0);
  elbowPivot.add(foreMesh);
  const foreConduit = new THREE.Mesh(new THREE.BoxGeometry(0.042 * thickness, L2 * 0.66, 0.195 * thickness), accentMat);
  foreConduit.position.set(0, L2 * 0.46, 0);
  elbowPivot.add(foreConduit);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, L2, 0);
  elbowPivot.add(handPivot);

  const handObj = createFiveFingerHand(mats, accentMat, thickness * 1.08, isLeft);
  handPivot.add(handObj.hand);

  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, accentMat };
}

const _ikS = new THREE.Vector3(), _ikT = new THREE.Vector3(), _ikDir = new THREE.Vector3();
const _ikPole = new THREE.Vector3(), _ikBend = new THREE.Vector3(), _ikElbow = new THREE.Vector3();
const _ikUp = new THREE.Vector3(0, 1, 0), _ikQuatParentInv = new THREE.Quaternion();
const _ikLocalDir = new THREE.Vector3(), _ikQ1 = new THREE.Quaternion(), _ikQ2 = new THREE.Quaternion();

export function solveIKArm(arm, worldTarget, worldPoleDir) {
  arm.parentGroup.updateMatrixWorld(true);
  arm.shoulderPivot.getWorldPosition(_ikS);
  _ikT.copy(worldTarget);
  _ikDir.subVectors(_ikT, _ikS);
  let d = _ikDir.length();
  const maxReach = (arm.L1 + arm.L2) * 0.992;
  const minReach = Math.abs(arm.L1 - arm.L2) + 0.05;
  if (d < 0.0001) { _ikDir.set(0, -1, 0); d = minReach; }
  _ikDir.divideScalar(d);
  d = THREE.MathUtils.clamp(d, minReach, maxReach);
  const cosAlpha = THREE.MathUtils.clamp((arm.L1 * arm.L1 + d * d - arm.L2 * arm.L2) / (2 * arm.L1 * d), -1, 1);
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));
  _ikPole.copy(worldPoleDir).normalize();
  _ikBend.copy(_ikPole).addScaledVector(_ikDir, -_ikPole.dot(_ikDir));
  if (_ikBend.lengthSq() < 1e-5) _ikBend.set(0, 0, -1); else _ikBend.normalize();
  _ikElbow.copy(_ikS).addScaledVector(_ikDir, arm.L1 * cosAlpha).addScaledVector(_ikBend, arm.L1 * sinAlpha);
  arm.parentGroup.getWorldQuaternion(_ikQuatParentInv).invert();
  _ikLocalDir.subVectors(_ikElbow, _ikS).normalize().applyQuaternion(_ikQuatParentInv);
  _ikQ1.setFromUnitVectors(_ikUp, _ikLocalDir);
  arm.shoulderPivot.quaternion.copy(_ikQ1);
  arm.shoulderPivot.updateMatrixWorld(true);
  arm.shoulderPivot.getWorldQuaternion(_ikQuatParentInv).invert();
  _ikLocalDir.subVectors(_ikT, _ikElbow).normalize().applyQuaternion(_ikQuatParentInv);
  _ikQ2.setFromUnitVectors(_ikUp, _ikLocalDir);
  arm.elbowPivot.quaternion.copy(_ikQ2);
}

// Optimus-Style Advanced Unclothed High-Tech Humanoid Robot (with optional feminine dancer frame, Rishad beard, unique crests)
export function createOptimusMech(scene, mats, {
  name, pos, rotY = 0, accentHex, scale = 1.0, seated = false,
  feminine = false, isRishad = false, isSinger = false, decorType = 'crest', isMobile = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  scene.add(root);

  const accentMat = makeGlowMat(accentHex, 1.9);
  const slim = feminine ? 0.78 : 1.0;
  const legH = seated ? 0.56 : 1.08;

  const leftLeg = new THREE.Group(), rightLeg = new THREE.Group();
  leftLeg.position.set(-0.26 * slim, legH, 0);
  rightLeg.position.set(0.26 * slim, legH, 0);
  root.add(leftLeg, rightLeg);

  [leftLeg, rightLeg].forEach((leg, li) => {
    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.11 * slim, 12, 10), mats.brightChrome);
    leg.add(hipBall);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * slim, 0.105 * slim, legH * 0.52, 10), mats.titaniumArmor);
    thigh.position.set(0, -legH * 0.25, seated ? 0.22 : 0);
    if (seated) thigh.rotation.x = Math.PI * 0.42;
    leg.add(thigh);
    // Exposed thigh hydraulic rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * slim, 0.022 * slim, legH * 0.48, 8), mats.brightChrome);
    rod.position.set((li === 0 ? -0.10 : 0.10) * slim, -legH * 0.25, seated ? 0.22 : 0.05);
    if (seated) rod.rotation.x = Math.PI * 0.42;
    leg.add(rod);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.125 * slim, 14, 12), mats.brightChrome);
    knee.position.set(0, -legH * 0.52, seated ? 0.44 : 0.04);
    leg.add(knee);
    const kneeCap = new THREE.Mesh(new THREE.BoxGeometry(0.17 * slim, 0.15 * slim, 0.08), mats.slatePlate);
    kneeCap.position.set(0, -legH * 0.52, seated ? 0.54 : 0.13);
    leg.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * slim, 0.12 * slim, legH * 0.54, 10), mats.slatePlate);
    shin.position.set(0, -legH * 0.78, seated ? 0.44 : 0);
    leg.add(shin);
    const shinGlow = new THREE.Mesh(new THREE.BoxGeometry(0.042 * slim, legH * 0.36, 0.045), accentMat);
    shinGlow.position.set(0, -legH * 0.76, seated ? 0.55 : 0.115);
    leg.add(shinGlow);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28 * slim, 0.15, 0.44), mats.titaniumArmor);
    boot.position.set(0, -legH + 0.075, seated ? 0.52 : 0.08);
    leg.add(boot);
    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.29 * slim, 0.04, 0.45), accentMat);
    bootSole.position.set(0, -legH + 0.02, seated ? 0.52 : 0.08);
    leg.add(bootSole);
  });

  const hipY = legH + 0.12;
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry((feminine ? 0.72 : 0.76), 0.24, 0.42 * slim), mats.slatePlate);
  pelvis.position.set(0, hipY, 0);
  root.add(pelvis);

  const torso = new THREE.Group();
  torso.position.set(0, hipY + 0.14, 0);
  root.add(torso);

  // Exposed Optimus-style mechanical spine & waist hydraulics
  const spineCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * slim, 0.20 * slim, 0.38, 12), mats.carbonFrame);
  spineCore.position.set(0, 0.18, 0);
  torso.add(spineCore);
  for (let ri = 0; ri < 3; ri++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry((0.25 - ri * 0.015) * slim, 0.022, 8, 18), mats.brightChrome);
    rib.rotation.x = Math.PI * 0.5;
    rib.position.y = 0.08 + ri * 0.10;
    torso.add(rib);
  }
  [-0.22 * slim, 0.22 * slim].forEach((px) => {
    const wPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), mats.brightChrome);
    wPiston.position.set(px, 0.19, 0.13);
    torso.add(wPiston);
  });

  // Sculpted Chest Armor + Unique Collar/Reactor
  const chestW = feminine ? 0.78 : 1.02;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(chestW, 0.62, 0.48 * slim), mats.titaniumArmor);
  chest.position.set(0, 0.60, 0);
  chest.castShadow = !isMobile;
  torso.add(chest);

  [-0.22 * (feminine ? 0.82 : 1.0), 0.22 * (feminine ? 0.82 : 1.0)].forEach((cx) => {
    const pec = new THREE.Mesh(new THREE.BoxGeometry(0.40 * slim, 0.40, 0.14), mats.slatePlate);
    pec.position.set(cx, 0.64, 0.22 * slim);
    pec.rotation.y = cx < 0 ? 0.16 : -0.16;
    torso.add(pec);
  });

  const yoke = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 1.04 : 1.34, 0.20, 0.54 * slim), mats.slatePlate);
  yoke.position.set(0, 0.94, 0);
  torso.add(yoke);

  const reactorRing = new THREE.Mesh(new THREE.TorusGeometry(0.16 * slim, 0.03, 10, 20), mats.brightChrome);
  reactorRing.position.set(0, 0.62, 0.28 * slim);
  torso.add(reactorRing);
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * slim, 0.14 * slim, 0.06, 18), accentMat);
  chestCore.rotation.x = Math.PI * 0.5;
  chestCore.position.set(0, 0.62, 0.28 * slim);
  torso.add(chestCore);

  // Rishad Shafi "Magic Robe" sensor-wired shoulder conduits
  if (isRishad) {
    [-0.46, 0.46].forEach((sx) => {
      const sensor = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 16), mats.goldTrim);
      sensor.position.set(sx, 0.88, 0.18);
      sensor.rotation.y = sx < 0 ? 0.5 : -0.5;
      torso.add(sensor);
    });
  }

  // Unique Back Thrusters / Fins
  [-0.24 * slim, 0.24 * slim].forEach((bx) => {
    const pack = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * slim, 0.125 * slim, 0.68, 10), mats.slatePlate);
    pack.position.set(bx, 0.58, -0.30 * slim);
    torso.add(pack);
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * slim, 0.07 * slim, 0.05, 10), accentMat);
    vent.position.set(bx, 0.92, -0.30 * slim);
    torso.add(vent);
  });

  // Head + Articulating Jaw + 5-Bar LED Mouth EQ
  const head = new THREE.Group();
  head.position.set(0, 1.10, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105 * slim, 0.15 * slim, 0.24, 12), mats.brightChrome);
  neck.position.set(0, 0.05, 0);
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.42 * slim, 0.34, 0.44 * slim), mats.titaniumArmor);
  cranium.position.set(0, 0.34, -0.01);
  head.add(cranium);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.46 * slim, 0.09, 0.20), mats.slatePlate);
  brow.position.set(0, 0.44, 0.16 * slim);
  brow.rotation.x = 0.22;
  head.add(brow);

  // Unique headgear / decorations per robot
  if (feminine) {
    // Sleek cyber-tiara & sculpted ponytail antenna fins
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 8, 20, Math.PI), accentMat);
    tiara.position.set(0, 0.49, 0.08);
    head.add(tiara);
    const pony = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 10), accentMat);
    pony.position.set(0, 0.38, -0.28);
    pony.rotation.x = -0.65;
    head.add(pony);
  } else if (isRishad) {
    // Rishad Shafi signature gold-trimmed headband + sculpted beard & mustache!
    const headband = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.065, 0.47), mats.goldTrim);
    headband.position.set(0, 0.45, -0.01);
    head.add(headband);
  } else if (decorType === 'lightning') {
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.26), accentMat);
    finL.position.set(-0.24, 0.50, -0.02); finL.rotation.z = 0.35; head.add(finL);
    const finR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.26), accentMat);
    finR.position.set(0.24, 0.50, -0.02); finR.rotation.z = -0.35; head.add(finR);
  } else {
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.42), accentMat);
    crest.position.set(0, 0.53, -0.02);
    head.add(crest);
  }

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.39 * slim, 0.105, 0.08), accentMat);
  visor.position.set(0, 0.35, 0.21 * slim);
  head.add(visor);

  // Hinged Lower Jaw
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.21, 0.08 * slim);
  head.add(jawPivot);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.36 * slim, 0.13, 0.33 * slim), mats.slatePlate);
  jaw.position.set(0, -0.065, 0.04);
  jawPivot.add(jaw);

  // Rishad Shafi sculpted titanium-dark beard & goatee on the jaw!
  if (isRishad) {
    const beardMat = new THREE.MeshStandardMaterial({ color: 0x151822, metalness: 0.55, roughness: 0.55 });
    const beardMain = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.22), beardMat);
    beardMain.position.set(0, -0.14, 0.12);
    jawPivot.add(beardMain);
    const beardTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 6), beardMat);
    beardTip.rotation.x = Math.PI;
    beardTip.position.set(0, -0.28, 0.14);
    jawPivot.add(beardTip);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.045, 0.08), beardMat);
    stache.position.set(0, 0.255, 0.245);
    head.add(stache);
  }

  // 5-Bar LED Mouth Grille (STRICTLY ACTIVE ONLY on Lead Singer + Female Backup Singers; STATIC/DIM on all instrumentalists!)
  const mouthBars = [];
  for (let mi = 0; mi < 5; mi++) {
    const mCol = isSinger ? (mi === 2 ? 0xffffff : (mi % 2 === 0 ? accentHex : 0x5ce8ff)) : 0x2a3b52;
    const mBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.048 * slim, 0.075, 0.075),
      makeGlowMat(mCol, isSinger ? 0.35 : 0.14)
    );
    mBar.position.set((mi - 2) * 0.066 * slim, 0.21, 0.235 * slim);
    mBar.scale.y = isSinger ? 0.25 : 0.22;
    head.add(mBar);
    mouthBars.push(mBar);
  }

  const armThick = feminine ? 0.86 : 1.08;
  const shoulderX = feminine ? 0.54 : 0.68;
  const leftArm = createIKArm(torso, new THREE.Vector3(-shoulderX, 0.86, 0.02), mats, accentHex, 0.60, 0.56, armThick, true);
  const rightArm = createIKArm(torso, new THREE.Vector3(shoulderX, 0.86, 0.02), mats, accentHex, 0.60, 0.56, armThick, false);

  return {
    name, root, torso, head, jawPivot, mouthBars, chestCore, visor, accentMat,
    leftLeg, rightLeg, leftArm, rightArm, baseY: pos[1], torsoBaseY: hipY + 0.14,
    isSinger, feminine, isRishad
  };
}

// ================= BITE 2: UPRIGHT HIGH-DETAIL WORKING GUITARS (FIXED ORIENTATION!) =================
// Right-handed posture: body at RIGHT (+x, lower), neck angled UP-LEFT (-x, +y), strings + pickups facing audience (+z)!
export function createDetailedGuitar(parentTorso, mats, {
  isBass = false, bodyHex = 0xe81c4f, accentHex = 0x00f4ff
}) {
  const g = new THREE.Group();
  // Proper upright angle: neck points UP-LEFT (+0.28 rad Z tilt!), body rests cleanly across right hip/chest
  g.position.set(0.06, 0.38, 0.44);
  g.rotation.set(0.08, isBass ? -0.10 : 0.12, -0.32); // Negative Z rotates -X (neck) UPWARD and +X (body) DOWNWARD!
  parentTorso.add(g);

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, metalness: 0.68, roughness: 0.18 });
  const woodNeckMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, metalness: 0.22, roughness: 0.48 });
  const fretWireMat = mats.brightChrome;
  const pickGuardMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, metalness: 0.35, roughness: 0.25 });

  if (!isBass) {
    // Detailed Double-Cutaway Strat / Modern Rock Body (upright!)
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.085), bodyMat);
    mainBody.position.set(0.24, 0, 0);
    g.add(mainBody);
    // Upper horn (top-left toward neck) & lower cutaway horn
    const hornTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.082), bodyMat);
    hornTop.position.set(-0.08, 0.17, 0); hornTop.rotation.z = -0.22; g.add(hornTop);
    const hornBot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.082), bodyMat);
    hornBot.position.set(-0.04, -0.17, 0); hornBot.rotation.z = 0.26; g.add(hornBot);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.015), pickGuardMat);
    guard.position.set(0.20, -0.02, 0.048); g.add(guard);
  } else {
    // Detailed 4-String Long-Scale Precision/Jazz Bass Body (upright!)
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.48, 0.092), bodyMat);
    bBody.position.set(0.26, 0, 0); g.add(bBody);
    const bHornTop = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.13, 0.088), bodyMat);
    bHornTop.position.set(-0.10, 0.18, 0); bHornTop.rotation.z = -0.18; g.add(bHornTop);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.30, 0.015), mats.slatePlate);
    guard.position.set(0.22, -0.03, 0.052); g.add(guard);
  }

  // Dual Humbucker Pickups + Chrome Bridge + Volume/Tone Knobs
  [0.08, 0.24].forEach((px) => {
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.19, 0.03), mats.carbonFrame);
    pu.position.set(px, 0, 0.058); g.add(pu);
    const coils = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.16, 0.035), mats.brightChrome);
    coils.position.set(px, 0, 0.060); g.add(coils);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.21, 0.035), mats.brightChrome);
  bridge.position.set(0.42, 0, 0.058); g.add(bridge);
  // 3 Chrome Control Knobs on lower edge
  [0.18, 0.28, 0.38].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.032, 12), mats.brightChrome);
    knob.rotation.x = Math.PI * 0.5;
    knob.position.set(kx, -0.16, 0.058);
    g.add(knob);
  });

  // Neck + 18 Visible Frets + Headstock + Tuning Pegs (pointing UP-LEFT!)
  const neckLen = isBass ? 1.38 : 1.18;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(neckLen, isBass ? 0.115 : 0.102, 0.058), woodNeckMat);
  neck.position.set(-neckLen * 0.5 - 0.06, 0, 0.01);
  g.add(neck);
  for (let fi = 0; fi < 16; fi++) {
    const fx = -0.10 - fi * (neckLen / 17);
    const fret = new THREE.Mesh(new THREE.BoxGeometry(0.008, isBass ? 0.112 : 0.098, 0.012), fretWireMat);
    fret.position.set(fx, 0, 0.042);
    g.add(fret);
  }

  const headX = -neckLen - 0.18;
  const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.054), bodyMat);
  headstock.position.set(headX, 0.025, 0.01);
  headstock.rotation.z = -0.08;
  g.add(headstock);

  const strCount = isBass ? 4 : 6;
  // Individual Chrome Tuning Pegs along the TOP edge of the headstock!
  for (let ti = 0; ti < strCount; ti++) {
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.075, 8), mats.brightChrome);
    peg.position.set(headX + 0.09 - ti * (0.22 / strCount), 0.125, 0.01);
    g.add(peg);
  }

  // Working Individual Metallic Strings spanning from Bridge to Headstock (vibrate & glow when played!)
  const strings = [];
  const strLen = 0.42 - (headX + 0.08);
  const strMidX = (0.42 + headX + 0.08) * 0.5;
  for (let si = 0; si < strCount; si++) {
    const sy = ((si / (strCount - 1)) - 0.5) * (isBass ? 0.085 : 0.076);
    const r = (isBass ? 0.0065 : 0.0038) + (strCount - 1 - si) * 0.0005;
    const sMat = new THREE.MeshStandardMaterial({
      color: 0xeef6ff, emissive: accentHex, emissiveIntensity: 0.15, metalness: 0.92, roughness: 0.18
    });
    const sMesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, strLen, 6), sMat);
    sMesh.rotation.z = Math.PI * 0.5;
    sMesh.position.set(strMidX, sy, 0.068);
    g.add(sMesh);
    strings.push({ mesh: sMesh, baseY: sy, mat: sMat });
  }

  const fretGlow = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.075), makeGlowMat(accentHex, 2.2));
  fretGlow.position.set(-0.68, 0, 0.03);
  g.add(fretGlow);

  const fretAnchor = new THREE.Object3D();
  fretAnchor.position.set(-0.68, -0.02, 0.09); g.add(fretAnchor);
  const strumAnchor = new THREE.Object3D();
  strumAnchor.position.set(0.18, 0.0, 0.12); g.add(strumAnchor);

  return { group: g, strings, fretGlow, fretAnchor, strumAnchor };
}

// ================= BITE 3: RISHAD SHAFI GUINNESS-RECORD 12+ PIECE DRUM KIT =================
export function createRishadDrumKit(scene, mats, basePos = new THREE.Vector3(0, 0.45, -1.75)) {
  const kit = new THREE.Group();
  kit.position.copy(basePos);
  scene.add(kit);

  const shellMat = new THREE.MeshStandardMaterial({ color: 0xe64d12, metalness: 0.72, roughness: 0.20 });
  const goldShellMat = new THREE.MeshStandardMaterial({ color: 0xd89624, metalness: 0.80, roughness: 0.22 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.42 });
  const glowOrange = makeGlowMat(0xff9422, 1.8);

  // Sweeping Chrome Horseshoe Rack
  const rackArc = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.032, 10, 32, Math.PI * 1.15), mats.brightChrome);
  rackArc.rotation.x = Math.PI * 0.5;
  rackArc.rotation.z = -Math.PI * 0.075;
  rackArc.position.set(0, 1.08, -0.15);
  kit.add(rackArc);
  [-1.42, -0.82, 0.82, 1.42].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.15, 8), mats.brightChrome);
    leg.position.set(px, 0.57, px === -1.42 || px === 1.42 ? -0.35 : 0.42);
    kit.add(leg);
  });

  // 1 & 2. TWIN GIANT 24" BASS DRUMS + Patented "Zmey Gorynych" Dual Foot Pedals!
  const kicks = [], kickRings = [], pedals = [];
  [-0.56, 0.56].forEach((kx, idx) => {
    const kd = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.62, 24), shellMat);
    kd.rotation.x = Math.PI * 0.5;
    kd.position.set(kx, 0.54, 0.28);
    kit.add(kd);
    const kr = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.038, 10, 24), glowOrange.clone());
    kr.position.set(kx, 0.54, 0.60);
    kit.add(kr);
    // Articulated Foot Pedal + Beater (Camera zooms right onto this!)
    const pedalPivot = new THREE.Group();
    pedalPivot.position.set(kx * 0.65, 0.06, -0.12);
    kit.add(pedalPivot);
    const footplate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.34), mats.brightChrome);
    footplate.position.set(0, 0.04, -0.12);
    footplate.rotation.x = 0.22;
    pedalPivot.add(footplate);
    const beater = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), mats.brightChrome);
    beater.position.set(0, 0.22, 0.04);
    beater.rotation.x = -0.30;
    pedalPivot.add(beater);
    const beaterHead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), headMat);
    beaterHead.position.set(0, 0.38, 0.14);
    pedalPivot.add(beaterHead);

    kicks.push(kd); kickRings.push(kr); pedals.push(pedalPivot);
  });

  // 3 & 4. Primary Snare + Side Piccolo Snare
  const snare1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.17, 20), headMat);
  snare1.position.set(-0.34, 0.86, -0.28); kit.add(snare1);
  const snareRim = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.018, 8, 20), mats.brightChrome);
  snareRim.rotation.x = Math.PI * 0.5; snareRim.position.set(-0.34, 0.945, -0.28); kit.add(snareRim);

  const snare2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.12, 18), goldShellMat);
  snare2.position.set(-0.88, 0.92, -0.34); kit.add(snare2);

  // 5..10. SIX GRADUATED CONCERT RACK TOMS in a sweeping arc!
  const rackToms = [];
  const tomSpecs = [
    { x: -1.06, y: 1.18, z: -0.02, r: 0.16, h: 0.18 },
    { x: -0.68, y: 1.24, z:  0.18, r: 0.18, h: 0.20 },
    { x: -0.24, y: 1.28, z:  0.28, r: 0.20, h: 0.22 },
    { x:  0.24, y: 1.28, z:  0.28, r: 0.22, h: 0.24 },
    { x:  0.68, y: 1.24, z:  0.18, r: 0.24, h: 0.26 },
    { x:  1.06, y: 1.18, z: -0.02, r: 0.26, h: 0.28 }
  ];
  tomSpecs.forEach((ts) => {
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(ts.r, ts.r, ts.h, 18), shellMat);
    tm.position.set(ts.x, ts.y, ts.z);
    tm.rotation.x = -0.32;
    kit.add(tm);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(ts.r * 0.96, ts.r * 0.96, 0.02, 18), headMat);
    th.position.set(ts.x, ts.y + ts.h * 0.48, ts.z - 0.03);
    th.rotation.x = -0.32;
    kit.add(th);
    rackToms.push({ mesh: tm, worldTarget: new THREE.Vector3(basePos.x + ts.x, basePos.y + ts.y + 0.18, basePos.z + ts.z) });
  });

  // 11 & 12. Dual Deep Floor Toms + Turkmen Brass Darbukas!
  const floorTomR = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.48, 18), shellMat);
  floorTomR.position.set(0.96, 0.78, -0.38); kit.add(floorTomR);
  const floorTomL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 18), shellMat);
  floorTomL.position.set(-1.18, 0.76, -0.46); kit.add(floorTomL);
  // Turkmen Brass Darbuka Goblet Drums (Rishad Shafi signature ethnic percussion!)
  [-1.34, 1.34].forEach((dx) => {
    const darb = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.08, 0.36, 16), mats.brassMat);
    darb.position.set(dx, 1.02, -0.18); kit.add(darb);
  });

  // Sweeping Cymbal & Gong Array (Hi-Hat + 4 Crashes/Ride/China + Rear Brass Gong!)
  const cymbals = [];
  const cymSpecs = [
    { x: -1.12, y: 1.38, z: -0.28, r: 0.28, rz:  0.04, name: 'hihat' },
    { x: -1.26, y: 1.66, z:  0.04, r: 0.38, rz:  0.18, name: 'crashL' },
    { x: -0.48, y: 1.72, z:  0.34, r: 0.30, rz:  0.10, name: 'splash' },
    { x:  0.48, y: 1.72, z:  0.34, r: 0.34, rz: -0.10, name: 'crashMid' },
    { x:  1.24, y: 1.66, z:  0.02, r: 0.44, rz: -0.18, name: 'crashR' },
    { x:  1.12, y: 1.38, z: -0.32, r: 0.38, rz: -0.14, name: 'ride' }
  ];
  cymSpecs.forEach((cs) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, cs.y - 0.1, 8), mats.brightChrome);
    stand.position.set(cs.x, cs.y * 0.5, cs.z); kit.add(stand);
    const cym = new THREE.Mesh(new THREE.CylinderGeometry(cs.r, cs.r, 0.022, 22), mats.cymbalMat);
    cym.position.set(cs.x, cs.y, cs.z);
    cym.rotation.z = cs.rz;
    kit.add(cym);
    cymbals.push({ mesh: cym, baseY: cs.y, baseRz: cs.rz, worldTarget: new THREE.Vector3(basePos.x + cs.x, basePos.y + cs.y + 0.06, basePos.z + cs.z) });
  });

  // Giant Rear Brass Gong (Guinness showcase centerpiece!)
  const gongStand = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.03, 8, 28, Math.PI), mats.brightChrome);
  gongStand.position.set(0, 1.35, -1.18); kit.add(gongStand);
  const gong = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 28), mats.brassMat);
  gong.rotation.x = Math.PI * 0.5;
  gong.position.set(0, 1.68, -1.18); kit.add(gong);

  return {
    kit, kicks, kickRings, pedals, rackToms, cymbals, gong,
    snareTarget: new THREE.Vector3(basePos.x - 0.34, basePos.y + 1.02, basePos.z - 0.28),
    snare2Target: new THREE.Vector3(basePos.x - 0.88, basePos.y + 1.06, basePos.z - 0.34),
    floorTarget: new THREE.Vector3(basePos.x + 0.96, basePos.y + 1.08, basePos.z - 0.38),
    pedalWorldPos: new THREE.Vector3(basePos.x + 0.36, basePos.y + 0.22, basePos.z - 0.12)
  };
}
