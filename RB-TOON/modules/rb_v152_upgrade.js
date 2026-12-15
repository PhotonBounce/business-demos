// RB v15.2 PHOTONBOUNCE MASSIVE UPGRADE MODULE
// 1. Sculpted humanoid faces (oval cranium, cheekbones, nose bridge, brow ridge, metallic jawline, blinking eyes)
// 2. Fixed full-mix vocal lip-sync (reliable formant detection + unmistakable hinged 3D jaw & formant glow)
// 3. Pulled-back Auto-Director cameras (zero head/dancer over-zoom!)
// 4. 2 NEW on-demand floor-rising players on glowing hydraulic stage lifts: KEYS-07 (Dual-Tier Synth) & SAX-08 (Tenor Sax)
// 5. Richer humanoid dancer choreography, tuned Guitarists & DJ-06, RoomEnvironment PBR reflections & reactive stage FX!
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { CONCERT_CAMS_V15 } from './rb_audio_cam_v15.js';
import { createPhotonHumanoidV15, makeGlowMatV15, solveIKArmV15 } from './rb_robots_v15.js';

// =========================================================================
// 1. SLEEK SCULPTED HUMANOID FACE, REAL FEET & INDIVIDUAL STAGE OUTFITS (v15.2!)
// =========================================================================
export function upgradeHumanoidFaceV152(bot, accentHex = 0x00e5ff, feminine = false) {
  if (!bot || !bot.head) return;
  // Cycle 1 (v15.3): Warm satin-matte face materials — eliminates harsh studio reflections on faces!
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2232,
    metalness: 0.28,
    roughness: 0.48,
    clearcoat: 0.14,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.26
  });
  const metallicSkin = new THREE.MeshPhysicalMaterial({
    color: feminine ? 0xd9c6d4 : 0xcbd5e1,
    metalness: 0.16,
    roughness: 0.58,
    clearcoat: 0.10,
    clearcoatRoughness: 0.48,
    envMapIntensity: 0.22
  });
  const eyeGlow = makeGlowMatV15(accentHex, 1.55);

  // Clamp existing cranium/head meshes so NO harsh studio box reflections hit robot faces
  bot.head.traverse((m) => {
    if (!m.isMesh || !m.material) return;
    if (m.material.emissiveIntensity && m.material.emissiveIntensity > 0.6) return;
    const mat = m.material.clone();
    if ('roughness' in mat) mat.roughness = Math.max(mat.roughness ?? 0.5, 0.54);
    if ('metalness' in mat) mat.metalness = Math.min(mat.metalness ?? 0.2, 0.22);
    if ('clearcoat' in mat) mat.clearcoat = 0.08;
    if ('envMapIntensity' in mat) mat.envMapIntensity = 0.22;
    m.material = mat;
  });

  // Subtly elongate the base sphere cranium into an organic humanoid oval!
  bot.head.scale.set(0.94, 1.08, 0.98);

  const faceSculpt = new THREE.Group();
  faceSculpt.position.set(0, 0.22, 0.005);
  bot.head.add(faceSculpt);

  // Smooth sculpted cheekbone & brow contours (organic spheres/capsules — ZERO white Lego blocks!)
  const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.088, 8, 14), metallicSkin);
  brow.rotation.z = Math.PI * 0.5;
  brow.position.set(0, 0.056, 0.112);
  faceSculpt.add(brow);

  [-1, 1].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), visorMat);
    cheek.scale.set(0.75, 0.65, 0.55);
    cheek.position.set(sx * 0.058, -0.012, 0.102);
    faceSculpt.add(cheek);

    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0045, 8, 20), metallicSkin);
    ear.rotation.y = Math.PI * 0.5;
    ear.position.set(sx * 0.132, 0.005, -0.005);
    faceSculpt.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), eyeGlow);
    eye.scale.set(1.38, 0.58, 0.55);
    eye.position.set(sx * 0.038, 0.024, 0.128);
    faceSculpt.add(eye);
  });

  // Smooth sculpted metallic nose bridge (graceful capsule profile)
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.032, 8, 12), metallicSkin);
  nose.rotation.x = 0.22;
  nose.position.set(0, -0.002, 0.130);
  faceSculpt.add(nose);

  // Tapered sculpted chin contour
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), metallicSkin);
  chin.scale.set(0.95, 0.58, 0.68);
  chin.position.set(0, -0.095, 0.082);
  faceSculpt.add(chin);

  bot.faceSculpt = faceSculpt;
}

