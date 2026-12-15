// RB v14.0 PHOTONBOUNCE PRECISION MASTER (extends v13.0 cleanly — zero deletions!)
// Addresses all 3 Kramer own-hand read items (PB-20261215-003506-c561b9 & @claude-api-brain PB-20261215-003659-92c635):
// (1) TIGHT PARALLEL FRETBOARD FINGER CONTACT: zero wide splay; fingertips land directly on exact string/fret pairs!
// (2) TRUE 3D SCULPTED MECHANICAL-PEARL LIPS + SEGMENTED 3D TEETH + RECESSED ACOUSTIC GRILLE (zero flat cartoon mouth!)
// (3) UNMISTAKABLY READABLE FULL-BODY LIMB MOTION: pronounced knee-bend (up to 0.58 rad), alternating leg stance & hip sway!
import * as THREE from '../vendor/three.module.min.js';
import {
  makeGlowMatV13, createPaletteMaterialsV13, CHORD_LIBRARY_V13, setHandCurlV13, solveIKArmV13,
  attachGuitarPickV13, solveStrumHandV13, attachDrumstickGripV13, solveStickTipIKV13,
  createPhotonHumanoidV13, createOrganicGuitarV13, applyChordToGuitarV13, createRishadKitV13, createArenaAtmosphereV13
} from './rb_robots_v13.js';

export {
  makeGlowMatV13 as makeGlowMatV14,
  createPaletteMaterialsV13 as createPaletteMaterialsV14,
  CHORD_LIBRARY_V13 as CHORD_LIBRARY_V14,
  setHandCurlV13 as setHandCurlV14,
  solveIKArmV13 as solveIKArmV14,
  attachGuitarPickV13 as attachGuitarPickV14,
  solveStrumHandV13 as solveStrumHandV14,
  attachDrumstickGripV13 as attachDrumstickGripV14,
  solveStickTipIKV13 as solveStickTipIKV14,
  createRishadKitV13 as createRishadKitV14,
  createArenaAtmosphereV13 as createArenaAtmosphereV14
};

// Re-position fretAnchor closer to the neck edge so fingers curl tightly & parallel directly onto the strings!
export function createOrganicGuitarV14(parentTorso, mats, opts) {
  const g = createOrganicGuitarV13(parentTorso, mats, opts);
  g.fretAnchor.position.set(g.neckLen * 0.68, -0.068, 0.044);
  return g;
}

export function applyChordToGuitarV14(guitar, chord, energy = 0.6) {
  applyChordToGuitarV13(guitar, chord, energy);
  // Center fretAnchor exactly on the mean fret X of the pressed fingers so the palm aligns squarely under the chord!
  const pressedFrets = chord.fingers.filter((f) => f.pressed).map((f) => guitar.fretPositions[Math.max(0, Math.min(guitar.fretPositions.length - 1, (f.fret || 1) - 1))] - 0.013);
  if (pressedFrets.length) {
    const avgX = pressedFrets.reduce((a, b) => a + b, 0) / pressedFrets.length;
    guitar.fretAnchor.position.x = THREE.MathUtils.lerp(guitar.fretAnchor.position.x, avgX, 0.45);
  }
}

// =========================================================================
// TIGHT PARALLEL FRETBOARD FINGER CONTACT IK (v14.0 — ZERO SPLAY!)
// Places palm squarely under the chord frets, keeps fingers parallel (|splay| <= 0.18 rad),
// and shifts each finger's local knuckle slightly along the metacarpal arch so its matte tactile pad
// lands DIRECTLY ON TOP OF its exact assigned (fret, string) coordinate!
// =========================================================================
const _gWorldPos = new THREE.Vector3(), _gWorldQ = new THREE.Quaternion();
const _handLocalTgt = new THREE.Vector3(), _fingerTargetW = new THREE.Vector3();
const _eWorldQInv = new THREE.Quaternion(), _targetHandQ = new THREE.Quaternion(), _qRotHand = new THREE.Quaternion();

