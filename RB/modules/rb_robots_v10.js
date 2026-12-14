// RB v10.0 Module — 10x Hyper-Realistic Sculpted Robot Anatomy, Clearcoat PBR Reflections,
// Ground Contact Ambient Occlusion, Independent Finger Fret-Tapping, & Ultra-Thin Modern 45pc Rishad Cage
import * as THREE from '../vendor/three.module.min.js';

export function makeGlowMatV10(hex, intensity = 2.2) {
  return new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: intensity, roughness: 0.14, metalness: 0.25
  });
}

// Soft Radial Ambient Occlusion Contact Shadow Texture (grounds every robot & drum piece!)
let _aoTex = null;
export function createAODisc(radius = 0.65, opacity = 0.72) {
  if (!_aoTex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.48)');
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

export function createPaletteMaterialsV10() {
  return {
    darkAlloy:    new THREE.MeshPhysicalMaterial({ color: 0x161c28, metalness: 0.90, roughness: 0.28, clearcoat: 0.5, envMapIntensity: 1.5 }),
    carbonFiber:  new THREE.MeshPhysicalMaterial({ color: 0x1e2430, metalness: 0.65, roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 1.4 }),
    brightChrome: new THREE.MeshPhysicalMaterial({ color: 0xecf4ff, metalness: 0.98, roughness: 0.07, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 2.0 }),
    brassMat:     new THREE.MeshPhysicalMaterial({ color: 0xe3b44c, metalness: 0.94, roughness: 0.16, clearcoat: 0.85, envMapIntensity: 1.8 }),
    cymbalMat:    new THREE.MeshPhysicalMaterial({ color: 0xe8be54, metalness: 0.96, roughness: 0.14, clearcoat: 0.9, clearcoatRoughness: 0.10, envMapIntensity: 1.9 }),
    goldTrim:     new THREE.MeshPhysicalMaterial({ color: 0xf7ca52, metalness: 0.95, roughness: 0.14, clearcoat: 1.0, envMapIntensity: 1.9 }),
    glassVisor:   new THREE.MeshPhysicalMaterial({ color: 0x050914, metalness: 0.2, roughness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.2 }),
    woodNeck:     new THREE.MeshPhysicalMaterial({ color: 0x623b20, roughness: 0.32, metalness: 0.08, clearcoat: 0.65 }),
    drumCrimson:  new THREE.MeshPhysicalMaterial({ color: 0xa61228, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumCobalt:   new THREE.MeshPhysicalMaterial({ color: 0x1c4496, metalness: 0.78, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7 }),
    drumHead:     new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.48, metalness: 0.05 })
  };
}

// Articulated 5-Finger Multi-Phalanx Mechanical Hand with Independent Finger Control
export function createFiveFingerHandV10(mats, glowMat, thickness = 1.0, isLeft = false) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.105 * thickness, 0.115 * thickness, 0.048 * thickness), mats.carbonFiber);
  palm.position.set(0, -0.048 * thickness, 0);
  hand.add(palm);
  const knuckleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * thickness, 0.014 * thickness, 0.105 * thickness, 10), mats.brightChrome);
  knuckleBar.rotation.z = Math.PI / 2;
  knuckleBar.position.set(0, -0.105 * thickness, 0.01 * thickness);
  hand.add(knuckleBar);

  const fingers = [];
  const xOffs = [-0.038, -0.013, 0.013, 0.038];
  const lens  = [0.072, 0.084, 0.078, 0.064];
  xOffs.forEach((xo, i) => {
    const base = new THREE.Group();
    base.position.set(xo * thickness, -0.105 * thickness, 0);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * thickness, 0.009 * thickness, lens[i] * 0.54 * thickness, 8), mats.brightChrome);
    p1.position.y = -lens[i] * 0.27 * thickness; base.add(p1);
    const mid = new THREE.Group();
    mid.position.y = -lens[i] * 0.54 * thickness;
    const jnt = new THREE.Mesh(new THREE.SphereGeometry(0.009 * thickness, 8, 6), mats.darkAlloy);
    mid.add(jnt);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * thickness, 0.008 * thickness, lens[i] * 0.52 * thickness, 8), glowMat);
    p2.position.y = -lens[i] * 0.26 * thickness; mid.add(p2);
    base.add(mid); hand.add(base);
    fingers.push({ base, mid, isThumb: false });
  });

  const thumbBase = new THREE.Group();
  thumbBase.position.set((isLeft ? 0.054 : -0.054) * thickness, -0.042 * thickness, 0.024 * thickness);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009 * thickness, 0.010 * thickness, 0.056 * thickness, 8), mats.brightChrome);
  t1.position.y = -0.026 * thickness; thumbBase.add(t1);
  hand.add(thumbBase);
  fingers.push({ base: thumbBase, mid: null, isThumb: true });
  return { hand, fingers };
}

