// RB v15.0 PHOTONBOUNCE MASTER — Sculpted High-Detail Humanoids + Hinged 3D Jaw/Lips Mouth +
// Faithful Real Instruments (6-String Guitar, 4-String Bass, 7-Piece Drum Kit) + Note-Accurate Visual Playing +
// NEW DJ-06 Robot at Dual Turntables & Crossfader Mixer! (Extends v14 cleanly — ZERO deletions, ZERO excluded brands.)
import * as THREE from '../vendor/three.module.min.js';
import {
  makeGlowMatV14, createPaletteMaterialsV14, CHORD_LIBRARY_V14, setHandCurlV14, solveIKArmV14,
  attachGuitarPickV14, solveStrumHandV14, attachDrumstickGripV14, solveStickTipIKV14,
  createPhotonHumanoidV14, updateLimbGrooveV14, createArenaAtmosphereV14
} from './rb_robots_v14.js';

export {
  makeGlowMatV14 as makeGlowMatV15,
  createPaletteMaterialsV14 as createPaletteMaterialsV15,
  setHandCurlV14 as setHandCurlV15,
  solveIKArmV14 as solveIKArmV15,
  attachGuitarPickV14 as attachGuitarPickV15,
  attachDrumstickGripV14 as attachDrumstickGripV15,
  solveStickTipIKV14 as solveStickTipIKV15,
  updateLimbGrooveV14 as updateLimbGrooveV15,
  createArenaAtmosphereV14 as createArenaAtmosphereV15
};

// =========================================================================
// 1. REAL NOTE-ACCURATE CHORD & BASS FINGERING LIBRARY (6-STRING & 4-STRING)
//    String indices: 0 = thickest (Low E), 5 = thinnest (High E) on 6-string guitar;
//    0 = Low E1, 1 = A1, 2 = D2, 3 = G2 on 4-string bass.
// =========================================================================
export const CHORD_LIBRARY_V15 = [
  {
    name: 'Am', baseFret: 1, rootBass: { s: 1, fret: 0 }, activeStrings: [1, 2, 3, 4, 5],
    leadNotes: [{ s: 4, fret: 1 }, { s: 3, fret: 2 }, { s: 2, fret: 2 }, { s: 5, fret: 0 }],
    fingers: [
      { s: 4, fret: 1, pressed: true }, // Index: B string fret 1 (C)
      { s: 2, fret: 2, pressed: true }, // Middle: D string fret 2 (E)
      { s: 3, fret: 2, pressed: true }, // Ring: G string fret 2 (A)
      { s: 5, fret: 3, pressed: false }
    ]
  },
  {
    name: 'F', baseFret: 1, rootBass: { s: 0, fret: 1 }, activeStrings: [0, 1, 2, 3, 4, 5],
    leadNotes: [{ s: 0, fret: 1 }, { s: 2, fret: 3 }, { s: 3, fret: 2 }, { s: 4, fret: 1 }],
    fingers: [
      { s: 4, fret: 1, pressed: true }, // Index: barre fret 1
      { s: 3, fret: 2, pressed: true }, // Middle: G string fret 2 (A)
      { s: 1, fret: 3, pressed: true }, // Ring: A string fret 3 (C)
      { s: 2, fret: 3, pressed: true }  // Pinky: D string fret 3 (F)
    ]
  },
  {
    name: 'C', baseFret: 1, rootBass: { s: 1, fret: 3 }, activeStrings: [1, 2, 3, 4, 5],
    leadNotes: [{ s: 1, fret: 3 }, { s: 2, fret: 2 }, { s: 3, fret: 0 }, { s: 4, fret: 1 }],
    fingers: [
      { s: 4, fret: 1, pressed: true }, // Index: B string fret 1 (C)
      { s: 2, fret: 2, pressed: true }, // Middle: D string fret 2 (E)
      { s: 1, fret: 3, pressed: true }, // Ring: A string fret 3 (C)
      { s: 5, fret: 3, pressed: false }
    ]
  },
  {
    name: 'G', baseFret: 2, rootBass: { s: 0, fret: 3 }, activeStrings: [0, 1, 2, 3, 4, 5],
    leadNotes: [{ s: 0, fret: 3 }, { s: 1, fret: 2 }, { s: 3, fret: 0 }, { s: 5, fret: 3 }],
    fingers: [
      { s: 1, fret: 2, pressed: true }, // Index: A string fret 2 (B)
      { s: 0, fret: 3, pressed: true }, // Middle: Low E fret 3 (G)
      { s: 4, fret: 3, pressed: true }, // Ring: B string fret 3 (D)
      { s: 5, fret: 3, pressed: true }  // Pinky: High E fret 3 (G)
    ]
  },
  {
    name: 'Em', baseFret: 2, rootBass: { s: 0, fret: 0 }, activeStrings: [0, 1, 2, 3, 4, 5],
    leadNotes: [{ s: 0, fret: 0 }, { s: 1, fret: 2 }, { s: 2, fret: 2 }, { s: 5, fret: 0 }],
    fingers: [
      { s: 1, fret: 2, pressed: true }, // Index: A string fret 2 (B)
      { s: 2, fret: 2, pressed: true }, // Middle: D string fret 2 (E)
      { s: 3, fret: 4, pressed: false },
      { s: 4, fret: 4, pressed: false }
    ]
  },
  {
    name: 'Dm', baseFret: 1, rootBass: { s: 2, fret: 0 }, activeStrings: [2, 3, 4, 5],
    leadNotes: [{ s: 2, fret: 0 }, { s: 3, fret: 2 }, { s: 4, fret: 3 }, { s: 5, fret: 1 }],
    fingers: [
      { s: 5, fret: 1, pressed: true }, // Index: High E fret 1 (F)
      { s: 3, fret: 2, pressed: true }, // Middle: G string fret 2 (A)
      { s: 4, fret: 3, pressed: true }, // Ring: B string fret 3 (D)
      { s: 2, fret: 3, pressed: false }
    ]
  },
  {
    name: 'E7', baseFret: 1, rootBass: { s: 0, fret: 0 }, activeStrings: [0, 1, 2, 3, 4, 5],
    leadNotes: [{ s: 0, fret: 0 }, { s: 1, fret: 2 }, { s: 3, fret: 1 }, { s: 4, fret: 3 }],
    fingers: [
      { s: 3, fret: 1, pressed: true }, // Index: G string fret 1 (G#)
      { s: 1, fret: 2, pressed: true }, // Middle: A string fret 2 (B)
      { s: 4, fret: 3, pressed: true }, // Ring: B string fret 3 (D)
      { s: 5, fret: 4, pressed: false }
    ]
  }
];