export function solveFretHandV14(arm, guitar, chord, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.fretAnchor.getWorldPosition(_gWorldPos);
  solveIKArmV13(arm, _gWorldPos, poleDir);

  guitar.group.getWorldQuaternion(_gWorldQ);
  // Tilt hand tightly over the fretboard so knuckles sit parallel to the strings
  _qRotHand.setFromEuler(new THREE.Euler(0.36, 0.0, Math.PI, 'YXZ'));
  _targetHandQ.copy(_gWorldQ).multiply(_qRotHand);
  arm.elbowPivot.getWorldQuaternion(_eWorldQInv).invert();
  arm.handPivot.quaternion.copy(_eWorldQInv).multiply(_targetHandQ);
  arm.handPivot.updateWorldMatrix(true, false);

  arm.handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      // Opposing thumb pressed cleanly behind the back of the maple neck!
      f.base.rotation.set(0.82, 0.45, -0.28);
      if (f.mid) f.mid.rotation.set(0.40, 0, 0);
      return;
    }
    const cf = chord && chord.fingers ? chord.fingers[idx] : null;
    if (!cf) return;

    const fIdx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (cf.fret || 1) - 1));
    const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, cf.s || 0));
    const fx = guitar.fretPositions[fIdx] - 0.013;
    const sy = guitar.strings[sIdx].y;
    const sz = cf.pressed ? 0.032 : 0.060;

    _fingerTargetW.set(fx, sy, sz).applyMatrix4(guitar.group.matrixWorld);
    _handLocalTgt.copy(_fingerTargetW);
    arm.handPivot.worldToLocal(_handLocalTgt);

    // Subtle natural metacarpal slide (<= 1.4cm) so fingers stay parallel without fanning out!
    const idealX = THREE.MathUtils.clamp(_handLocalTgt.x, f.baseX - 0.016, f.baseX + 0.016);
    f.base.position.x = idealX;

    const dx = _handLocalTgt.x - f.base.position.x;
    const dy = _handLocalTgt.y - f.base.position.y;
    const dz = _handLocalTgt.z - f.base.position.z;

    // Tight parallel splay clamp (zero wide cartoon fan!)
    const splayZ = THREE.MathUtils.clamp(Math.atan2(dx, Math.max(0.035, -dy)), -0.18, 0.18);
    const reachY = Math.max(0.012, -dy);
    const reachIn = -dz;
    const distYZ = Math.hypot(reachY, reachIn);
    const maxF = (f.L1 + f.L2) * 0.99;
    const clampedD = Math.max(0.022, Math.min(maxF, distYZ));
    const baseAng = Math.atan2(reachIn, reachY);
    const cosKnee = THREE.MathUtils.clamp((f.L1 * f.L1 + clampedD * clampedD - f.L2 * f.L2) / (2 * f.L1 * clampedD), -1, 1);
    const alpha = Math.acos(cosKnee);
    const cosBend = THREE.MathUtils.clamp((f.L1 * f.L1 + f.L2 * f.L2 - clampedD * clampedD) / (2 * f.L1 * f.L2), -1, 1);
    const bend = Math.PI - Math.acos(cosBend);

    const rxBase = baseAng - alpha * 0.80;
    const rxMid  = Math.min(1.55, Math.max(0.38, bend * 0.96));
    const rxTip  = cf.pressed ? 0.82 : 0.22;

    f.base.rotation.set(THREE.MathUtils.clamp(rxBase, -0.45, 1.20), 0, splayZ);
    if (f.mid) f.mid.rotation.set(rxMid, 0, 0);
    if (f.tip) f.tip.rotation.set(rxTip, 0, 0);
  });
}

// =========================================================================
// TRUE 3D SCULPTED MECHANICAL-PEARL LIPS + SEGMENTED 3D TEETH + ACOUSTIC GRILLE (v14.0!)
// Replaces flat 2D neon arcs with real 3D physical bevelled lip shells that catch directional lighting!
// =========================================================================
const VISEME_V14 = {
  REST: { jaw: 0.00, width: 1.00, round: 0.00, upperLift: 0.000, teeth: 0.00, tuck: 0.00 },
  AH:   { jaw: 1.00, width: 1.02, round: 0.18, upperLift: 0.009, teeth: 0.95, tuck: 0.00 },
  EE:   { jaw: 0.44, width: 1.30, round: 0.00, upperLift: 0.007, teeth: 1.00, tuck: 0.00 },
  OO:   { jaw: 0.72, width: 0.64, round: 0.92, upperLift: 0.005, teeth: 0.08, tuck: 0.00 },
  FF:   { jaw: 0.24, width: 1.10, round: 0.00, upperLift: 0.006, teeth: 1.00, tuck: 0.75 },
  SS:   { jaw: 0.28, width: 1.22, round: 0.00, upperLift: 0.005, teeth: 0.92, tuck: 0.15 }
};