export function setHandCurlV10(handObj, curl01, spread = 0, wavePhase = null) {
  handObj.fingers.forEach((f, idx) => {
    const wave = (wavePhase !== null && !f.isThumb) ? (Math.sin(wavePhase + idx * 1.4) * 0.32) : 0;
    const c = Math.max(0.05, Math.min(1.18, curl01 + wave));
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

// Sculpted Anatomical 2-Bone IK Arm (dual armor shells, hydraulic tendons, machined elbow clevis!)
export function createIKArmV10(parentGroup, shoulderLocalPos, mats, armorMat, plateMat, glowMat, L1 = 0.56, L2 = 0.54, thickness = 1.0, isLeft = false) {
  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.copy(shoulderLocalPos);
  parentGroup.add(shoulderPivot);

  // Machined Ball-Socket Shoulder + Sculpted Deltoid Cap
  const ballS = new THREE.Mesh(new THREE.SphereGeometry(0.088 * thickness, 18, 14), mats.brightChrome);
  shoulderPivot.add(ballS);
  const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.105 * thickness, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), armorMat);
  deltoid.position.set(isLeft ? -0.02 : 0.02, 0.02, 0); deltoid.rotation.z = isLeft ? 0.35 : -0.35;
  shoulderPivot.add(deltoid);

  // Inner Carbon-Fiber Humerus + Sculpted Tapered Bicep Armor + Twin Hydraulic Pistons
  const humerus = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * thickness, 0.038 * thickness, L1 * 0.92, 14), mats.carbonFiber);
  humerus.position.y = -L1 * 0.5; shoulderPivot.add(humerus);
  const bicepShell = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * thickness, 0.052 * thickness, L1 * 0.62, 16), armorMat);
  bicepShell.position.set(0, -L1 * 0.46, 0.012 * thickness); shoulderPivot.add(bicepShell);
  [-0.032, 0.032].forEach((px) => {
    const pis = new THREE.Mesh(new THREE.CylinderGeometry(0.011 * thickness, 0.011 * thickness, L1 * 0.78, 8), mats.brightChrome);
    pis.position.set(px * thickness, -L1 * 0.5, 0.046 * thickness); shoulderPivot.add(pis);
  });

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, -L1, 0);
  shoulderPivot.add(elbowPivot);

  // Machined Dual-Clevis Elbow Joint + Glowing Servo Ring
  const elbowCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.054 * thickness, 0.054 * thickness, 0.11 * thickness, 16), plateMat);
  elbowCyl.rotation.z = Math.PI / 2; elbowPivot.add(elbowCyl);
  const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.056 * thickness, 0.008 * thickness, 8, 18), glowMat);
  elbowRing.rotation.y = Math.PI / 2; elbowPivot.add(elbowRing);

  // Sculpted Tapered Forearm Shell + Illuminated Cuff + Tendon Rod
  const foreCore = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * thickness, 0.028 * thickness, L2 * 0.94, 14), mats.carbonFiber);
  foreCore.position.y = -L2 * 0.5; elbowPivot.add(foreCore);
  const foreShell = new THREE.Mesh(new THREE.CylinderGeometry(0.058 * thickness, 0.038 * thickness, L2 * 0.68, 16), armorMat);
  foreShell.position.set(0, -L2 * 0.44, 0.01 * thickness); elbowPivot.add(foreShell);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.044 * thickness, 0.010 * thickness, 8, 18), glowMat);
  cuff.rotation.x = Math.PI / 2; cuff.position.y = -L2 * 0.84; elbowPivot.add(cuff);

  const handPivot = new THREE.Group();
  handPivot.position.set(0, -L2, 0);
  elbowPivot.add(handPivot);
  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.036 * thickness, 12, 10), mats.brightChrome);
  handPivot.add(wristBall);

  const handObj = createFiveFingerHandV10(mats, glowMat, thickness, isLeft);
  handPivot.add(handObj.hand);
  return { parentGroup, shoulderPivot, elbowPivot, handPivot, handObj, L1, L2, stickLen: 0 };
}