export function applyIndividualStyleAndFeetV152(bot, primaryHex, trimHex = 0x1e293b, accentHex = 0x00e5ff) {
  if (!bot || !bot.root) return;
  const suitMat = new THREE.MeshPhysicalMaterial({
    color: primaryHex,
    metalness: 0.42,
    roughness: 0.36,
    clearcoat: 0.40,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.62
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    metalness: 0.80,
    roughness: 0.26
  });
  const soleGlow = makeGlowMatV15(accentHex, 1.2);

  // Cycle 3 (v15.5): TRUE world-Y armor recoloring so every band member wears a distinct signature stage outfit!
  bot.root.updateMatrixWorld(true);
  const _wp = new THREE.Vector3();
  const isDescendant = (node, ancestor) => {
    let p = node;
    while (p) { if (p === ancestor) return true; p = p.parent; }
    return false;
  };
  bot.root.traverse((obj) => {
    if (!obj.isMesh || !obj.material || !obj.material.color) return;
    if (bot.head && isDescendant(obj, bot.head)) return;
    if (bot.vocalMouth && bot.vocalMouth.group && isDescendant(obj, bot.vocalMouth.group)) return;
    const n = (obj.name || '').toLowerCase();
    if (n.includes('guitar') || n.includes('bass') || n.includes('mic') || n.includes('stick') || n.includes('sax')) return;
    if (obj.geometry && (obj.geometry.type === 'PlaneGeometry' || obj.geometry.type === 'CircleGeometry' || obj.geometry.type === 'RingGeometry')) return;
    obj.getWorldPosition(_wp);
    const c = obj.material.color;
    const isLightArmor = (c.r > 0.50 && c.g > 0.50 && c.b > 0.50);
    const em = obj.material.emissive;
    const isNotGlow = !em || (em.r + em.g + em.b) < 0.08;
    if (isLightArmor && isNotGlow && _wp.y > 0.08) {
      obj.material = suitMat;
    }
  });

  // Add signature tailored stage-jacket belt & shoulder accent trim on torso
  if (bot.torso) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 8, 24), trimMat);
    belt.rotation.x = Math.PI * 0.5;
    belt.position.set(0, -0.02, 0.0);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.024), soleGlow);
    buckle.position.set(0, -0.02, 0.148);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.012, 8, 22), trimMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(0, 0.34, 0.01);
    bot.torso.add(belt, buckle, collar);
  }

  // Replace blocky shoes with contoured, articulated humanoid feet (heel + arch + tapered toe + glow sole!)
  [bot.leftLeg, bot.rightLeg].forEach((leg) => {
    const anchor = leg && (leg.ankle || leg.foot);
    if (!anchor) return;
    anchor.traverse((m) => { if (m.isMesh) m.visible = false; });
    const footGrp = new THREE.Group();
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), trimMat);
    heel.scale.set(0.95, 0.72, 1.05);
    heel.position.set(0, -0.024, -0.025);
    const arch = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.085, 8, 14), suitMat);
    arch.rotation.x = Math.PI * 0.5;
    arch.scale.set(1.05, 1.0, 0.62);
    arch.position.set(0, -0.022, 0.035);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.040, 14, 10), suitMat);
    toe.scale.set(1.05, 0.54, 1.35);
    toe.position.set(0, -0.030, 0.095);
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.135, 6, 12), soleGlow);
    sole.rotation.x = Math.PI * 0.5;
    sole.scale.set(1.05, 1.0, 0.22);
    sole.position.set(0, -0.046, 0.042);
    footGrp.add(heel, arch, toe, sole);
    anchor.add(footGrp);
  });
}

