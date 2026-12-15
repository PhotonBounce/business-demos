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

  // Cycle 4 (v15.6): Articulated left/right expressive eyebrows + blinking eyes + crisp iris highlights!
  bot.faceEyes = [];
  bot.faceBrows = [];
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach((sx) => {
    const browSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.036, 6, 12), metallicSkin);
    browSeg.rotation.z = Math.PI * 0.5 + sx * 0.12;
    browSeg.position.set(sx * 0.038, 0.056, 0.120);
    faceSculpt.add(browSeg);
    bot.faceBrows.push({ mesh: browSeg, sx, baseY: 0.056, baseRot: Math.PI * 0.5 + sx * 0.12 });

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
    const irisDot = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), pupilMat);
    irisDot.position.set(sx * 0.003, 0.003, 0.011);
    eye.add(irisDot);
    faceSculpt.add(eye);
    bot.faceEyes.push(eye);
  });
  bot.blinkPhase = Math.random() * 5.0;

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

const _SHARED_TONGUE_GEO = new THREE.SphereGeometry(0.018, 12, 8);
const _SHARED_TONGUE_MAT = new THREE.MeshStandardMaterial({ color: 0xe15b76, roughness: 0.55, metalness: 0.05 });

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
  if (vm.cavityGroup) {
    vm.cavityGroup.visible = vm.curJaw > 0.035;
    // v15.23: Attach shared sculpted inner tongue once (strictly 0 runtime Geometry/Material allocs!)
    if (!vm._tongueMesh) {
      const tongue = new THREE.Mesh(_SHARED_TONGUE_GEO, _SHARED_TONGUE_MAT);
      tongue.scale.set(1.25, 0.36, 1.05);
      tongue.position.set(0, -0.014, 0.012);
      vm.cavityGroup.add(tongue);
      vm._tongueMesh = tongue;
    }
    vm._tongueMesh.position.y = -0.014 + (visemeName === 'EE' || visemeName === 'SS' ? 0.005 : -0.002);
  }
  if (vm.upperTeeth) vm.upperTeeth.visible = vm.curJaw > 0.07;
  if (vm.lowerTeeth) vm.lowerTeeth.visible = vm.curJaw > 0.11;
  if (vm.formantBar && vm.formantBar.material) {
    vm.formantBar.material.emissiveIntensity = active ? target.glow * amp : 0.04;
  }
  // Subtle vocal phrasing micro-head-nod & chest breath when singing strongly (v15.13!)
  if (robot.head && active && vocalLevel > 0.25) {
    robot.head.rotation.x += Math.sin(t * 9.5) * 0.018 * vocalLevel;
  }
  if (robot.torso) {
    const breath = active ? (1.0 + vocalLevel * 0.016) : 1.0;
    robot.torso.scale.y = THREE.MathUtils.lerp(robot.torso.scale.y || 1.0, breath, 0.22);
  }
  vm.activeViseme = active ? visemeName : 'REST';
}