// =========================================================================
// 2. BEEFED-UP SCULPTED HUMANOID CHASSIS UPGRADE (v15.0!)
//    Replaces thin toy-like silhouette with layered ceramic-pearl armor shells,
//    braided-carbon inner endoskeleton, deltoid pauldrons, sculpted chest/abs,
//    forearm gauntlets, and hydraulic thigh/shin greaves!
// =========================================================================
function createArmorMaterialsV15(accentHex, feminine) {
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: feminine ? 0xf3dbe4 : 0xe4ecf6,
    metalness: 0.22,
    roughness: 0.18,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.0
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x151923,
    metalness: 0.58,
    roughness: 0.36
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x5c687c,
    metalness: 0.88,
    roughness: 0.22
  });
  const veinMat = makeGlowMatV14(accentHex, 1.85);
  return { ceramicMat, carbonMat, titaniumMat, veinMat };
}

function beefUpHumanoidChassisV15(bot, accentHex, feminine) {
  const am = createArmorMaterialsV15(accentHex, feminine);
  const wScale = feminine ? 0.88 : 1.12;

  // --- SCULPTED FLUSH CHEST & TORSO ARMOR (zero floating pieces!) ---
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 0.30, 0.0);
  bot.torso.add(chestGroup);

  // Sleek layered sternum core + subtle glowing V-veins flush on chest surface
  const coreLight = new THREE.Mesh(new THREE.OctahedronGeometry(0.020, 1), am.veinMat);
  coreLight.scale.set(1.0, 1.4, 0.40);
  coreLight.position.set(0, 0.11, 0.138);
  chestGroup.add(coreLight);

  [-1, 1].forEach((side) => {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.095 * wScale, 0.008, 0.010), am.veinMat);
    seam.position.set(side * 0.082 * wScale, 0.095, 0.134);
    seam.rotation.z = side * 0.22;
    chestGroup.add(seam);
  });

  // Back dorsal spine fins (clean rear concert silhouette)
  for (let s = 0; s < 4; s++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.052, 0.044), s % 2 === 0 ? am.titaniumMat : am.ceramicMat);
    fin.position.set(0, 0.15 - s * 0.072, -0.115);
    chestGroup.add(fin);
  }

  // --- SCULPTED SHOULDER PAULDRONS, BICEP CUFFS & FOREARM GAUNTLETS ---
  [
    { arm: bot.playerLeftArm, side: -1 },
    { arm: bot.playerRightArm, side: 1 }
  ].forEach(({ arm, side }) => {
    if (!arm || !arm.shoulderPivot) return;
    // Layered deltoid shoulder pauldron
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.082 * wScale, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), am.ceramicMat);
    pauldron.position.set(side * 0.012, 0.012, 0);
    pauldron.rotation.z = -side * 0.42;
    arm.shoulderPivot.add(pauldron);

    const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.064 * wScale, 0.006, 10, 20), am.veinMat);
    pRim.rotation.x = Math.PI * 0.5;
    pRim.position.set(side * 0.008, -0.022, 0);
    arm.shoulderPivot.add(pRim);

    // Sculpted upper-arm bicep armor shell (snug on arm bone)
    const bicep = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * wScale, 0.044 * wScale, 0.19, 14), am.ceramicMat);
    bicep.position.set(0, -0.135, 0);
    arm.shoulderPivot.add(bicep);

    // Titanium elbow ring + sculpted forearm gauntlet
    if (arm.elbowPivot) {
      const eRing = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * wScale, 0.042 * wScale, 0.040, 14), am.titaniumMat);
      eRing.rotation.z = Math.PI * 0.5;
      arm.elbowPivot.add(eRing);

      const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.046 * wScale, 0.034 * wScale, 0.19, 14), am.ceramicMat);
      gauntlet.position.set(0, -0.115, 0.004);
      arm.elbowPivot.add(gauntlet);

      const wristGlow = new THREE.Mesh(new THREE.TorusGeometry(0.036 * wScale, 0.0045, 8, 18), am.veinMat);
      wristGlow.rotation.x = Math.PI * 0.5;
      wristGlow.position.set(0, -0.205, 0);
      arm.elbowPivot.add(wristGlow);
    }
  });

  // --- SCULPTED PELVIS BELT, THIGH PLATES & HYDRAULIC SHIN GREAVES ---
  if (bot.hipsGroup) {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.145 * wScale, 0.135 * wScale, 0.065, 18), am.carbonMat);
    belt.position.set(0, 0.02, 0);
    bot.hipsGroup.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.042, 0.035), am.titaniumMat);
    buckle.position.set(0, 0.02, 0.125 * wScale);
    bot.hipsGroup.add(buckle);
  }
  [bot.leftLeg, bot.rightLeg].forEach((leg) => {
    if (!leg) return;
    if (leg.hip) {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.076 * wScale, 0.058 * wScale, 0.34, 16), am.ceramicMat);
      thigh.position.set(0, -0.21, 0.006);
      leg.hip.add(thigh);
    }
    if (leg.knee) {
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056 * wScale, 14, 12), am.titaniumMat);
      kneeCap.scale.set(0.95, 1.15, 0.72);
      kneeCap.position.set(0, 0.0, 0.038);
      leg.knee.add(kneeCap);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * wScale, 0.044 * wScale, 0.34, 16), am.ceramicMat);
      shin.position.set(0, -0.21, 0.008);
      leg.knee.add(shin);

      const shinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.24, 0.010), am.veinMat);
      shinStripe.position.set(0, -0.20, 0.058 * wScale);
      leg.knee.add(shinStripe);
    }
  });

  // --- SCULPTED HELMET EAR PODS & BROW CROWN ---
  if (bot.head) {
    [-1, 1].forEach((side) => {
      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.030, 18), am.ceramicMat);
      earPod.rotation.z = Math.PI * 0.5;
      earPod.position.set(side * 0.132, 0.225, 0.005);
      bot.head.add(earPod);

      const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 8, 20), am.veinMat);
      earRing.rotation.y = Math.PI * 0.5;
      earRing.position.set(side * 0.148, 0.225, 0.005);
      bot.head.add(earRing);
    });
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.013, 10, 20, Math.PI * 0.85), am.ceramicMat);
    brow.position.set(0, 0.275, 0.078);
    brow.rotation.set(0.32, 0, Math.PI * 0.075);
    bot.head.add(brow);
  }
}