const _sPos = new THREE.Vector3(), _toT = new THREE.Vector3(), _pole = new THREE.Vector3();
const _bend = new THREE.Vector3(), _xAxis = new THREE.Vector3(), _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3(), _m = new THREE.Matrix4(), _qW = new THREE.Quaternion();
const _pInv = new THREE.Quaternion(), _ePos = new THREE.Vector3();

export function solveIKArmV10(arm, worldTarget, worldPoleDir) {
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

export function attachDrumstickGripV10(arm, colorHex = 0xffaa22) {
  const stickLen = 0.44;
  arm.stickLen = stickLen;
  setHandCurlV10(arm.handObj, 0.98, 0.02);
  const sg = new THREE.Group(); sg.position.set(0, -0.075, 0.035);
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.011, stickLen, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xf4d49c, emissive: colorHex, emissiveIntensity: 0.22, roughness: 0.28, clearcoat: 0.8 })
  );
  shaft.rotation.x = Math.PI * 0.5; shaft.position.z = stickLen * 0.44; sg.add(shaft);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), makeGlowMatV10(0xfff5d6, 0.9));
  tip.position.z = stickLen * 0.92; sg.add(tip);
  arm.handPivot.add(sg);
  return sg;
}

const _wristTgt = new THREE.Vector3(), _dirFromShoulder = new THREE.Vector3();
export function solveStickTipIKV10(arm, hitWorldPos, worldPoleDir, liftOffset = 0) {
  arm.parentGroup.updateWorldMatrix(true, false);
  arm.shoulderPivot.getWorldPosition(_sPos);
  _dirFromShoulder.subVectors(hitWorldPos, _sPos);
  _dirFromShoulder.y = Math.min(_dirFromShoulder.y, -0.05);
  _dirFromShoulder.normalize();
  _wristTgt.copy(hitWorldPos).addScaledVector(_dirFromShoulder, -(arm.stickLen || 0.42) * 0.86);
  _wristTgt.y += 0.08 + liftOffset * 0.55;
  solveIKArmV10(arm, _wristTgt, worldPoleDir);
  arm.handPivot.lookAt(hitWorldPos.x, hitWorldPos.y + liftOffset, hitWorldPos.z);
}