// =========================================================================
// 3. v15.13 DYNAMIC LIVE WORLD-POSITION CHARACTER-TRACKING CAMERAS
//    Every character shot frames and focuses the EXACT performing robot!
// =========================================================================
export const CONCERT_CAMS_V152 = {
  ...CONCERT_CAMS_V15,
  wide:        { label: 'Wide Arena Hero',              pos: new THREE.Vector3(0.0,  2.85,  8.85), look: new THREE.Vector3(0.0,  1.25,  0.15) },
  singer_face: { label: 'VOX-04 Lead Singer Focus',     pos: new THREE.Vector3(-0.42, 1.56, 4.10), look: new THREE.Vector3(-0.55, 1.38, 2.05) },
  duet_close:  { label: 'DUET-05 Co-Soloist Focus',     pos: new THREE.Vector3(0.62,  1.52, 4.05), look: new THREE.Vector3(0.85,  1.34, 2.00) },
  divas_close: { label: 'Dancers Trio Full-Body Focus', pos: new THREE.Vector3(-3.35, 1.55, 3.65), look: new THREE.Vector3(-4.65, 1.12, 0.55) },
  fret_macro:  { label: 'LEAD-01 Guitar & Fret Focus',  pos: new THREE.Vector3(-2.12, 1.38, 3.35), look: new THREE.Vector3(-2.65, 1.18, 1.15) },
  bass_close:  { label: 'BASS-02 Bass & Fret Focus',    pos: new THREE.Vector3(2.22,  1.38, 3.25), look: new THREE.Vector3(2.85,  1.18, 1.05) },
  drums_close: { label: 'RISHAD-03 Drummer Focus',      pos: new THREE.Vector3(0.18,  2.05, 0.45), look: new THREE.Vector3(0.0,   1.32, -2.52) },
  dj_booth:    { label: 'DJ-06 Turntables & Mixer',     pos: new THREE.Vector3(3.75,  1.72, 2.55), look: new THREE.Vector3(4.72,  1.25, 0.06) },
  keys_lift:   { label: 'KEYS-07 Synth Lift Focus',     pos: new THREE.Vector3(-2.65, 1.65, 0.65), look: new THREE.Vector3(-3.85, 1.22, -1.65) },
  sax_lift:    { label: 'SAX-08 Tenor Sax Lift Focus',  pos: new THREE.Vector3(2.55,  1.65, 0.75), look: new THREE.Vector3(3.75,  1.25, -1.55) },
};

const _camTrackPos = new THREE.Vector3();
const _camFwd = new THREE.Vector3();