// =========================================================================
// 3. TRUE WORKING HINGED 3D JAW + ARTICULATED 3D LIPS + CAVITY + TEETH (v15.0!)
//    Physically hinges the entire lower jaw & chin downward up to 28° on vowels,
//    with deep dark oral cavity, bright upper+lower 3D teeth, and glowing formant core!
//    STRICTLY FOR SINGERS — DRIVEN ONLY BY VOCAL STEM!
// =========================================================================
const VISEME_V15 = {
  REST: { jaw: 0.00, width: 1.00, round: 0.00, upperLift: 0.000, teeth: 0.00, tuck: 0.00 },
  AH:   { jaw: 1.00, width: 1.04, round: 0.15, upperLift: 0.011, teeth: 1.00, tuck: 0.00 },
  EE:   { jaw: 0.48, width: 1.34, round: 0.00, upperLift: 0.009, teeth: 1.00, tuck: 0.00 },
  OO:   { jaw: 0.78, width: 0.62, round: 0.95, upperLift: 0.006, teeth: 0.12, tuck: 0.00 },
  FF:   { jaw: 0.26, width: 1.12, round: 0.00, upperLift: 0.008, teeth: 1.00, tuck: 0.80 },
  SS:   { jaw: 0.30, width: 1.24, round: 0.00, upperLift: 0.006, teeth: 0.96, tuck: 0.15 }
};

function attachHingedJawMouthV15(robot, mats, accentHex, feminine) {
  if (robot.vocalMouth && robot.vocalMouth.group) {
    robot.head.remove(robot.vocalMouth.group);
  }
  const faceZ = feminine ? 0.153 : 0.165;
  const mGroup = new THREE.Group();
  mGroup.position.set(0, 0.155, faceZ + 0.006);
  robot.head.add(mGroup);

  const lipMat = new THREE.MeshPhysicalMaterial({
    color: feminine ? 0xf5c8d8 : 0xdbe8f8,
    emissive: accentHex,
    emissiveIntensity: 0.28,
    metalness: 0.38,
    roughness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08
  });
  const chinArmorMat = new THREE.MeshPhysicalMaterial({
    color: feminine ? 0xf2dae4 : 0xe4ecf6,
    metalness: 0.28,
    roughness: 0.20,
    clearcoat: 0.90
  });
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x03050a, roughness: 0.95, metalness: 0.1 });
  const formantGlowMat = makeGlowMatV14(accentHex, 2.2);
  const toothMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, emissive: 0xdbeafe, emissiveIntensity: 0.22,
    metalness: 0.10, roughness: 0.14, clearcoat: 1.0
  });

  // Recessed Smooth Oval Dark Oral Cavity (organic oval, NOT sharp box!)
  const cavityGroup = new THREE.Group();
  cavityGroup.position.set(0, -0.007, -0.010);
  const cavityBack = new THREE.Mesh(new THREE.SphereGeometry(0.034, 20, 14), cavityMat);
  cavityBack.scale.set(1.15, 0.68, 0.35);
  cavityGroup.add(cavityBack);
  // Subtle rounded vocal formant glow bar inside throat cavity (illuminates ONLY on vocals!)
  const formantBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.0032, 0.032, 6, 10), formantGlowMat);
  formantBar.rotation.z = Math.PI * 0.5;
  formantBar.position.set(0, -0.002, 0.011);
  cavityGroup.add(formantBar);
  cavityGroup.visible = false;
  mGroup.add(cavityGroup);

  // 3D Sculpted Upper Lip (Cupid's bow extruded 3D)
  const uShape = new THREE.Shape();
  uShape.moveTo(-0.050, 0.000);
  uShape.quadraticCurveTo(-0.024, 0.017, -0.009, 0.014);
  uShape.quadraticCurveTo( 0.000, 0.009,  0.009, 0.014);
  uShape.quadraticCurveTo( 0.024, 0.017,  0.050, 0.000);
  uShape.quadraticCurveTo( 0.018, 0.003,  0.000, 0.001);
  uShape.quadraticCurveTo(-0.018, 0.003, -0.050, 0.000);
  const upperGeo = new THREE.ExtrudeGeometry(uShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.0035, bevelSegments: 4 });
  upperGeo.translate(0, 0, -0.006);
  const upperLip = new THREE.Mesh(upperGeo, lipMat);
  mGroup.add(upperLip);

  // Upper 3D Ceramic Teeth Arc (6 teeth)
  const upperTeeth = new THREE.Group();
  upperTeeth.position.set(0, -0.001, -0.003);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.0122;
    const zc = -Math.abs(i - 2.5) * 0.0020;
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.0102, 0.0125, 0.006), toothMat);
    tMesh.position.set(x, -0.005, zc);
    upperTeeth.add(tMesh);
  }
  upperTeeth.visible = false;
  mGroup.add(upperTeeth);

  // TRUE MECHANICAL HINGED LOWER JAW (pivots from back of jaw so chin + lower lip + lower teeth swing open!)
  const jawHinge = new THREE.Group();
  jawHinge.position.set(0, -0.006, -0.042);
  mGroup.add(jawHinge);

  const jawFront = new THREE.Group();
  jawFront.position.set(0, 0.006, 0.042);
  jawHinge.add(jawFront);

  // Sculpted 3D Lower Lip attached to hinged jaw
  const lShape = new THREE.Shape();
  lShape.moveTo(-0.048, 0.000);
  lShape.quadraticCurveTo( 0.000, -0.003,  0.048, 0.000);
  lShape.quadraticCurveTo( 0.028, -0.021,  0.000, -0.022);
  lShape.quadraticCurveTo(-0.028, -0.021, -0.048, 0.000);
  const lowerGeo = new THREE.ExtrudeGeometry(lShape, { depth: 0.013, bevelEnabled: true, bevelThickness: 0.0055, bevelSize: 0.0038, bevelSegments: 4 });
  lowerGeo.translate(0, 0, -0.006);
  const lowerLip = new THREE.Mesh(lowerGeo, lipMat);
  jawFront.add(lowerLip);

  // Smooth Contoured Dark-Obsidian Chin Shell attached to hinged jaw (matches faceplate seamlessly!)
  const chinShellMat = new THREE.MeshPhysicalMaterial({ color: 0x090c14, metalness: 0.72, roughness: 0.14, clearcoat: 1.0 });
  const chinPlate = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), chinShellMat);
  chinPlate.scale.set(1.15, 0.45, 0.65);
  chinPlate.position.set(0, -0.026, -0.012);
  jawFront.add(chinPlate);

  // Lower 3D Ceramic Teeth Arc (6 teeth)
  const lowerTeeth = new THREE.Group();
  lowerTeeth.position.set(0, 0.001, -0.003);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.0114;
    const zc = -Math.abs(i - 2.5) * 0.0018;
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.0094, 0.0105, 0.0055), toothMat);
    tMesh.position.set(x, 0.003, zc);
    lowerTeeth.add(tMesh);
  }
  lowerTeeth.visible = false;
  jawFront.add(lowerTeeth);

  robot.vocalMouth = {
    group: mGroup, upperLip, upperTeeth, jawHinge, jawFront, lowerLip, lowerTeeth,
    cavityGroup, formantBar, lipMat,
    curJaw: 0, curWidth: 1.0, curRound: 0, curUpper: 0, curTeeth: 0, curTuck: 0, activeViseme: 'REST'
  };
}