export function attachVisibleHandheldMicV152(singerBot, accentHex = 0x00ffd5) {
  if (!singerBot || !singerBot.playerRightArm || !singerBot.playerRightArm.handPivot) return;
  const micGrp = new THREE.Group();
  micGrp.name = 'singer_handheld_mic';
  micGrp.position.set(0, -0.02, 0.03);
  micGrp.rotation.x = -0.35;
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.012, 0.19, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.22 })
  );
  const grille = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 })
  );
  grille.position.y = 0.11;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.003, 8, 16), makeGlowMatV15(accentHex, 2.0));
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.085;
  micGrp.add(handle, grille, ring);
  singerBot.playerRightArm.handPivot.add(micGrp);
}

// =========================================================================
// 2. CYCLE 2 (v15.4): 3-BAND FORMANT + SYLLABLE-FLUX LIP-SYNC ENGINE
// =========================================================================
const VISEME_SHAPES_V152 = {
  REST: { jaw: 0.00, width: 1.00, round: 1.00, upper: 0.000, glow: 0.04 },
  AH:   { jaw: 0.62, width: 1.08, round: 0.96, upper: 0.016, glow: 1.65 },
  OH:   { jaw: 0.50, width: 0.80, round: 1.24, upper: 0.011, glow: 1.45 },
  EE:   { jaw: 0.28, width: 1.34, round: 0.84, upper: 0.014, glow: 1.35 },
  OO:   { jaw: 0.42, width: 0.66, round: 1.32, upper: 0.009, glow: 1.40 },
  FF:   { jaw: 0.16, width: 1.14, round: 0.92, upper: 0.007, glow: 1.05 },
  SS:   { jaw: 0.20, width: 1.22, round: 0.88, upper: 0.010, glow: 1.15 },
};

let _v154FormantEma = 0.08;
let _v154PrevVocal = 0.0;
let _v154Override = null;

export function setLipSyncTestOverrideV154(viseme = null, level = 0.0) {
  _v154Override = viseme ? { viseme, level } : null;
}