export function createConcertDirectorV152() {
  let mode = 'auto';
  let currentKey = 'wide';
  let lastSwitchMs = 0;
  let performers = {};
  const cycleOrder = ['wide', 'singer_face', 'fret_macro', 'drums_close', 'bass_close', 'divas_close', 'dj_booth', 'wide', 'keys_lift', 'sax_lift'];
  let cycleIdx = 0;

  // Per-character framing specs (distance in front of performer along their facing vector, eye height, look height)
  const trackSpecs = {
    singer_face: { dist: 2.52, camY: 1.66, lookY: 1.48, drift: 0.10 },
    duet_close:  { dist: 2.30, camY: 1.58, lookY: 1.40, drift: 0.10 },
    fret_macro:  { dist: 2.68, camY: 1.54, lookY: 1.32, drift: 0.12 },
    bass_close:  { dist: 2.70, camY: 1.54, lookY: 1.32, drift: 0.12 },
    drums_close: { dist: 3.05, camY: 2.15, lookY: 1.40, drift: 0.14 },
    dj_booth:    { dist: 2.75, camY: 1.84, lookY: 1.36, drift: 0.12 },
    keys_lift:   { dist: 2.55, camY: 1.82, lookY: 1.24, drift: 0.10 },
    sax_lift:    { dist: 2.68, camY: 1.76, lookY: 1.36, drift: 0.12 },
    divas_close: { dist: 3.35, camY: 1.32, lookY: 1.02, drift: 0.12 },
  };

  return {
    bindPerformers: (map) => { performers = map || {}; },
    getAssertionState: () => ({
      camKey: currentKey,
      banner: CONCERT_CAMS_V152[currentKey] ? CONCERT_CAMS_V152[currentKey].label : 'Wide',
      targetName: performers[currentKey] ? (performers[currentKey].name || currentKey) : 'STAGE_WIDE',
      match: currentKey === 'wide' || !!performers[currentKey]
    }),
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
      const bot = performers[key];
      const spec = trackSpecs[key];
      if (bot && bot.root && spec) {
        bot.root.updateWorldMatrix(true, false);
        bot.root.getWorldPosition(_camTrackPos);
        const ry = bot.root.rotation ? bot.root.rotation.y : 0;
        _camFwd.set(Math.sin(ry), 0, Math.cos(ry)).normalize();
        outLook.set(_camTrackPos.x, _camTrackPos.y + spec.lookY, _camTrackPos.z);
        outPos.set(
          _camTrackPos.x + _camFwd.x * spec.dist + Math.sin(t * 0.25) * spec.drift,
          _camTrackPos.y + spec.camY + Math.sin(t * 0.35) * 0.04,
          _camTrackPos.z + _camFwd.z * spec.dist
        );
        return;
      }
      const c = CONCERT_CAMS_V152[key] || CONCERT_CAMS_V152.wide;
      outPos.copy(c.pos);
      outLook.copy(c.look);
      outPos.x += Math.sin(t * 0.24) * (key === 'wide' ? 0.65 : 0.16);
      outPos.y += Math.sin(t * 0.36) * 0.06;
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

  // v15.24: Sleek open-top angled stage synthesizer (NO blocking upper wall — hands 100% visible on keys from camera side!)
  const synthGroup = new THREE.Group();
  synthGroup.position.set(0.24, 0.94, 0.46);
  synthGroup.rotation.y = 0.45;
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x111827, metalness: 0.80, roughness: 0.22, clearcoat: 0.9 });
  const keyStandL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.34), bodyMat);
  keyStandL.position.set(-0.58, -0.46, 0);
  const keyStandR = keyStandL.clone();
  keyStandR.position.x = 0.58;
  const keyBedGroup = new THREE.Group();
  keyBedGroup.rotation.x = 0.22; // Tilt keybed toward audience/camera so keys & hands are 100% visible!
  const lowerBoard = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 0.36), bodyMat);
  keyBedGroup.add(lowerBoard);
  synthGroup.add(keyStandL, keyStandR, keyBedGroup);

  const ledKeys = [];
  const keyMeshes = [];
  const blackKeyMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.35, metalness: 0.3 });
  for (let i = 0; i < 16; i++) {
    const km = makeGlowMatV15(0x38bdf8, 0.45);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.022, 0.22), km);
    k.position.set(-0.52 + i * 0.069, 0.042, 0.03);
    keyBedGroup.add(k);
    ledKeys.push(km);
    keyMeshes.push(k);
    if (i < 15 && (i % 7 !== 2) && (i % 7 !== 6)) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.13), blackKeyMat);
      bk.position.set(-0.485 + i * 0.069, 0.052, -0.02);
      keyBedGroup.add(bk);
    }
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
  // v15.29: Pearl-inlay brass key studs along sax body (zero per-frame alloc)
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.2, metalness: 0.25 });
  const studGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.008, 10);
  for (let si = 0; si < 6; si++) {
    const st = new THREE.Mesh(studGeo, pearlMat);
    st.rotation.x = Math.PI * 0.5;
    st.position.set(0.0, 0.16 - si * 0.065, 0.036);
    saxGroup.add(st);
  }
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

      // v15.24: Precision open-top keybed finger contact for KEYS-07 (hands clearly on TOP of keys, zero alloc!)
      keysBot.torso.rotation.y = Math.sin(t * 2.2) * 0.10;
      keysBot.head.rotation.x  = 0.18 + Math.sin(t * 4.4) * 0.06;
      const _kL = keysBot._kL || (keysBot._kL = new THREE.Vector3());
      const _kR = keysBot._kR || (keysBot._kR = new THREE.Vector3());
      const lx = -3.85 + 0.42 + Math.sin(t * 3.8) * 0.14;
      const rx = -3.85 + 0.02 + Math.cos(t * 4.6) * 0.14;
      _kL.set(lx, keysLiftY + 1.03 + Math.abs(Math.sin(t * 9.0)) * 0.025, -1.24);
      _kR.set(rx, keysLiftY + 1.03 + Math.abs(Math.cos(t * 11.0)) * 0.025, -1.08);
      solveIKArmV15(keysBot.playerLeftArm,  _kL, poleLeft);
      solveIKArmV15(keysBot.playerRightArm, _kR, poleRight);
      // v15.25: Pitch pianist wrists forward/downward so palms face naturally onto the keybed
      if (keysBot.playerLeftArm.handPivot)  keysBot.playerLeftArm.handPivot.rotation.x  = 0.52;
      if (keysBot.playerRightArm.handPivot) keysBot.playerRightArm.handPivot.rotation.x = 0.52;
      const activeKey = Math.abs(Math.floor(t * 8.0)) % ledKeys.length;
      ledKeys.forEach((km, idx) => {
        const pressed = (idx === activeKey || idx === (activeKey + 4) % ledKeys.length);
        km.emissiveIntensity = pressed ? (1.8 + mid * 2.2) : 0.32;
        if (keyMeshes[idx]) keyMeshes[idx].position.y = pressed ? 0.034 : 0.042;
      });

      // Cycle 6 (v15.8): Precision sax-key & mouthpiece alignment for SAX-08 (contact tolerance <= 2cm)
      saxBot.torso.rotation.x = -0.05 - mid * 0.11 + Math.sin(t * 1.9) * 0.05;
      saxBot.torso.rotation.y = Math.sin(t * 1.4) * 0.12;
      saxBot.head.rotation.x  = 0.04 - mid * 0.06;
      solveIKArmV15(saxBot.playerLeftArm,  new THREE.Vector3(3.69, saxLiftY + 1.33, -1.30), poleLeft);
      solveIKArmV15(saxBot.playerRightArm, new THREE.Vector3(3.84, saxLiftY + 1.15, -1.28), poleRight);
      // v15.20: Smooth harmonic brass bell shimmer & subtle reed sway on SAX-08 (zero per-frame alloc)
      saxBellGlow.material.emissiveIntensity = 0.85 + mid * 2.1 + Math.sin(t * 7.5) * 0.25;
      saxGroup.rotation.z = -0.25 + Math.sin(t * 2.4) * 0.035;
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

  // Cycle 5 (v15.7): Broadcast Stage Architecture — Guitar/Bass Amp Stacks, Front Monitor Wedges, Drum Riser & Soft Volumetric Beams!
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x11141c, roughness: 0.72, metalness: 0.25 });
  const grilleMat = new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.85, metalness: 0.15 });
  const trimGold = new THREE.MeshStandardMaterial({ color: 0xd4a64a, roughness: 0.38, metalness: 0.78 });
  const ledGreen = makeGlowMatV15(0x10b981, 1.4);

  // Dual Backline Amp Stacks (left for LEAD-01, right for BASS-02)
  [[-3.15, -3.15, 0.28], [3.15, -3.15, -0.28]].forEach(([ax, az, rotY]) => {
    const stack = new THREE.Group();
    stack.position.set(ax, 0, az);
    stack.rotation.y = rotY;
    const lowerCab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.46), cabMat);
    lowerCab.position.y = 0.44;
    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.42), cabMat);
    upperCab.position.y = 1.29;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.36), cabMat);
    head.position.y = 1.84;
    const grille1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.76, 0.03), grilleMat);
    grille1.position.set(0, 0.44, 0.225);
    const grille2 = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.70, 0.03), grilleMat);
    grille2.position.set(0, 1.29, 0.205);
    const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.035, 0.03), trimGold);
    goldStrip.position.set(0, 1.84, 0.175);
    const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), ledGreen);
    pwrLed.position.set(0.32, 1.84, 0.19);
    stack.add(lowerCab, upperCab, head, grille1, grille2, goldStrip, pwrLed);
    scene.add(stack);
  });

  // 3 Angled Front-Stage Floor Monitor Wedges
  [[-1.65, 3.05, -0.20], [0.0, 3.22, 0.0], [1.65, 3.05, 0.20]].forEach(([wx, wz, ry]) => {
    const wedge = new THREE.Group();
    wedge.position.set(wx, 0.14, wz);
    wedge.rotation.set(-0.42, ry, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.36), cabMat);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.20, 0.03), grilleMat);
    face.position.set(0, 0, -0.175);
    wedge.add(box, face);
    scene.add(wedge);
  });

  // Illuminated Circular Drum Riser Rim under RISHAD-03
  const riserDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.16, 40), cabMat);
  riserDeck.position.set(0, 0.04, -2.52);
  const riserRim = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.020, 8, 48), makeGlowMatV15(0xf59e0b, 0.85));
  riserRim.rotation.x = Math.PI * 0.5;
  riserRim.position.set(0, 0.125, -2.52);
  scene.add(riserDeck, riserRim);

  // v15.37: Sleek low-profile front stage footlight LED bars (zero occlusion, shared geometry/mat)
  const footGeo = new THREE.BoxGeometry(1.15, 0.035, 0.06);
  const footMat = makeGlowMatV15(0x38bdf8, 0.95);
  [-2.6, 0.0, 2.6].forEach((fx) => {
    const fb = new THREE.Mesh(footGeo, footMat);
    fb.position.set(fx, 0.02, 3.42);
    scene.add(fb);
  });

  // Cycle 7 (v15.9): Mobile & prefers-reduced-motion beam gate to protect phone FPS!
  const reducedMotion = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const beamsEnabled = !(typeof window !== 'undefined' && (window.innerWidth < 768 || reducedMotion));

  // Soft Low-Alpha Overhead Volumetric Spotlight Cones (cinematic depth, zero face glare; gated on mobile/reduced-motion)
  const beamMeshes = [];
  if (beamsEnabled) {
    [[-3.6, 0x0ea5e9], [0.0, 0xf8fafc], [3.6, 0xa855f7]].forEach(([bx, bcol]) => {
      const bMat = new THREE.MeshBasicMaterial({
        color: bcol, transparent: true, opacity: 0.040, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 2.35, 8.8, 20, 1, true), bMat);
      cone.position.set(bx, 4.4, -0.35);
      cone.rotation.z = bx * -0.055;
      scene.add(cone);
      beamMeshes.push({ cone, mat: bMat });
    });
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
      beamMeshes.forEach((bm, idx) => {
        bm.mat.opacity = 0.032 + (idx === 1 ? mid : bass) * 0.032;
      });
    }
  };
}