export function createPhotonHumanoidV15(scene, mats, opts) {
  const bot = createPhotonHumanoidV14(scene, mats, opts);
  beefUpHumanoidChassisV15(bot, opts.accentHex || 0x00e5ff, !!opts.feminine);
  if (opts.isSinger) {
    attachHingedJawMouthV15(bot, mats, opts.accentHex || 0x00ffd5, !!opts.feminine);
  }
  // Optional DJ headphones for DJ-06!
  if (opts.isDJ && bot.head) {
    const hpMat = new THREE.MeshStandardMaterial({ color: 0x161b26, metalness: 0.72, roughness: 0.25 });
    const glowMat = makeGlowMatV14(opts.accentHex || 0x00ffaa, 2.0);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.014, 10, 26, Math.PI), hpMat);
    band.position.set(0, 0.235, 0.005);
    bot.head.add(band);
    [-1, 1].forEach((side) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.036, 20), hpMat);
      cup.rotation.z = Math.PI * 0.5;
      cup.position.set(side * 0.155, 0.225, 0.005);
      bot.head.add(cup);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 8, 22), glowMat);
      ring.rotation.y = Math.PI * 0.5;
      ring.position.set(side * 0.175, 0.225, 0.005);
      bot.head.add(ring);
    });
  }
  return bot;
}

export function updateSingerVisemeV15(robot, vocalLevel, visemeName = 'REST', t = 0) {
  const vm = robot.vocalMouth;
  if (!vm) return;
  const active = vocalLevel > 0.025 && visemeName !== 'REST';
  const targetVis = active ? (VISEME_V15[visemeName] || VISEME_V15.AH) : VISEME_V15.REST;
  const amp = active ? Math.min(1.0, vocalLevel * (0.92 + Math.sin(t * 26) * 0.08)) : 0.0;

  const tJaw   = targetVis.jaw * amp;
  const tWidth = active ? THREE.MathUtils.lerp(1.0, targetVis.width, Math.min(1, amp * 1.25)) : 1.0;
  const tRound = targetVis.round * amp;
  const tUpper = targetVis.upperLift * amp;
  const tTeeth = targetVis.teeth * amp;
  const tTuck  = targetVis.tuck * amp;

  const atk = tJaw > vm.curJaw ? 0.58 : 0.38;
  vm.curJaw   = THREE.MathUtils.lerp(vm.curJaw,   tJaw,   atk);
  vm.curWidth = THREE.MathUtils.lerp(vm.curWidth, tWidth, 0.42);
  vm.curRound = THREE.MathUtils.lerp(vm.curRound, tRound, 0.42);
  vm.curUpper = THREE.MathUtils.lerp(vm.curUpper, tUpper, 0.42);
  vm.curTeeth = THREE.MathUtils.lerp(vm.curTeeth, tTeeth, 0.42);
  vm.curTuck  = THREE.MathUtils.lerp(vm.curTuck,  tTuck,  0.42);
  vm.activeViseme = vm.curJaw > 0.04 ? visemeName : 'REST';

  const j = vm.curJaw;
  // Width + forward pucker on OO
  vm.group.scale.set(vm.curWidth, 1.0 + vm.curRound * 0.18, 1.0 + vm.curRound * 0.55);
  vm.upperLip.position.y = vm.curUpper;

  // REAL PHYSICAL HINGE ROTATION (0 -> 28 deg) + vertical drop!
  vm.jawHinge.rotation.x = j * 0.48;
  vm.jawFront.position.y = 0.006 - j * 0.022 + vm.curTuck * 0.008;
  vm.jawFront.position.z = 0.042 - vm.curTuck * 0.006;

  // Show 3D teeth & glowing vocal cavity cleanly when jaw opens
  const openVis = j > 0.08;
  vm.cavityGroup.visible = openVis;
  vm.cavityGroup.scale.y = Math.max(0.18, j * 1.35);
  vm.cavityGroup.position.y = -0.004 - j * 0.015;
  vm.formantBar.scale.x = 0.4 + j * 0.8;
  vm.upperTeeth.visible = j > 0.10 && vm.curTeeth > 0.20;
  vm.lowerTeeth.visible = j > 0.25 && vm.curTeeth > 0.30;
  vm.lipMat.emissiveIntensity = 0.25 + j * 0.65;
}