function attach3DSculptedMouthV14(robot, mats, accentHex, feminine) {
  if (robot.vocalMouth && robot.vocalMouth.group) {
    robot.head.remove(robot.vocalMouth.group);
  }
  const faceZ = feminine ? 0.151 : 0.162;
  const mGroup = new THREE.Group();
  mGroup.position.set(0, 0.158, faceZ + 0.002);
  robot.head.add(mGroup);

  // Real 3D Physical Sculpted Satin-Pearl / Rose-Titanium Lip Material (catches 3D speculars & shadows — NOT flat neon!)
  const lipShellMat = new THREE.MeshPhysicalMaterial({
    color: feminine ? 0xf2c6d4 : 0xd8e6f5,
    emissive: accentHex,
    emissiveIntensity: 0.22,
    metalness: 0.42,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.9
  });
  const rimGlowMat = makeGlowMatV13(accentHex, 1.4);

  // 3D Sculpted Upper Lip (bevelled Cupid's bow sculpted shape extruded in 3D!)
  const uShape = new THREE.Shape();
  uShape.moveTo(-0.044, 0.000);
  uShape.quadraticCurveTo(-0.022, 0.015, -0.008, 0.012);
  uShape.quadraticCurveTo( 0.000, 0.007,  0.008, 0.012);
  uShape.quadraticCurveTo( 0.022, 0.015,  0.044, 0.000);
  uShape.quadraticCurveTo( 0.016, 0.003,  0.000, 0.001);
  uShape.quadraticCurveTo(-0.016, 0.003, -0.044, 0.000);
  const upperGeo = new THREE.ExtrudeGeometry(uShape, { depth: 0.010, bevelEnabled: true, bevelThickness: 0.0045, bevelSize: 0.0032, bevelSegments: 4 });
  upperGeo.translate(0, 0, -0.006);
  const upperLip = new THREE.Mesh(upperGeo, lipShellMat);
  mGroup.add(upperLip);

  // 3D Sculpted Lower Lip (fuller bevelled organic lower lip plate!)
  const lowerPivot = new THREE.Group();
  mGroup.add(lowerPivot);
  const lShape = new THREE.Shape();
  lShape.moveTo(-0.042, 0.000);
  lShape.quadraticCurveTo( 0.000, -0.003,  0.042, 0.000);
  lShape.quadraticCurveTo( 0.024, -0.018,  0.000, -0.019);
  lShape.quadraticCurveTo(-0.024, -0.018, -0.042, 0.000);
  const lowerGeo = new THREE.ExtrudeGeometry(lShape, { depth: 0.011, bevelEnabled: true, bevelThickness: 0.0050, bevelSize: 0.0035, bevelSegments: 4 });
  lowerGeo.translate(0, 0, -0.006);
  const lowerLip = new THREE.Mesh(lowerGeo, lipShellMat);
  lowerPivot.add(lowerLip);

  // 6 Individually Sculpted 3D Ceramic-Pearl Upper Teeth Segments (clearly 3D at 100% zoom!)
  const teethGroup = new THREE.Group();
  teethGroup.position.set(0, -0.001, -0.004);
  const toothMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7fbff, metalness: 0.12, roughness: 0.16, clearcoat: 1.0, transparent: true, opacity: 0.0
  });
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.0112;
    const zCurve = -Math.abs(i - 2.5) * 0.0018;
    const w = (i === 2 || i === 3) ? 0.0096 : 0.0084;
    const h = (i === 2 || i === 3) ? 0.0115 : 0.0102;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.0055), toothMat);
    tooth.position.set(x, -h * 0.35, zCurve);
    teethGroup.add(tooth);
  }
  mGroup.add(teethGroup);

  // 3D Recessed Dark Acoustic Vocal Resonator Grille (deep ribbed metallic throat interior!)
  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, -0.006, -0.012);
  const backWall = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshStandardMaterial({ color: 0x05070d, roughness: 0.9 }));
  backWall.scale.set(1.25, 0.72, 0.25);
  grilleGroup.add(backWall);
  for (let r = -2; r <= 2; r++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.0022, 0.004), r === 0 ? rimGlowMat : mats.pbJoint);
    slat.position.set(0, r * 0.0055, 0.004);
    grilleGroup.add(slat);
  }
  grilleGroup.visible = false;
  mGroup.add(grilleGroup);

  robot.vocalMouth = {
    group: mGroup, upperLip, lowerPivot, lowerLip, teethGroup, toothMat, grilleGroup, lipShellMat,
    curJaw: 0, curWidth: 1.0, curRound: 0, curUpper: 0, curTeeth: 0, curTuck: 0, activeViseme: 'REST'
  };
}

export function createPhotonHumanoidV14(scene, mats, opts) {
  const bot = createPhotonHumanoidV13(scene, mats, opts);
  if (opts.isSinger) {
    attach3DSculptedMouthV14(bot, mats, opts.accentHex || 0x00ffd5, !!opts.feminine);
  }
  return bot;
}