export function updateExpressiveFacesV156(robots, t, bass = 0, mid = 0, vocalScore = 0) {
  for (let i = 0; i < robots.length; i++) {
    const bot = robots[i];
    if (!bot) continue;
    // Natural staggered blink every ~4.2s
    if (bot.faceEyes && bot.faceEyes.length) {
      const cyc = (t + (bot.blinkPhase || i * 0.9)) % 4.3;
      const blink = (cyc > 4.14) ? Math.max(0.08, 1.0 - Math.sin(((cyc - 4.14) / 0.16) * Math.PI) * 0.92) : 1.0;
      for (const eye of bot.faceEyes) {
        eye.scale.y = 0.58 * blink;
      }
    }
    // Expressive eyebrow lift on vocal/mid peaks & rock furrow on heavy bass drops
    if (bot.faceBrows && bot.faceBrows.length) {
      const lift = Math.min(0.012, (vocalScore * 0.008 + mid * 0.006));
      const tilt = (bass > 0.55 ? -0.14 : 0.08 * vocalScore);
      for (const br of bot.faceBrows) {
        br.mesh.position.y = br.baseY + lift;
        br.mesh.rotation.z = br.baseRot + br.sx * tilt;
      }
    }
  }
}

export function enhanceHumanoidDancersV152(divas, t, bass, mid) {
  const reducedMotion = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scaleM = reducedMotion ? 0.25 : 1.0;
  divas.forEach((d, i) => {
    const ph = t * (3.4 + i * 0.25) + (d.dancePhase || i * 1.4);
    // v15.24: Preserve base hip height (_baseHipsY) so DIVA-1/2/3 NEVER submerge into their platforms!
    if (d.hipsGroup) {
      if (d._baseHipsY === undefined) d._baseHipsY = d.hipsGroup.position.y;
      d.hipsGroup.position.x = Math.sin(ph) * (0.045 + bass * 0.055) * scaleM;
      d.hipsGroup.position.y = d._baseHipsY + Math.abs(Math.cos(ph)) * (0.018 + bass * 0.028) * scaleM;
    }
    if (d.torso) {
      d.torso.rotation.z = Math.sin(ph) * (0.09 + bass * 0.11) * scaleM;
      d.torso.rotation.y = Math.cos(ph * 0.5) * (0.16 + mid * 0.14) * scaleM;
    }
    if (d.head) {
      d.head.rotation.y = Math.sin(ph * 0.5 + 0.4) * 0.24 * scaleM;
      d.head.rotation.z = -Math.sin(ph) * 0.08 * scaleM;
    }
  });
}