// =========================================================================
// 4. FAITHFUL REAL 6-STRING ELECTRIC GUITAR & 4-STRING BASS (v15.0!)
//    Exact string counts (6 or 4), exact 12-TET log-spaced 22/20 frets,
//    pearl inlays, tuning pegs, dual humbuckers, bridge saddles,
//    plus live vibrating active-string glow!
// =========================================================================
export function createFaithfulGuitarV15(parentTorso, mats, { isBass = false, bodyHex = 0x0b3a66, trimHex = 0x00e5ff } = {}) {
  const g = new THREE.Group();
  g.position.set(0.05, 0.22, 0.205);
  g.rotation.set(0.06, -0.10, 0.34);
  parentTorso.add(g);

  const scaleLen = isBass ? 0.86 : 0.68;
  const neckLen  = isBass ? 0.64 : 0.50;
  const numStrings = isBass ? 4 : 6;
  const numFrets   = isBass ? 20 : 22;
  const neckW      = isBass ? 0.052 : 0.056;
  const bridgeX    = -0.22;
  const nutX       = bridgeX + scaleLen;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyHex, metalness: 0.45, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 2.2
  });
  const neckMat = new THREE.MeshStandardMaterial({ color: 0xc99c6b, roughness: 0.42, metalness: 0.05 });
  const fretBoardMat = new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.50, metalness: 0.08 });
  const fretWireMat = new THREE.MeshStandardMaterial({ color: 0xe6eef8, metalness: 0.95, roughness: 0.15 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe6f4, metalness: 0.96, roughness: 0.14 });
  const trimGlow = makeGlowMatV14(trimHex, 1.8);

  // Sculpted double-cutaway electric guitar / bass body
  const bShape = new THREE.Shape();
  bShape.moveTo(-0.35, -0.11);
  bShape.bezierCurveTo(-0.38, -0.19, -0.16, -0.21, -0.02, -0.15);
  bShape.bezierCurveTo( 0.07, -0.12,  0.14, -0.15,  0.17, -0.08);
  bShape.bezierCurveTo( 0.15, -0.04,  0.09, -0.04,  0.07,  0.00);
  bShape.bezierCurveTo( 0.10,  0.06,  0.22,  0.09,  0.20,  0.15);
  bShape.bezierCurveTo( 0.14,  0.19,  0.02,  0.15, -0.05,  0.14);
  bShape.bezierCurveTo(-0.18,  0.19, -0.38,  0.18, -0.35,  0.09);
  bShape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.044, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 4 });
  bodyGeo.translate(0, 0, -0.022);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  g.add(bodyMesh);

  // Pickguard + 2 Humbucker / P-J Pickups with visible pole pieces + Bridge + Knobs
  const pg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.004), new THREE.MeshStandardMaterial({ color: 0x0e1118, roughness: 0.25, metalness: 0.4 }));
  pg.position.set(-0.08, -0.02, 0.025);
  g.add(pg);

  [-0.14, -0.02].forEach((px) => {
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.082, 0.012), new THREE.MeshStandardMaterial({ color: 0x11131a, metalness: 0.6, roughness: 0.25 }));
    pu.position.set(px, 0, 0.029);
    g.add(pu);
    for (let p = 0; p < numStrings; p++) {
      const py = -neckW * 0.42 + (p / (numStrings - 1)) * (neckW * 0.84);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.014, 8), chromeMat);
      pole.rotation.x = Math.PI * 0.5;
      pole.position.set(px, py, 0.030);
      g.add(pole);
    }
  });

  // Bridge + saddles
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.092, 0.014), chromeMat);
  bridge.position.set(bridgeX, 0, 0.029);
  g.add(bridge);
  // Volume / tone knobs
  [-0.19, -0.13, -0.07].forEach((kx, ki) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.014, 12), chromeMat);
    knob.rotation.x = Math.PI * 0.5;
    knob.position.set(kx, -0.105 - ki * 0.008, 0.030);
    g.add(knob);
  });

  // Maple Neck + Rosewood Fretboard
  const neckMidX = (0.06 + nutX) * 0.5;
  const actualNeckLen = nutX - 0.04;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(actualNeckLen, neckW, 0.022), neckMat);
  neck.position.set(neckMidX, 0, 0.008);
  g.add(neck);
  const fretboard = new THREE.Mesh(new THREE.BoxGeometry(actualNeckLen, neckW * 0.98, 0.008), fretBoardMat);
  fretboard.position.set(neckMidX, 0, 0.022);
  g.add(fretboard);

  // White Bone Nut
  const nut = new THREE.Mesh(new THREE.BoxGeometry(0.006, neckW, 0.010), new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.3 }));
  nut.position.set(nutX, 0, 0.026);
  g.add(nut);

  // Exact 12-TET Logarithmic Fret Wires + Pearloid Inlay Dots!
  const fretPositions = [];
  const inlayFrets = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21]);
  const inlayMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: trimHex, emissiveIntensity: 0.25, roughness: 0.15 });
  for (let f = 1; f <= numFrets; f++) {
    const distFromNut = scaleLen * (1 - Math.pow(2, -f / 12));
    const fx = nutX - distFromNut;
    fretPositions.push(fx);
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.0022, neckW * 0.96, 0.0032), fretWireMat);
    wire.position.set(fx, 0, 0.027);
    g.add(wire);
    if (inlayFrets.has(f)) {
      const prevX = f === 1 ? nutX : fretPositions[f - 2];
      const midX = (fx + prevX) * 0.5;
      if (f === 12) {
        [-0.012, 0.012].forEach((iy) => {
          const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 10), inlayMat);
          dot.position.set(midX, iy, 0.0268);
          g.add(dot);
        });
      } else {
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0045, 10), inlayMat);
        dot.position.set(midX, 0, 0.0268);
        g.add(dot);
      }
    }
  }

  // Headstock + Exact 6 (or 4) Tuning Machine Pegs!
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.15, neckW * 1.35, 0.018), bodyMat);
  head.position.set(nutX + 0.075, 0.006, 0.012);
  head.rotation.z = 0.06;
  g.add(head);
  for (let tIdx = 0; tIdx < numStrings; tIdx++) {
    const tx = nutX + 0.022 + tIdx * (0.115 / Math.max(1, numStrings - 1));
    const pegPost = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.018, 8), chromeMat);
    pegPost.rotation.x = Math.PI * 0.5;
    pegPost.position.set(tx, neckW * 0.45, 0.022);
    g.add(pegPost);
    const pegKey = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.006), chromeMat);
    pegKey.position.set(tx, neckW * 0.78, 0.015);
    g.add(pegKey);
  }

  // Exact 6 (or 4) Realistic Graduated-Gauge Metal Strings!
  const strings = [];
  const baseStrLen = nutX - bridgeX;
  for (let s = 0; s < numStrings; s++) {
    const frac = s / (numStrings - 1);
    const sy = (neckW * 0.40) - frac * (neckW * 0.80); // s=0 is Low E (top of neck from player's view)
    const radius = isBass ? (0.0022 - frac * 0.0008) : (0.0013 - frac * 0.0006);
    const sMat = new THREE.MeshStandardMaterial({
      color: 0xe6eef8, emissive: trimHex, emissiveIntensity: 0.06, metalness: 0.94, roughness: 0.18
    });
    const sMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, baseStrLen, 8), sMat);
    sMesh.rotation.z = Math.PI * 0.5;
    sMesh.position.set((bridgeX + nutX) * 0.5, sy, 0.0325);
    g.add(sMesh);
    strings.push({ mesh: sMesh, mat: sMat, y: sy, baseZ: 0.0325, vib: 0 });
  }

  // Fret Anchor & Strum Anchor
  const fretAnchor = new THREE.Object3D();
  fretAnchor.position.set(fretPositions[2], -0.088, 0.066);
  g.add(fretAnchor);

  const strumAnchor = new THREE.Object3D();
  strumAnchor.position.set(-0.08, 0.0, 0.058);
  g.add(strumAnchor);

  // Subtle LED body edge accent
  const edgeRing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.006), trimGlow);
  edgeRing.position.set(-0.18, -0.155, 0.024);
  g.add(edgeRing);

  return {
    group: g, isBass, numStrings, numFrets, scaleLen, neckLen: actualNeckLen,
    bridgeX, nutX, fretPositions, strings, fretAnchor, strumAnchor
  };
}