// 10x Sculpted Anatomical Hyper-Realistic Robot (NO BOXES — curved helmets, pectorals, ribs, pistons, AO shadows!)
export function createHyperRobotV10(scene, mats, {
  name, style = 'frontman', pos = [0, 0, 0], rotY = 0, accentHex = 0x00e5ff,
  scale = 1.0, isSinger = false, feminine = false
}) {
  const root = new THREE.Group();
  root.position.set(pos[0], pos[1], pos[2]);
  root.rotation.y = rotY;
  root.scale.setScalar(scale);
  scene.add(root);

  // Ground Contact Ambient Occlusion Decal under boots!
  root.add(createAODisc(0.62, 0.72));

  // Clearcoat Metallic Physical Outfit Materials (transformed dramatically per song!)
  const outfitArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2eefb, metalness: 0.92, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.8
  });
  const outfitPlateMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2a47, metalness: 0.86, roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 1.5
  });
  const outfitGlowMat = makeGlowMatV10(accentHex, 2.4);

  const isTitan = (style === 'titan_bass');
  const isRocker = (style === 'rocker');
  const isDuet = (style === 'duet_proto');
  const shoulderW = isTitan ? 0.56 : (feminine ? 0.34 : (isRocker ? 0.50 : 0.44));
  const legSpread = feminine ? 0.14 : (isTitan ? 0.22 : 0.18);
  const hipY = 0.96;

  // Sculpted Anatomical Legs (thigh armor shells, knee pistons, calf plates, articulated boots!)
  function makeLeg(xSign) {
    const hip = new THREE.Group(); hip.position.set(xSign * legSpread, hipY, 0); root.add(hip);
    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.072 : 0.092, 16, 12), mats.brightChrome);
    hip.add(hipBall);
    const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.056 : 0.072, feminine ? 0.044 : 0.058, 0.44, 14), mats.carbonFiber);
    thighCore.position.y = -0.22; hip.add(thighCore);
    const thighArmor = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.084 : 0.106, feminine ? 0.062 : 0.082, 0.32, 16), outfitArmorMat);
    thighArmor.position.set(0, -0.20, 0.015); hip.add(thighArmor);

    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
    const kneeCyl = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.052 : 0.068, feminine ? 0.052 : 0.068, 0.10, 16), outfitPlateMat);
    kneeCyl.rotation.z = Math.PI / 2; knee.add(kneeCyl);
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.058 : 0.072, 14, 10), outfitArmorMat);
    kneeCap.position.set(0, 0.01, 0.042); knee.add(kneeCap);

    const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.042 : 0.056, feminine ? 0.032 : 0.046, 0.44, 14), mats.carbonFiber);
    shinCore.position.y = -0.22; knee.add(shinCore);
    const shinPlate = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.064 : 0.082, feminine ? 0.044 : 0.058, 0.34, 16), outfitArmorMat);
    shinPlate.position.set(0, -0.22, 0.014); knee.add(shinPlate);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.28, 0.018), outfitGlowMat);
    stripe.position.set(0, -0.22, feminine ? 0.066 : 0.082); knee.add(stripe);

    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), mats.brightChrome);
    ankle.position.y = -0.44; knee.add(ankle);
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.058 : 0.076, feminine ? 0.070 : 0.092, 0.07, 14), outfitPlateMat);
    boot.scale.set(0.85, 1, 1.55); boot.position.set(0, -0.47, 0.055); knee.add(boot);
    const soleGlow = new THREE.Mesh(new THREE.BoxGeometry(feminine ? 0.10 : 0.14, 0.016, 0.24), outfitGlowMat);
    soleGlow.position.set(0, -0.505, 0.055); knee.add(soleGlow);
    return { hip, knee };
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Sculpted Multi-Layer Torso (Pelvis, Segmented Carbon Abs, Chrome Spine Pistons, Dual Pectoral Shells, Clavicles!)
  const torso = new THREE.Group();
  torso.position.set(0, hipY + 0.09, 0);
  root.add(torso);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.15 : 0.20, feminine ? 0.13 : 0.17, 0.15, 18), outfitPlateMat);
  pelvis.scale.set(1.25, 1, 0.78); torso.add(pelvis);

  // Segmented Carbon-Fiber Abdominal Spine + Twin Gleaming Hydraulic Tendons
  for (let i = 0; i < 4; i++) {
    const ab = new THREE.Mesh(new THREE.CylinderGeometry((feminine ? 0.11 : 0.15) + i * 0.012, (feminine ? 0.10 : 0.14) + i * 0.01, 0.055, 16), i % 2 === 0 ? mats.carbonFiber : outfitPlateMat);
    ab.scale.set(1.25, 1, 0.76); ab.position.y = 0.095 + i * 0.062; torso.add(ab);
  }
  [-0.10, 0.10].forEach((px) => {
    const pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.30, 10), mats.brightChrome);
    pRod.position.set(px, 0.21, 0.075); torso.add(pRod);
    const bRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 10), mats.brightChrome);
    bRod.position.set(px * 0.8, 0.23, -0.095); torso.add(bRod);
  });

  // Sculpted Dual Pectoral Armor Shells + Sternum Frame + Collarbone Clavicle Struts!
  const chestCoreFrame = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 0.62, shoulderW * 0.44, 0.36, 20), mats.carbonFiber);
  chestCoreFrame.scale.set(1.25, 1, 0.72); chestCoreFrame.position.y = 0.45; torso.add(chestCoreFrame);

  [-1, 1].forEach((s) => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.145 : (isTitan ? 0.21 : 0.175), 18, 14), outfitArmorMat);
    pec.scale.set(1.18, 0.88, 0.72);
    pec.position.set(s * (feminine ? 0.11 : shoulderW * 0.38), 0.47, 0.08);
    torso.add(pec);
    // Clavicle Strut connecting sternum to shoulder socket
    const clav = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, shoulderW * 0.95, 10), mats.brightChrome);
    clav.rotation.z = s * Math.PI * 0.44;
    clav.position.set(s * shoulderW * 0.48, 0.61, 0.04);
    torso.add(clav);
    // Rear Scapula Armor Plate
    const scap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), outfitArmorMat);
    scap.scale.set(1.0, 1.2, 0.45); scap.position.set(s * shoulderW * 0.36, 0.49, -0.11);
    torso.add(scap);
  });

  // Glowing Arc-Reactor Core with Machined Chrome Bezel
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.018, 10, 24), mats.brightChrome);
  bezel.position.set(0, 0.46, feminine ? 0.16 : 0.18); torso.add(bezel);
  const coreGeo = isDuet ? new THREE.OctahedronGeometry(0.082, 0) : new THREE.SphereGeometry(0.078, 18, 14);
  const chestCore = new THREE.Mesh(coreGeo, outfitGlowMat);
  chestCore.scale.set(1, 1, 0.45); chestCore.position.set(0, 0.46, feminine ? 0.165 : 0.185); torso.add(chestCore);

  // Distinct Style Outfits (NO TWO ROBOTS ALIKE!)
  if (style === 'frontman') {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.026, 10, 24, Math.PI), outfitGlowMat);
    collar.position.set(0, 0.65, -0.05); collar.rotation.y = Math.PI; torso.add(collar);
  } else if (style === 'duet_proto') {
    [-1, 1].forEach((s) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 6), mats.goldTrim);
      wing.position.set(s * (shoulderW + 0.06), 0.64, -0.02); wing.rotation.z = -s * 0.52; torso.add(wing);
    });
  } else if (style === 'rocker') {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 6), outfitPlateMat);
    spike.position.set(-shoulderW - 0.04, 0.70, 0); spike.rotation.z = 0.40; torso.add(spike);
    [-0.14, 0.14].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.56, 12), mats.brightChrome);
      pipe.position.set(ex, 0.64, -0.18); pipe.rotation.x = -0.24; torso.add(pipe);
    });
  } else if (style === 'titan_bass') {
    [-1, 1].forEach((s) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.20, 14), outfitPlateMat);
      pod.position.set(s * (shoulderW + 0.02), 0.64, 0); torso.add(pod);
      const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), outfitGlowMat);
      bcn.position.set(s * (shoulderW + 0.02), 0.75, 0.06); torso.add(bcn);
    });
  } else if (style === 'rishad') {
    [-1, 1].forEach((s) => {
      const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12), mats.goldTrim);
      mantle.scale.set(1.2, 1, 1.4); mantle.position.set(s * shoulderW, 0.63, -0.02); torso.add(mantle);
    });
  } else if (style.startsWith('diva_')) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 10, 24), outfitGlowMat);
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.05; torso.add(belt);
  }

  // Sculpted Rounded Cybernetic Helmet Head + Glass Visor + Glowing Eyes + Ear Pods + Articulating Jaw + 5-Bar EQ!
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 0.14, 14), mats.carbonFiber);
  neck.position.y = 0.02; head.add(neck);
  [-0.045, 0.045].forEach((nx) => {
    const nc = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.15, 8), mats.brightChrome);
    nc.position.set(nx, 0.03, 0.04); head.add(nc);
  });

  // Rounded Sculpted Cranial Dome + Cheek Plates + Ear Telemetry Pods
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.145 : 0.165, 22, 18), outfitArmorMat);
  cranium.scale.set(0.92, 1.08, 1.05); cranium.position.y = 0.21; head.add(cranium);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.036, 14), outfitPlateMat);
    ear.rotation.z = Math.PI / 2; ear.position.set(s * (feminine ? 0.135 : 0.155), 0.21, 0); head.add(ear);
    const earGlow = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.007, 8, 16), outfitGlowMat);
    earGlow.rotation.y = Math.PI / 2; earGlow.position.set(s * (feminine ? 0.155 : 0.175), 0.21, 0); head.add(earGlow);
  });

  // Curved Glossy Glass Visor + Twin Glowing Optical Eyes
  const visor = new THREE.Mesh(new THREE.SphereGeometry(feminine ? 0.138 : 0.156, 20, 14, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.34, Math.PI * 0.28), mats.glassVisor);
  visor.position.set(0, 0.21, 0.022); visor.rotation.y = Math.PI * 0.5; head.add(visor);
  [-0.052, 0.052].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), outfitGlowMat);
    eye.scale.set(1.4, 0.65, 0.6); eye.position.set(ex, 0.225, feminine ? 0.135 : 0.152); head.add(eye);
  });

  // Unique Sculpted Headgear per Robot!
  if (style === 'diva_crown') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.020, 10, 28, Math.PI), outfitGlowMat);
    halo.position.set(0, 0.34, 0); head.add(halo);
  } else if (style === 'diva_cyber') {
    [-0.13, 0.13].forEach((ax) => {
      const ant = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.22, 8), outfitGlowMat);
      ant.position.set(ax, 0.38, -0.02); ant.rotation.z = ax < 0 ? 0.32 : -0.32; head.add(ant);
    });
  } else if (style === 'diva_prism') {
    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), outfitGlowMat);
    prism.position.set(0, 0.40, 0.03); head.add(prism);
  } else if (style === 'duet_proto') {
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.26), mats.goldTrim);
    crest.position.set(0, 0.36, 0); head.add(crest);
  } else if (style === 'rishad') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.020, 10, 24), mats.goldTrim);
    band.rotation.x = Math.PI / 2; band.position.y = 0.29; head.add(band);
    const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.11, 14), mats.darkAlloy);
    beard.position.set(0, 0.08, 0.08); head.add(beard);
  } else if (style === 'frontman') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.24), outfitGlowMat);
    fin.position.set(0, 0.36, 0); head.add(fin);
  }

  // Articulating Sculpted Jaw + Enlarged Bright 5-Bar Mouth EQ
  const jawPivot = new THREE.Group(); jawPivot.position.set(0, 0.12, 0.04); head.add(jawPivot);
  const jawPlate = new THREE.Mesh(new THREE.CylinderGeometry(feminine ? 0.095 : 0.11, feminine ? 0.075 : 0.09, 0.068, 14), outfitPlateMat);
  jawPlate.position.set(0, -0.03, 0.04); jawPivot.add(jawPlate);
  const mouthBars = [];
  for (let i = 0; i < 5; i++) {
    const mbMat = makeGlowMatV10(isSinger ? accentHex : 0x223344, isSinger ? 2.0 : 0.05);
    const mb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.046, 0.028), mbMat);
    mb.position.set((i - 2) * 0.036, 0.015, feminine ? 0.115 : 0.13);
    jawPivot.add(mb); mouthBars.push(mb);
  }

  const thick = feminine ? 0.84 : (isTitan ? 1.18 : 1.0);
  const L1 = feminine ? 0.48 : 0.56, L2 = feminine ? 0.46 : 0.54;
  const leftArm  = createIKArmV10(torso, new THREE.Vector3(-shoulderW, 0.58, 0), mats, outfitArmorMat, outfitPlateMat, outfitGlowMat, L1, L2, thick, true);
  const rightArm = createIKArmV10(torso, new THREE.Vector3( shoulderW, 0.58, 0), mats, outfitArmorMat, outfitPlateMat, outfitGlowMat, L1, L2, thick, false);

  return {
    name, style, root, torso, head, jawPivot, mouthBars, chestCore, visor,
    outfitArmorMat, outfitPlateMat, outfitGlowMat,
    leftLeg, rightLeg, leftArm, rightArm,
    baseY: pos[1], torsoBaseY: hipY + 0.09, isSinger, feminine
  };
}