export function computeRobustVocalV152(freqMain, freqMid, freqSide, sampleRate, fftSize, vocalBoost = 1.0, t = 0) {
  if (_v154Override) {
    const lv = _v154Override.level;
    return { vocalScore: lv, leadVoice: lv, duetVoice: lv * 0.85, bgVoice: lv * 0.7, viseme: _v154Override.viseme, f1: lv, f2: lv * 0.8, f3: lv * 0.5 };
  }
  if (!freqMain || freqMain.length < 64) {
    return { vocalScore: 0, leadVoice: 0, duetVoice: 0, bgVoice: 0, viseme: 'REST', f1: 0, f2: 0, f3: 0 };
  }
  const sr = sampleRate || 44100;
  const nFft = fftSize || (freqMain.length * 2);
  const binHz = sr / nFft;
  const maxB = freqMain.length - 1;
  const bOf = (hz) => Math.max(1, Math.min(maxB, Math.round(hz / binHz)));

  const avgBand = (arr, lo, hi) => {
    const a = bOf(lo), b = bOf(hi);
    let s = 0, c = 0;
    for (let i = a; i <= b; i++) { s += (arr[i] || 0); c++; }
    return c ? s / (c * 255) : 0;
  };

  // True 3-band vocal formant decomposition: F1 (260-750Hz), F2 (800-2400Hz), F3 sibilants (2600-5800Hz)
  const f1 = avgBand(freqMain, 260, 750);
  const f2 = avgBand(freqMain, 800, 2400);
  const f3 = avgBand(freqMain, 2600, 5800);
  const sub = avgBand(freqMain, 35, 130);
  const midCenter = freqMid ? avgBand(freqMid, 280, 3200) : (f1 + f2) * 0.5;
  const sideBand  = freqSide ? avgBand(freqSide, 280, 3200) : midCenter * 0.55;

  const centerBonus = midCenter > sideBand * 0.82 ? 1.28 : 0.90;
  const rawFormant = (f1 * 0.52 + f2 * 0.72 + f3 * 0.24) * centerBonus * vocalBoost;
  const vocalPurity = rawFormant > sub * 0.44 ? 1.0 : 0.30;

  // Syllable-flux adaptive baseline: closes mouth cleanly between phrases and snaps open on vocal onsets
  _v154FormantEma = _v154FormantEma * 0.92 + rawFormant * 0.08;
  const flux = Math.max(0, rawFormant - _v154FormantEma * 0.68);
  const instantScore = Math.max(0, Math.min(1.0, ((rawFormant * 0.65 + flux * 1.35) * vocalPurity - 0.055) * 2.85));
  // Fast attack (0.65), clean syllable release (0.34)
  const alpha = instantScore > _v154PrevVocal ? 0.65 : 0.34;
  const vocalScore = _v154PrevVocal + (instantScore - _v154PrevVocal) * alpha;
  _v154PrevVocal = vocalScore;

  let viseme = 'REST';
  if (vocalScore > 0.07) {
    const f2f1 = f2 / Math.max(0.025, f1);
    const f3f1 = f3 / Math.max(0.025, f1);
    if (f3f1 > 1.22 && f3 > 0.14) viseme = 'SS';
    else if (f2f1 > 1.38) viseme = 'EE';
    else if (f2f1 < 0.62) viseme = 'OO';
    else if (f2f1 < 0.84) viseme = 'OH';
    else if (vocalScore > 0.36) viseme = 'AH';
    else viseme = 'FF';
  }

  const leadVoice = vocalScore;
  const duetVoice = vocalScore > 0.14 ? vocalScore * (0.68 + 0.32 * Math.sin(t * 1.15)) : 0;
  const bgVoice   = vocalScore > 0.24 ? vocalScore * 0.82 : 0;
  return { vocalScore, leadVoice, duetVoice, bgVoice, viseme, f1, f2, f3 };
}

export function applyExpressiveLipSyncV152(robot, vocalLevel, visemeName = 'REST', t = 0) {
  const vm = robot && robot.vocalMouth;
  if (!vm) return;
  const active = vocalLevel > 0.04 && visemeName !== 'REST';
  const target = active ? (VISEME_SHAPES_V152[visemeName] || VISEME_SHAPES_V152.AH) : VISEME_SHAPES_V152.REST;
  const amp = active ? Math.min(1.0, 0.38 + vocalLevel * 0.82) : 0.0;

  // Spring-damped fast attack / crisp release on hinged jaw, lip spread & lip rounding!
  const atk = active ? 0.52 : 0.32;
  vm.curJaw   = THREE.MathUtils.lerp(vm.curJaw || 0, target.jaw * amp, atk);
  vm.curWidth = THREE.MathUtils.lerp(vm.curWidth || 1.0, active ? target.width : 1.0, 0.42);
  vm.curRound = THREE.MathUtils.lerp(vm.curRound || 1.0, active ? target.round : 1.0, 0.40);

  if (vm.jawHinge) vm.jawHinge.rotation.x = vm.curJaw;
  if (vm.upperLip) {
    vm.upperLip.position.y = target.upper * amp;
    vm.upperLip.scale.set(vm.curWidth, 1.0, vm.curRound);
  }
  if (vm.lowerLip) {
    vm.lowerLip.scale.set(vm.curWidth, 1.0, vm.curRound);
    vm.lowerLip.position.y = -vm.curJaw * 0.022;
  }
  if (vm.cavityGroup) vm.cavityGroup.visible = vm.curJaw > 0.035;
  if (vm.upperTeeth) vm.upperTeeth.visible = vm.curJaw > 0.07;
  if (vm.lowerTeeth) vm.lowerTeeth.visible = vm.curJaw > 0.11;
  if (vm.formantBar && vm.formantBar.material) {
    vm.formantBar.material.emissiveIntensity = active ? target.glow * amp : 0.04;
  }
  // Subtle vocal phrasing micro-head-nod when singing strongly
  if (robot.head && active && vocalLevel > 0.30) {
    robot.head.rotation.x += Math.sin(t * 9.5) * 0.015 * vocalLevel;
  }
  vm.activeViseme = active ? visemeName : 'REST';
}