// Highlight & vibrate the EXACT plucked/struck string(s) for the current note/chord!
export function applyNoteChordToGuitarV15(guitar, chord, pluckedStringIdx = null, energy = 0.7, t = 0) {
  const activeSet = new Set(chord.activeStrings || []);
  guitar.strings.forEach((st, si) => {
    const isPlucked = (pluckedStringIdx !== null && (si === (pluckedStringIdx % guitar.numStrings)));
    const isActive = isPlucked || activeSet.has(si);
    if (isPlucked) st.vib = Math.max(st.vib, 0.95);
    else if (isActive && energy > 0.45) st.vib = Math.max(st.vib, 0.35 * energy);
    st.vib *= 0.88;
    st.mat.emissiveIntensity = isPlucked ? 2.4 : (isActive ? 0.35 + st.vib * 1.1 : 0.04);
    st.mesh.position.z = st.baseZ + Math.sin(t * 95 + si * 1.7) * st.vib * 0.0032;
  });

  // Align fretAnchor squarely under the exact pressed fret(s)!
  const frets = [];
  if (guitar.isBass && chord.rootBass) {
    const f = Math.max(1, chord.rootBass.fret || 1);
    frets.push(guitar.fretPositions[Math.min(guitar.fretPositions.length - 1, f - 1)] + 0.012);
  } else if (chord.fingers) {
    chord.fingers.filter((f) => f.pressed).forEach((f) => {
      const idx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (f.fret || 1) - 1));
      frets.push(guitar.fretPositions[idx] + 0.012);
    });
  }
  if (frets.length) {
    const avgX = frets.reduce((a, b) => a + b, 0) / frets.length;
    guitar.fretAnchor.position.x = THREE.MathUtils.lerp(guitar.fretAnchor.position.x, avgX, 0.55);
  }
}

// Exact Note-Accurate Left-Hand Fretboard Finger Placement (v15.0)
const _v15GPos = new THREE.Vector3(), _v15GQ = new THREE.Quaternion();
const _v15FTgtW = new THREE.Vector3(), _v15HLoc = new THREE.Vector3();
const _v15EInv = new THREE.Quaternion(), _v15THQ = new THREE.Quaternion(), _v15QRot = new THREE.Quaternion();

export function solveNoteAccurateFretHandV15(arm, guitar, chord, poleDir) {
  guitar.group.updateWorldMatrix(true, false);
  guitar.fretAnchor.getWorldPosition(_v15GPos);
  solveIKArmV14(arm, _v15GPos, poleDir);

  guitar.group.getWorldQuaternion(_v15GQ);
  _v15QRot.setFromEuler(new THREE.Euler(0.36, 0.0, Math.PI, 'YXZ'));
  _v15THQ.copy(_v15GQ).multiply(_v15QRot);
  arm.elbowPivot.getWorldQuaternion(_v15EInv).invert();
  arm.handPivot.quaternion.copy(_v15EInv).multiply(_v15THQ);
  arm.handPivot.updateWorldMatrix(true, false);

  arm.handObj.fingers.forEach((f, idx) => {
    if (f.isThumb) {
      f.base.rotation.set(0.84, 0.45, -0.28);
      if (f.mid) f.mid.rotation.set(0.42, 0, 0);
      return;
    }
    let cf = null;
    if (guitar.isBass && chord.rootBass) {
      // Bassist presses exact root note with Index (idx 0) or Ring (idx 2)
      cf = { s: chord.rootBass.s % guitar.numStrings, fret: Math.max(1, chord.rootBass.fret), pressed: idx === 0 || (chord.rootBass.fret > 2 && idx === 2) };
    } else if (chord && chord.fingers) {
      cf = chord.fingers[idx];
    }
    if (!cf) return;

    const fIdx = Math.max(0, Math.min(guitar.fretPositions.length - 1, (cf.fret || 1) - 1));
    const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, cf.s || 0));
    const fx = guitar.fretPositions[fIdx] + 0.012; // Mid-fret pad contact just behind fret wire!
    const sy = guitar.strings[sIdx].y;
    const sz = cf.pressed ? 0.036 : 0.060; // v15.13: exact fingertip-to-string plane contact, zero neck clip!

    _v15FTgtW.set(fx, sy, sz).applyMatrix4(guitar.group.matrixWorld);
    _v15HLoc.copy(_v15FTgtW);
    arm.handPivot.worldToLocal(_v15HLoc);

    f.base.position.x = THREE.MathUtils.clamp(_v15HLoc.x, f.baseX - 0.016, f.baseX + 0.016);
    const dx = _v15HLoc.x - f.base.position.x;
    const dy = _v15HLoc.y - f.base.position.y;
    const dz = _v15HLoc.z - f.base.position.z;

    const splayZ = THREE.MathUtils.clamp(Math.atan2(dx, Math.max(0.035, -dy)), -0.18, 0.18);
    const reachY = Math.max(0.012, -dy);
    const reachIn = -dz;
    const distYZ = Math.hypot(reachY, reachIn);
    const maxF = (f.L1 + f.L2) * 0.99;
    const clampedD = Math.max(0.022, Math.min(maxF, distYZ));
    const baseAng = Math.atan2(reachIn, reachY);
    const cosK = THREE.MathUtils.clamp((f.L1 * f.L1 + clampedD * clampedD - f.L2 * f.L2) / (2 * f.L1 * clampedD), -1, 1);
    const alpha = Math.acos(cosK);
    const cosB = THREE.MathUtils.clamp((f.L1 * f.L1 + f.L2 * f.L2 - clampedD * clampedD) / (2 * f.L1 * f.L2), -1, 1);
    const bend = Math.PI - Math.acos(cosB);

    f.base.rotation.set(THREE.MathUtils.clamp(baseAng - alpha * 0.80, -0.45, 1.20), 0, splayZ);
    if (f.mid) f.mid.rotation.set(Math.min(1.55, Math.max(0.38, bend * 0.96)), 0, 0);
    if (f.tip) f.tip.rotation.set(cf.pressed ? 0.84 : 0.22, 0, 0);
  });
}

// Right-Hand Pick/Pluck aims directly at the EXACT struck string Y with guaranteed front-of-body clearance!
const _v15StrumW = new THREE.Vector3();
const _v15StrumPole = new THREE.Vector3();
export function solveNoteAccurateStrumHandV15(arm, guitar, targetStringIdx, pluckSweep, poleDir) {
  const sIdx = Math.max(0, Math.min(guitar.strings.length - 1, targetStringIdx || 0));
  const targetY = guitar.strings[sIdx].y + pluckSweep;
  // v15.13: palm + forearm stay 100% in front of guitar body (z=0.148) with forward-biased elbow pole!
  guitar.strumAnchor.position.set(-0.06, targetY, 0.148);
  guitar.group.updateWorldMatrix(true, false);
  guitar.strumAnchor.getWorldPosition(_v15StrumW);
  _v15StrumPole.copy(poleDir).add(new THREE.Vector3(0.0, -0.18, 0.85)).normalize();
  solveIKArmV14(arm, _v15StrumW, _v15StrumPole);
  setHandCurlV14(arm.handObj, 0.76, 0.08);
}