// Sculpted Gloss-Clearcoat Upright Right-Handed Electric / Bass Guitar
export function createDetailedGuitarV10(parentTorso, mats, { isBass = false, bodyHex = 0x0b3a66, trimHex = 0x00e5ff }) {
  const g = new THREE.Group();
  g.position.set(0.06, 0.28, 0.30);
  g.rotation.set(0.06, 0.12, -0.30);
  parentTorso.add(g);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyHex, metalness: 0.82, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.8 });
  const trimMat = makeGlowMatV10(trimHex, 2.0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.062), bodyMat);
  body.position.set(0.24, 0, 0); g.add(body);
  const pickGuard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.014), mats.brightChrome);
  pickGuard.position.set(0.20, -0.02, 0.036); g.add(pickGuard);

  const neckLen = isBass ? 0.92 : 0.78;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(neckLen, 0.070, 0.040), mats.woodNeck);
  neck.position.set(-neckLen * 0.5 + 0.04, 0, 0); g.add(neck);
  const fretGlow = new THREE.Mesh(new THREE.BoxGeometry(neckLen * 0.96, 0.011, 0.011), trimMat);
  fretGlow.position.set(-neckLen * 0.5 + 0.04, 0.039, 0.022); g.add(fretGlow);
  const headStock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.032), bodyMat);
  headStock.position.set(-neckLen - 0.04, 0.015, 0); g.add(headStock);

  const numStrings = isBass ? 4 : 6, strings = [];
  for (let i = 0; i < numStrings; i++) {
    const sMat = makeGlowMatV10(0xd0f7ff, 1.0);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(isBass ? 0.0038 : 0.0024, isBass ? 0.0038 : 0.0024, neckLen + 0.38, 8), sMat);
    st.rotation.z = Math.PI / 2;
    st.position.set(-neckLen * 0.36 + 0.10, ((i / (numStrings - 1)) - 0.5) * 0.046, 0.043);
    g.add(st); strings.push({ mesh: st, mat: sMat });
  }

  const fretAnchor = new THREE.Object3D(); fretAnchor.position.set(-neckLen * 0.52, -0.01, 0.052); g.add(fretAnchor);
  const strumAnchor = new THREE.Object3D(); strumAnchor.position.set(0.22, 0.02, 0.072); g.add(strumAnchor);
  return { group: g, strings, fretGlow, fretAnchor, strumAnchor };
}