// =========================================================================
// 3. PULLED-BACK CINEMATIC CAMERAS (zero forehead/head or dancer over-zoom!)
// =========================================================================
export const CONCERT_CAMS_V152 = {
  ...CONCERT_CAMS_V15,
  wide:        { label: 'Wide Arena Hero',              pos: new THREE.Vector3(0.0,  2.85,  8.85), look: new THREE.Vector3(0.0,  1.25,  0.15) },
  singer_face: { label: 'Lead Singer Medium + Lip-Sync',pos: new THREE.Vector3(-0.20, 1.62, 4.05), look: new THREE.Vector3(-0.45, 1.38, 2.05) },
  duet_close:  { label: 'Duet Singers Medium Shot',     pos: new THREE.Vector3(1.45,  1.58, 4.35), look: new THREE.Vector3(0.25,  1.34, 2.05) },
  divas_close: { label: 'Dancers Full-Body Groove',     pos: new THREE.Vector3(-1.35, 1.55, 5.15), look: new THREE.Vector3(-4.10, 1.05, 0.45) },
  fret_macro:  { label: 'Lead Guitar Medium Shot',      pos: new THREE.Vector3(-1.05, 1.55, 3.85), look: new THREE.Vector3(-2.55, 1.24, 1.15) },
  bass_close:  { label: 'Bass Guitar Medium Shot',      pos: new THREE.Vector3(1.15,  1.55, 3.85), look: new THREE.Vector3(2.65,  1.24, 1.15) },
  drums_close: { label: 'RISHAD-03 Drummer Hero',       pos: new THREE.Vector3(0.35,  2.15, 0.85), look: new THREE.Vector3(0.0,   1.28, -2.52) },
  dj_booth:    { label: 'DJ-06 Turntables & Mixer',     pos: new THREE.Vector3(2.75,  1.88, 3.85), look: new THREE.Vector3(4.58,  1.28, 0.45) },
  keys_lift:   { label: 'KEYS-07 Floor-Lift Synth',     pos: new THREE.Vector3(-2.15, 1.85, 1.95), look: new THREE.Vector3(-3.85, 1.25, -1.65) },
  sax_lift:    { label: 'SAX-08 Floor-Lift Tenor Sax',  pos: new THREE.Vector3(2.05,  1.78, 1.95), look: new THREE.Vector3(3.75,  1.28, -1.55) },
};

export function createConcertDirectorV152() {
  let mode = 'auto';
  let currentKey = 'wide';
  let lastSwitchMs = 0;
  const cycleOrder = ['wide', 'drums_close', 'singer_face', 'divas_close', 'fret_macro', 'dj_booth', 'wide', 'bass_close', 'duet_close', 'keys_lift', 'sax_lift'];
  let cycleIdx = 0;

  return {
    getMode: () => mode,
    setMode: (m) => {
      mode = m;
      if (m !== 'auto' && CONCERT_CAMS_V152[m]) currentKey = m;
    },
    getLabel: () => (mode === 'auto' ? `AUTO · ${CONCERT_CAMS_V152[currentKey].label}` : CONCERT_CAMS_V152[currentKey].label),
    update: (nowMs, { isPlaying = false } = {}) => {
      if (mode !== 'auto') return currentKey;
      if (nowMs - lastSwitchMs > (isPlaying ? 6200 : 8000)) {
        lastSwitchMs = nowMs;
        cycleIdx = (cycleIdx + 1) % cycleOrder.length;
        currentKey = cycleOrder[cycleIdx];
      }
      return currentKey;
    },
    computeCameraPose: (key, t, outPos, outLook) => {
      const c = CONCERT_CAMS_V152[key] || CONCERT_CAMS_V152.wide;
      outPos.copy(c.pos);
      outLook.copy(c.look);
      // Gentle cinematic dolly drift (never zooms into foreheads!)
      outPos.x += Math.sin(t * 0.24) * (key === 'wide' ? 0.65 : 0.22);
      outPos.y += Math.sin(t * 0.36) * 0.08;
    }
  };
}