// =========================================================================
// 5. FAITHFUL 7-PIECE DRUM KIT + NOTE-ACCURATE HIT ENGINE (v15.0!)
//    Kick (+ moving foot pedal & beater), Snare, Moving Hi-Hat,
//    High Tom, Mid Tom, Floor Tom, Crash Cymbal, Ride Cymbal —
//    each piece flashes & physically reacts when THAT exact note hits!
// =========================================================================
export function createFaithfulDrumKitV15(scene, mats, basePos) {
  const root = new THREE.Group();
  root.position.copy(basePos);
  scene.add(root);

  const shellMat = new THREE.MeshPhysicalMaterial({ color: 0x152238, metalness: 0.55, roughness: 0.16, clearcoat: 1.0 });
  const headMat  = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.42, metalness: 0.05 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2eaf4, metalness: 0.96, roughness: 0.12 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.92, roughness: 0.20 });

  const pieces = {};

  function addDrum(key, r, h, pos, rotX = 0, rotZ = 0, accent = 0xffb830) {
    const grp = new THREE.Group();
    grp.position.set(pos[0], pos[1], pos[2]);
    grp.rotation.set(rotX, 0, rotZ);
    root.add(grp);

    const shell = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), shellMat);
    grp.add(shell);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.012, 24), headMat);
    head.position.y = h * 0.5 + 0.004;
    grp.add(head);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, 0.010, 10, 28), chromeMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = h * 0.5 + 0.006;
    grp.add(rim);
    const flashMat = makeGlowMatV14(accent, 0.0);
    const flashRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.85, 0.011, 8, 24), flashMat);
    flashRing.rotation.x = Math.PI * 0.5;
    flashRing.position.y = h * 0.5 + 0.012;
    grp.add(flashRing);

    // Stand leg
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, pos[1], 10), chromeMat);
    leg.position.set(pos[0], pos[1] * 0.5, pos[2]);
    root.add(leg);

    const tgt = new THREE.Object3D();
    tgt.position.set(0, h * 0.5 + 0.025, 0);
    grp.add(tgt);
    root.updateWorldMatrix(true, true);
    const worldTarget = new THREE.Vector3();
    tgt.getWorldPosition(worldTarget);
    pieces[key] = { grp, flashMat, worldTarget, hit: 0, baseY: pos[1] };
    return pieces[key];
  }

  function addCymbal(key, r, pos, rotZ = 0, accent = 0x38bdf8) {
    const grp = new THREE.Group();
    grp.position.set(pos[0], pos[1], pos[2]);
    grp.rotation.z = rotZ;
    root.add(grp);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.035, r, 0.012, 28), bronzeMat);
    grp.add(disc);
    const flashMat = makeGlowMatV14(accent, 0.0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.008, 8, 28), flashMat);
    ring.rotation.x = Math.PI * 0.5;
    grp.add(ring);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, pos[1], 10), chromeMat);
    stand.position.set(pos[0], pos[1] * 0.5, pos[2]);
    root.add(stand);

    root.updateWorldMatrix(true, true);
    const worldTarget = new THREE.Vector3(basePos.x + pos[0], basePos.y + pos[1] + 0.025, basePos.z + pos[2]);
    pieces[key] = { grp, mesh: disc, flashMat, worldTarget, hit: 0, wobble: 0, baseRz: rotZ };
    return pieces[key];
  }

  // 1. 22" Kick Drum (horizontal) + moving Beater & Foot Pedal!
  const kickGrp = new THREE.Group();
  kickGrp.position.set(0, 0.34, 0.14);
  root.add(kickGrp);
  const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.46, 28), shellMat);
  kickShell.rotation.x = Math.PI * 0.5;
  kickGrp.add(kickShell);
  const kickFront = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.015, 28), new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.3 }));
  kickFront.rotation.x = Math.PI * 0.5;
  kickFront.position.z = 0.235;
  kickGrp.add(kickFront);
  const kickFlashMat = makeGlowMatV14(0xff8800, 0.0);
  const kickRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 10, 32), kickFlashMat);
  kickRing.position.z = 0.245;
  kickGrp.add(kickRing);
  // Kick Beater arm behind kick drum
  const beaterPivot = new THREE.Group();
  beaterPivot.position.set(0.04, 0.08, -0.26);
  root.add(beaterPivot);
  const beaterRod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 8), chromeMat);
  beaterRod.position.y = 0.12;
  beaterPivot.add(beaterRod);
  const beaterHead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), headMat);
  beaterHead.position.y = 0.24;
  beaterPivot.add(beaterHead);
  pieces.kick = { grp: kickGrp, flashMat: kickFlashMat, beaterPivot, hit: 0, worldTarget: new THREE.Vector3(basePos.x, basePos.y + 0.34, basePos.z) };

  // Foot Pedals (left = hi-hat pedal, right = kick pedal)
  const pedals = [-0.28, 0.16].map((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.22), chromeMat);
    p.position.set(px, 0.04, -0.32);
    root.add(p);
    return p;
  });

  // 2. Snare, 3. High Tom, 4. Mid Tom, 5. Floor Tom
  addDrum('snare',    0.18, 0.14, [-0.28, 0.72, -0.18], 0.10,  0.04, 0x00e5ff);
  addDrum('tom1',     0.14, 0.18, [-0.17, 0.94,  0.08], 0.35,  0.10, 0xff4fd8);
  addDrum('tom2',     0.16, 0.19, [ 0.17, 0.92,  0.08], 0.35, -0.10, 0xa855f7);
  addDrum('floortom', 0.22, 0.36, [ 0.44, 0.64, -0.14], 0.08, -0.06, 0xffaa00);

  // 6. Hi-Hat (dual cymbal), 7. Crash, 8. Ride
  addCymbal('hihat', 0.18, [-0.52, 0.96, -0.12],  0.02, 0xfacc15);
  addCymbal('crash', 0.24, [-0.56, 1.24,  0.16],  0.20, 0x00ffd5);
  addCymbal('ride',  0.28, [ 0.58, 1.14,  0.12], -0.18, 0x38bdf8);

  return {
    root, pieces, pedals,
    snareTarget: pieces.snare.worldTarget,
    rackToms: [pieces.tom1, pieces.tom2, pieces.floortom],
    cymbals: [pieces.hihat, pieces.crash, pieces.ride]
  };
}