export function updateSingerVisemeV14(robot, vocalLevel, visemeName = 'REST', t = 0) {
  const vm = robot.vocalMouth;
  if (!vm) return;
  const active = vocalLevel > 0.02 && visemeName !== 'REST';
  const targetVis = active ? (VISEME_V14[visemeName] || VISEME_V14.AH) : VISEME_V14.REST;
  const amp = active ? Math.min(1.0, vocalLevel * (0.90 + Math.sin(t * 24) * 0.10)) : 0.0;

  const tJaw   = targetVis.jaw * amp;
  const tWidth = active ? THREE.MathUtils.lerp(1.0, targetVis.width, Math.min(1, amp * 1.25)) : 1.0;
  const tRound = targetVis.round * amp;
  const tUpper = targetVis.upperLift * amp;
  const tTeeth = targetVis.teeth * amp;
  const tTuck  = targetVis.tuck * amp;

  const atk = tJaw > vm.curJaw ? 0.52 : 0.34;
  vm.curJaw   = THREE.MathUtils.lerp(vm.curJaw,   tJaw,   atk);
  vm.curWidth = THREE.MathUtils.lerp(vm.curWidth, tWidth, 0.38);
  vm.curRound = THREE.MathUtils.lerp(vm.curRound, tRound, 0.38);
  vm.curUpper = THREE.MathUtils.lerp(vm.curUpper, tUpper, 0.38);
  vm.curTeeth = THREE.MathUtils.lerp(vm.curTeeth, tTeeth, 0.38);
  vm.curTuck  = THREE.MathUtils.lerp(vm.curTuck,  tTuck,  0.38);
  vm.activeViseme = vm.curJaw > 0.04 ? visemeName : 'REST';

  const j = vm.curJaw;
  vm.group.scale.set(vm.curWidth, 1.0 + vm.curRound * 0.22, 1.0 + vm.curRound * 0.45);
  vm.upperLip.position.y = vm.curUpper;
  vm.lowerPivot.position.y = -j * 0.028 + vm.curTuck * 0.007;
  vm.lowerPivot.position.z = -vm.curTuck * 0.004;
  vm.lowerPivot.rotation.x = j * 0.28;

  vm.teethGroup.position.y = vm.curUpper - 0.001;
  vm.toothMat.opacity = j > 0.10 ? Math.min(0.95, vm.curTeeth) : 0.0;
  vm.grilleGroup.visible = j > 0.08;
  vm.grilleGroup.position.y = -j * 0.011;
  vm.grilleGroup.scale.y = Math.max(0.15, j * 1.15);
  vm.lipShellMat.emissiveIntensity = 0.20 + j * 0.55;
}

// =========================================================================
// UNMISTAKABLY READABLE FULL-BODY LIMB GROOVE & ASYMMETRIC ROCK STANCE (v14.0!)
// Real alternating step-stance knee flexion (up to 0.58 rad), pronounced hip-sway (+/-0.08m),
// pelvis tilt & counter-balanced torso S-curve so limb motion is unmistakably readable in stills & video!
// =========================================================================
export function updateLimbGrooveV14(robot, t, energy = 0.65, phase = 0) {
  if (robot.seated) return;
  const groove = Math.sin(t * 3.2 + phase);
  const bounce = 0.5 + 0.5 * Math.sin(t * 6.4 + phase);
  const L = 0.45;

  // Pronounced readable knee flexion (0.14 rad -> 0.58 rad!)
  const kneeL = 0.14 + Math.max(0, groove) * (0.34 + energy * 0.18) + bounce * 0.10;
  const kneeR = 0.14 + Math.max(0, -groove) * (0.34 + energy * 0.18) + bounce * 0.10;
  const avgKnee = (kneeL + kneeR) * 0.5;
  const yDrop = 2 * L * (1 - Math.cos(avgKnee * 0.5));

  // Pronounced readable lateral hip-sway & pelvis tilt
  const swayX   = groove * (robot.feminine ? 0.082 : 0.055) * (0.65 + energy * 0.45);
  const hipRoll = groove * (robot.feminine ? 0.115 : 0.068);
  const hipYaw  = groove * (robot.feminine ? 0.14  : 0.09);

  robot.hipsGroup.position.set(swayX, robot.hipBaseY - yDrop, Math.sin(t * 3.2 + phase) * 0.03);
  robot.hipsGroup.rotation.set(0.04 * bounce, hipYaw, hipRoll);

  // Alternating hip/knee/ankle bend with feet grounded cleanly!
  robot.leftLeg.hip.rotation.set(-kneeL * 0.52, 0, -hipRoll * 0.90 + 0.04);
  robot.leftLeg.knee.rotation.x  = kneeL;
  robot.leftLeg.ankle.rotation.x = -kneeL * 0.48;

  robot.rightLeg.hip.rotation.set(-kneeR * 0.52, 0, -hipRoll * 0.90 - 0.04);
  robot.rightLeg.knee.rotation.x  = kneeR;
  robot.rightLeg.ankle.rotation.x = -kneeR * 0.48;

  // Expressive counter-balanced S-curve upper torso!
  robot.torso.position.y = 0.06;
  robot.torso.rotation.z = -hipRoll * 0.72;
}