// =========================================================================
// 4. TWO ON-DEMAND FLOOR-RISING VIRTUOSO PLAYERS (KEYS-07 & SAX-08)
// =========================================================================
function buildHydraulicLiftPlatform(scene, x, z, accentHex) {
  const liftGroup = new THREE.Group();
  liftGroup.position.set(x, 0, z);
  scene.add(liftGroup);

  const deckMat = new THREE.MeshPhysicalMaterial({ color: 0x161c2c, metalness: 0.85, roughness: 0.20, clearcoat: 0.9 });
  const glowMat = makeGlowMatV15(accentHex, 2.2);

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.14, 36), deckMat);
  deck.position.y = -0.07;
  liftGroup.add(deck);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.025, 10, 40), glowMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.01;
  liftGroup.add(rim);

  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.4, 20), new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.92, roughness: 0.22 }));
  piston.position.y = -1.28;
  liftGroup.add(piston);

  // Flush stage floor hatch ring (always visible on stage floor!)
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.018, 8, 40), glowMat);
  floorRing.rotation.x = Math.PI * 0.5;
  floorRing.position.set(x, 0.012, z);
  scene.add(floorRing);

  return { liftGroup, rimMat: glowMat };
}

export function createFloorLiftPlayersV152(scene, mats) {
  // --- A. KEYS-07 (Illuminated Dual-Tier Synth Console on Left-Rear Hydraulic Floor Lift) ---
  const keysLift = buildHydraulicLiftPlatform(scene, -3.85, -1.65, 0x38bdf8);
  const keysBot = createPhotonHumanoidV15(scene, mats, {
    name: 'KEYS-07', style: 'rocker', pos: [0, 0, 0], rotY: 0.45, accentHex: 0x38bdf8, scale: 1.01, isSinger: false
  });
  upgradeHumanoidFaceV152(keysBot, 0x38bdf8, false);
  keysLift.liftGroup.add(keysBot.root);

  // Dual-tier illuminated synthesizer console
  const synthGroup = new THREE.Group();
  synthGroup.position.set(0.26, 0.96, 0.52);
  synthGroup.rotation.y = 0.45;
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x111827, metalness: 0.80, roughness: 0.22, clearcoat: 0.9 });
  const keyStandL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 0.42), bodyMat);
  keyStandL.position.set(-0.56, -0.48, 0);
  const keyStandR = keyStandL.clone();
  keyStandR.position.x = 0.56;
  const lowerBoard = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.10, 0.42), bodyMat);
  const upperBoard = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.32), bodyMat);
  upperBoard.position.set(0, 0.24, -0.06);
  upperBoard.rotation.x = 0.24;
  synthGroup.add(keyStandL, keyStandR, lowerBoard, upperBoard);

  const ledKeys = [];
  for (let i = 0; i < 16; i++) {
    const km = makeGlowMatV15(0x38bdf8, 0.35);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.025, 0.16), km);
    k.position.set(-0.52 + i * 0.069, 0.06, 0.09);
    synthGroup.add(k);
    ledKeys.push(km);
  }
  keysLift.liftGroup.add(synthGroup);

  // --- B. SAX-08 (Gleaming Brass Tenor Saxophonist on Right-Rear Hydraulic Floor Lift) ---
  const saxLift = buildHydraulicLiftPlatform(scene, 3.75, -1.55, 0xfbbf24);
  const saxBot = createPhotonHumanoidV15(scene, mats, {
    name: 'SAX-08', style: 'rocker', pos: [0, 0, 0], rotY: -0.45, accentHex: 0xfbbf24, scale: 1.02, isSinger: false
  });
  upgradeHumanoidFaceV152(saxBot, 0xfbbf24, false);
  saxLift.liftGroup.add(saxBot.root);

  // Sculpted brass tenor saxophone attached cleanly to saxBot torso
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xf5c443, metalness: 0.96, roughness: 0.12, clearcoat: 1.0 });
  const saxGroup = new THREE.Group();
  saxGroup.position.set(0.04, 0.18, 0.24);
  saxGroup.rotation.set(0.18, -0.18, -0.25);
  const saxTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.046, 0.56, 18), brassMat);
  const saxBow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.036, 12, 22, Math.PI), brassMat);
  saxBow.position.set(0.075, -0.28, 0);
  saxBow.rotation.z = Math.PI;
  const saxBell = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.038, 0.20, 22, 1, true), brassMat);
  saxBell.position.set(0.15, -0.18, 0.02);
  saxBell.rotation.z = -0.18;
  const saxBellGlow = new THREE.Mesh(new THREE.CircleGeometry(0.088, 20), makeGlowMatV15(0xfbbf24, 1.6));
  saxBellGlow.position.set(0.165, -0.08, 0.02);
  saxBellGlow.rotation.x = -Math.PI * 0.5;
  const saxNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.020, 0.22, 12), brassMat);
  saxNeck.position.set(-0.02, 0.34, -0.06);
  saxNeck.rotation.x = -0.58;
  saxGroup.add(saxTube, saxBow, saxBell, saxBellGlow, saxNeck);
  saxBot.torso.add(saxGroup);

  let manualForceUp = true; // default UP so Dmitri immediately sees them, or auto-demand on toggle!
  let keysLiftY = 0.0, saxLiftY = 0.0;

  return {
    keysBot,
    saxBot,
    toggleForce: () => { manualForceUp = !manualForceUp; return manualForceUp; },
    isForcedUp: () => manualForceUp,
    update(t, mid, high, bass, isPlaying, poleLeft, poleRight) {
      // Smooth hydraulic rise/lower on demand (or when forced up)
      const wantKeys = manualForceUp || (!isPlaying) || (mid > 0.22);
      const wantSax  = manualForceUp || (!isPlaying) || (mid > 0.32 || high > 0.34);
      keysLiftY = THREE.MathUtils.lerp(keysLiftY, wantKeys ? 0.0 : -2.35, 0.045);
      saxLiftY  = THREE.MathUtils.lerp(saxLiftY,  wantSax  ? 0.0 : -2.35, 0.045);
      keysLift.liftGroup.position.y = keysLiftY;
      saxLift.liftGroup.position.y  = saxLiftY;

      // KEYS-07 lively piano/synth playing!
      keysBot.torso.rotation.y = Math.sin(t * 2.2) * 0.12;
      keysBot.head.rotation.x  = 0.12 + Math.sin(t * 4.4) * 0.08;
      const lx = -3.85 + 0.05 + Math.sin(t * 3.8) * 0.22;
      const rx = -3.85 + 0.42 + Math.cos(t * 4.6) * 0.24;
      solveIKArmV15(keysBot.playerLeftArm,  new THREE.Vector3(lx, keysLiftY + 1.06 + Math.abs(Math.sin(t * 9.0)) * 0.04, -1.16), poleLeft);
      solveIKArmV15(keysBot.playerRightArm, new THREE.Vector3(rx, keysLiftY + 1.06 + Math.abs(Math.cos(t * 11.0)) * 0.04, -1.12), poleRight);
      const activeKey = Math.abs(Math.floor(t * 8.0)) % ledKeys.length;
      ledKeys.forEach((km, idx) => {
        km.emissiveIntensity = (idx === activeKey || idx === (activeKey + 4) % ledKeys.length) ? (1.8 + mid * 2.2) : 0.22;
      });

      // SAX-08 expressive jazz lean & bell glow!
      saxBot.torso.rotation.x = -0.06 - mid * 0.14 + Math.sin(t * 1.9) * 0.06;
      saxBot.torso.rotation.y = Math.sin(t * 1.4) * 0.16;
      saxBot.head.rotation.x  = -0.08 - mid * 0.08;
      solveIKArmV15(saxBot.playerLeftArm,  new THREE.Vector3(3.62, saxLiftY + 1.38, -1.28), poleLeft);
      solveIKArmV15(saxBot.playerRightArm, new THREE.Vector3(3.86, saxLiftY + 1.18, -1.26), poleRight);
      saxBellGlow.material.emissiveIntensity = 0.8 + mid * 2.6;
    }
  };
}