// =========================================================================
// 6. NEW DJ-06 FAITHFUL DUAL-TURNTABLE DJ BOOTH + MIXER (ORDER 547d7c!)
//    2 Spinning 12" Vinyl Platters + S-Tonearms + 4-Ch Club Mixer +
//    Glowing VU Meters + Physically Sliding Crossfader!
// =========================================================================
export function createDJBoothV15(scene, mats, basePos, rotY = -0.35, accentHex = 0x00ffaa) {
  const booth = new THREE.Group();
  booth.position.copy(basePos);
  booth.rotation.y = rotY;
  scene.add(booth);

  const deskMat = new THREE.MeshPhysicalMaterial({ color: 0x101522, metalness: 0.65, roughness: 0.20, clearcoat: 0.85 });
  const vinylMat = new THREE.MeshStandardMaterial({ color: 0x07080c, metalness: 0.35, roughness: 0.16 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce6f5, metalness: 0.95, roughness: 0.14 });
  const glowMat = makeGlowMatV14(accentHex, 2.0);
  const magMat  = makeGlowMatV14(0xff4fd8, 1.8);

  // DJ Console Table + Front Illuminated LED Facade
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.98, 0.64), deskMat);
  table.position.set(0, 0.49, 0);
  booth.add(table);
  const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.02), glowMat);
  frontBar.position.set(0, 0.88, 0.325);
  booth.add(frontBar);

  // Two Faithful 12" Direct-Drive Turntables (Left Deck & Right Deck)
  const platters = [];
  [-0.48, 0.48].forEach((dx, di) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.38), new THREE.MeshStandardMaterial({ color: 0x1b2232, metalness: 0.72, roughness: 0.25 }));
    deck.position.set(dx, 1.01, 0.02);
    booth.add(deck);

    // Spinning Platter + Strobe Rim + 12" Vinyl + Center Label
    const platterGrp = new THREE.Group();
    platterGrp.position.set(dx - 0.02, 1.055, 0.02);
    booth.add(platterGrp);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.160, 0.018, 32), chromeMat);
    platterGrp.add(rim);
    const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.022, 32), vinylMat);
    platterGrp.add(vinyl);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 20), di === 0 ? glowMat : magMat);
    platterGrp.add(label);
    // White cue marker stripe on vinyl so spin/scratch motion is 100% visually readable!
    const cueStripe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.004, 0.010), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    cueStripe.position.set(0.09, 0.013, 0);
    platterGrp.add(cueStripe);

    // S-Curved Tonearm resting on the vinyl groove
    const toneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.032, 12), chromeMat);
    toneBase.position.set(dx + 0.17, 1.055, -0.10);
    booth.add(toneBase);
    const toneArm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.21, 8), chromeMat);
    toneArm.rotation.set(Math.PI * 0.48, 0, 0.42);
    toneArm.position.set(dx + 0.12, 1.072, -0.01);
    booth.add(toneArm);

    platters.push(platterGrp);
  });

  // Center 4-Channel Club Mixer + Glowing VU Meters + Sliding Crossfader!
  const mixer = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.38), new THREE.MeshStandardMaterial({ color: 0x0d111a, metalness: 0.6, roughness: 0.3 }));
  mixer.position.set(0, 1.015, 0.02);
  booth.add(mixer);

  const vuBars = [];
  [-0.04, 0.04].forEach((vx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.16), glowMat);
    bar.position.set(vx, 1.055, -0.04);
    booth.add(bar);
    vuBars.push(bar);
  });

  // Crossfader Rail + Physically Sliding Crossfader Knob!
  const cfRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.006, 0.012), chromeMat);
  cfRail.position.set(0, 1.053, 0.14);
  booth.add(cfRail);
  const crossfader = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.032), chromeMat);
  crossfader.position.set(0, 1.064, 0.14);
  booth.add(crossfader);

  // Hand IK targets on Left Vinyl Platter & Center Crossfader/Mixer
  const leftVinylAnchor = new THREE.Object3D();
  leftVinylAnchor.position.set(-0.48, 1.09, 0.08);
  booth.add(leftVinylAnchor);
  const rightMixerAnchor = new THREE.Object3D();
  rightMixerAnchor.position.set(0.0, 1.09, 0.14);
  booth.add(rightMixerAnchor);

  return { booth, platters, vuBars, crossfader, leftVinylAnchor, rightMixerAnchor };
}

const _djLW = new THREE.Vector3(), _djRW = new THREE.Vector3();
export function updateDJPerformanceV15(djBot, djBooth, t, synthEnergy = 0.6, high = 0.5, poleLeft, poleRight) {
  // Spin both vinyl platters; left deck scratches back & forth when synth/FX energy spikes!
  const scratch = synthEnergy > 0.45 ? Math.sin(t * 14.0) * 0.85 : 0;
  djBooth.platters[0].rotation.y = t * 3.5 + scratch;
  djBooth.platters[1].rotation.y = t * 3.5;

  // Slide crossfader smoothly in time with mix/electronic energy
  const cfX = Math.sin(t * 2.4) * 0.055 * (0.4 + synthEnergy * 0.7);
  djBooth.crossfader.position.x = cfX;
  djBooth.vuBars.forEach((b, bi) => {
    b.scale.z = 0.25 + Math.min(1.0, (bi === 0 ? synthEnergy : high) * 1.25);
  });

  // Aim DJ-06's Right Arm -> Left-side vinyl (-0.46, natural uncrossed posture!) & Left Arm -> Crossfader / Right deck (+0.04 -> +0.36)!
  djBooth.leftVinylAnchor.position.set(-0.46 + Math.sin(t * 14.0) * 0.035 * synthEnergy, 1.095, 0.08 + Math.cos(t * 14.0) * 0.025 * synthEnergy);
  djBooth.rightMixerAnchor.position.set(Math.max(-0.02, cfX + 0.04), 1.095, 0.14);
  djBooth.booth.updateWorldMatrix(true, false);
  djBooth.leftVinylAnchor.getWorldPosition(_djRW);
  djBooth.rightMixerAnchor.getWorldPosition(_djLW);

  solveIKArmV14(djBot.playerRightArm, _djRW, poleRight);
  solveIKArmV14(djBot.playerLeftArm,  _djLW, poleLeft);
  setHandCurlV14(djBot.playerLeftArm.handObj, 0.35, 0.08);
  setHandCurlV14(djBot.playerRightArm.handObj, 0.72, 0.05);

  djBot.head.rotation.x = 0.14 + Math.sin(t * 6.4) * 0.12 * (0.4 + synthEnergy);
  djBot.head.rotation.y = Math.sin(t * 1.8) * 0.22;
}