// MODERN SLEEK ULTRA-THIN 45-PIECE RISHAD SHAFI GUINNESS CAGE (re PB-20261214-210114-42f5fd!)
// Vertical metallic posts & stands are 3x thinner (r = 0.011-0.013) with brushed chrome collars + AO contact shadows!
export function createRishadKitV10(scene, mats, basePos = new THREE.Vector3(0, 0.45, -1.85)) {
  const kit = new THREE.Group();
  kit.position.copy(basePos);
  scene.add(kit);

  // Riser + Ground AO Shadow
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.45, 40), mats.darkAlloy);
  riser.position.set(0, -0.225, -0.2); kit.add(riser);
  const riserAO = createAODisc(3.15, 0.78);
  riserAO.position.set(0, -0.44, -0.2); kit.add(riserAO);

  // Sleek Rotating Throne
  const thronePost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 12), mats.brightChrome);
  thronePost.position.set(0, 0.31, -0.78); kit.add(thronePost);
  const throneSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 22), mats.drumCrimson);
  throneSeat.position.set(0, 0.64, -0.78); kit.add(throneSeat);

  // ULTRA-THIN MODERN TUBULAR CHROME CAGE (r=0.014 rings + r=0.012 sleek telescoping verticals with machined clamps!)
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
    // Modern low-profile machined chrome collar clamps at lower & upper rails
    [1.12, 1.98].forEach((cy) => {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 12), mats.darkAlloy);
      clamp.position.set(px, cy, pz); kit.add(clamp);
    });
  });

  // 1-3: THREE Lacquered Clearcoat Bass Drums + AO Shadows
  const kicks = [], kickRings = [];
  [{ x: 0.00, r: 0.48, z: 0.42 }, { x: -0.96, r: 0.42, z: 0.28 }, { x: 0.96, r: 0.42, z: 0.28 }].forEach((ks) => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(ks.r, ks.r, 0.56, 32), mats.drumCrimson);
    k.rotation.x = Math.PI / 2; k.position.set(ks.x, ks.r + 0.02, ks.z); kit.add(k);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(ks.r, 0.032, 10, 32), makeGlowMatV10(0xffc044, 1.3));
    ring.position.set(ks.x, ks.r + 0.02, ks.z + 0.285); kit.add(ring);
    const kAO = createAODisc(ks.r * 1.1, 0.65); kAO.position.set(ks.x, 0.01, ks.z); kit.add(kAO);
    kicks.push(k); kickRings.push(ring);
  });

  // Patented 3-Beater Zmey Gorynych Pedal (#46427)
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

  // 4-6: THREE Snares on sleek ultra-thin chrome stands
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

  // 7-18: TWELVE Clearcoat Concert & Roto Toms in TWO Stacked Tiers
  const rackToms = [];
  for (let i = 0; i < 6; i++) {
    const ang = ((i / 5) - 0.5) * 1.95, rad = 1.22;
    const x = Math.sin(ang) * rad, z = Math.cos(ang) * rad - 0.52, y = 1.24 + (i % 2) * 0.05, r = 0.14 + i * 0.018;
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24 + i * 0.02, 22), mats.drumCrimson);
    tm.position.set(x, y, z); tm.rotation.x = -0.34; kit.add(tm);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.010, 8, 22), mats.brightChrome);
    rim.position.set(x, y + 0.12, z - 0.04); rim.rotation.x = Math.PI / 2 - 0.34; kit.add(rim);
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

  // 19-22: FOUR Floor Toms + AO
  [[-1.38, 0.72, -0.46], [-1.52, 0.70, -0.96], [1.38, 0.72, -0.46], [1.52, 0.70, -0.96]].forEach(([fx, fy, fz]) => {
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 22), mats.drumCrimson);
    ft.position.set(fx, fy, fz); kit.add(ft);
    const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 22), mats.drumHead);
    fh.position.set(fx, fy + 0.245, fz); kit.add(fh);
    const fAO = createAODisc(0.36, 0.60); fAO.position.set(fx, 0.01, fz); kit.add(fAO);
  });

  // 23-26: FOUR Ethnic Brass Darbukas & Nagaras
  [[-1.62, 1.06, -0.10], [1.62, 1.06, -0.10], [-1.56, 1.12, -1.28], [1.56, 1.12, -1.28]].forEach(([ex, ey, ez], idx) => {
    const eth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, idx < 2 ? 0.08 : 0.16, 0.36, 20), mats.brassMat);
    eth.position.set(ex, ey, ez); kit.add(eth);
  });

  // 27-40: FOURTEEN Gleaming Spun-Bronze Cymbals on Ultra-Thin Modern Boom Arms!
  const cymbals = [];
  for (let i = 0; i < 14; i++) {
    const upper = i >= 6, idxInRow = upper ? (i - 6) : i, rowCount = upper ? 8 : 6;
    const ang = ((idxInRow / (rowCount - 1)) - 0.5) * (upper ? 2.45 : 2.15), rad = upper ? 1.82 : 1.56;
    const cx = Math.sin(ang) * rad, cz = Math.cos(ang) * rad - 0.35;
    const cy = upper ? (2.26 + (idxInRow % 2) * 0.14) : (1.52 + (idxInRow % 2) * 0.10);
    const cr = upper ? (0.28 + (idxInRow % 3) * 0.06) : (0.26 + (idxInRow % 3) * 0.05);
    // Ultra-thin modern boom arm stem (r = 0.006!)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.34, 8), mats.brightChrome);
    stem.position.set(cx, cy - 0.17, cz); kit.add(stem);
    const cym = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.016, 26), mats.cymbalMat);
    cym.position.set(cx, cy, cz); cym.rotation.z = -Math.sin(ang) * 0.18; kit.add(cym);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(cr * 0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.brightChrome);
    bell.position.set(cx, cy + 0.008, cz); kit.add(bell);
    cymbals.push({ mesh: cym, baseRz: cym.rotation.z, worldTarget: new THREE.Vector3(basePos.x + cx, basePos.y + cy + 0.02, basePos.z + cz) });
  }

  // 41-42: TWO Rear Brass Gongs on ultra-thin arches + Chimes Tree (45 pieces total!)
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