// =========================================================================
// 5. STUDIO PBR REFLECTIONS, SOUND-REACTIVE STAGE RINGS & ENHANCED DANCERS
// =========================================================================
export function enhanceStageEnvironmentV152(renderer, scene) {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    // Cycle 1 (v15.3): Dimmed environment reflections (0.92 -> 0.32) for clean, non-glare faces
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.32;
  } catch (e) {}

  // Glossy sound-reactive concentric floor mirror rings + LED EQ columns
  const rings = [];
  const ringColors = [0x00e5ff, 0xa855f7, 0xffb830];
  for (let i = 0; i < 3; i++) {
    const mat = makeGlowMatV15(ringColors[i], 0.8);
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.8 + i * 1.65, 0.022, 8, 72), mat);
    r.rotation.x = Math.PI * 0.5;
    r.position.set(0, 0.015, 0.15);
    scene.add(r);
    rings.push({ mesh: r, mat });
  }

  const eqBars = [];
  for (let i = 0; i < 16; i++) {
    const col = i % 2 === 0 ? 0x0ea5e9 : 0x8b5cf6;
    const mat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.42,
      roughness: 0.4, metalness: 0.2, transparent: true, opacity: 0.46
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.10), mat);
    bar.position.set(-5.25 + i * 0.70, 0.5, -4.65);
    scene.add(bar);
    eqBars.push({ bar, mat });
  }

  return {
    update(t, bass, mid, high) {
      rings.forEach((rg, idx) => {
        const e = idx === 0 ? bass : (idx === 1 ? mid : high);
        rg.mat.emissiveIntensity = 0.28 + e * 1.15;
        const sc = 1.0 + e * 0.020;
        rg.mesh.scale.set(sc, sc, 1);
      });
      eqBars.forEach((eb, i) => {
        const wave = 0.28 + Math.abs(Math.sin(t * 4.5 + i * 0.55)) * (0.45 + (i < 6 ? bass : (i < 11 ? mid : high)) * 1.6);
        eb.bar.scale.y = Math.max(0.22, wave);
        eb.bar.position.y = eb.bar.scale.y * 0.5;
        eb.mat.emissiveIntensity = 0.25 + wave * 0.32;
      });
    }
  };
}

export function enhanceHumanoidDancersV152(divas, t, bass, mid) {
  divas.forEach((d, i) => {
    const ph = t * 3.6 + (d.dancePhase || i * 1.2);
    // Expressive humanoid torso sway, shoulder pop & hip groove
    if (d.torso) {
      d.torso.rotation.z = Math.sin(ph) * (0.08 + bass * 0.10);
      d.torso.rotation.y = Math.cos(ph * 0.5) * (0.14 + mid * 0.12);
    }
    if (d.head) {
      d.head.rotation.y = Math.sin(ph * 0.5 + 0.4) * 0.22;
      d.head.rotation.z = -Math.sin(ph) * 0.07;
    }
  });
}
