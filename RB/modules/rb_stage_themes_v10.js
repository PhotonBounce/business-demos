// RB v10.0 Module — Hyper-Realistic Reflective Stage + Ambient Occlusion + 5 Per-Song Worlds & Clearcoat Outfits
import * as THREE from '../vendor/three.module.min.js';

export const STAGE_THEMES_V10 = {
  cyber: {
    id: 'cyber', label: 'Cyber Arena',
    bg: 0x040916, fog: 0x060d1f, trimHex: 0x00e5ff,
    spotL: 0x00e5ff, spotR: 0xff2ec4, rim: 0x38bdf8,
    eqStyle: 'bars', eqHueStart: 0.50, eqHueSpan: 0.36,
    outfit: { armor: 0xe2eefb, plate: 0x1a2a47, glow: 0x00f0ff, secondary: 0xff3bd4, metalness: 0.92, roughness: 0.14 }
  },
  blues: {
    id: 'blues', label: 'Midnight Blues',
    bg: 0x090d22, fog: 0x101636, trimHex: 0xffb84d,
    spotL: 0xffaa33, spotR: 0x3b82f6, rim: 0xf59e0b,
    eqStyle: 'arc', eqHueStart: 0.08, eqHueSpan: 0.16,
    outfit: { armor: 0x2c529e, plate: 0xe0a229, glow: 0xffcf5c, secondary: 0x60a5fa, metalness: 0.88, roughness: 0.18 }
  },
  space: {
    id: 'space', label: 'Space Odyssey',
    bg: 0x040314, fog: 0x0b0628, trimHex: 0xc084fc,
    spotL: 0xa855f7, spotR: 0x38bdf8, rim: 0xf0abfc,
    eqStyle: 'ring', eqHueStart: 0.72, eqHueSpan: 0.25,
    outfit: { armor: 0xf4f6ff, plate: 0x5b21b6, glow: 0xd946ef, secondary: 0x38bdf8, metalness: 0.82, roughness: 0.12 }
  },
  sunset: {
    id: 'sunset', label: 'Tropical Sunset',
    bg: 0x240b1d, fog: 0x3a112a, trimHex: 0xff6b35,
    spotL: 0xff6b35, spotR: 0x14b8a6, rim: 0xfacc15,
    eqStyle: 'mirror', eqHueStart: 0.02, eqHueSpan: 0.18,
    outfit: { armor: 0xf97316, plate: 0x0f766e, glow: 0x2dd4bf, secondary: 0xfde047, metalness: 0.86, roughness: 0.16 }
  },
  forge: {
    id: 'forge', label: 'Industrial Forge',
    bg: 0x160606, fog: 0x280a0a, trimHex: 0xff3b2f,
    spotL: 0xff4500, spotR: 0xf59e0b, rim: 0xef4444,
    eqStyle: 'shock', eqHueStart: 0.00, eqHueSpan: 0.11,
    outfit: { armor: 0xa32020, plate: 0x282a30, glow: 0xff7b00, secondary: 0xffd166, metalness: 0.92, roughness: 0.20 }
  }
};

export const THEME_ORDER_V10 = ['cyber', 'blues', 'space', 'sunset', 'forge'];

export function pickNextThemeForSongV10(title = '', prevThemeId = '') {
  const s = String(title).toLowerCase();
  let chosen = null;
  if (/blues|jazz|midnight|soul|sax/.test(s)) chosen = 'blues';
  else if (/space|star|cosmic|odyssey|galaxy|nebula|vocal|anthem/.test(s)) chosen = 'space';
  else if (/sunset|tropical|beach|reggae|island|summer|chill/.test(s)) chosen = 'sunset';
  else if (/forge|metal|industrial|drum|rishad|fire|thunder|rock/.test(s)) chosen = 'forge';
  else if (/cyber|neon|techno|shred|guitar|arena|house|rap/.test(s)) chosen = 'cyber';
  if (!chosen || chosen === prevThemeId) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const prevIdx = Math.max(0, THEME_ORDER_V10.indexOf(prevThemeId));
    chosen = THEME_ORDER_V10[(prevIdx + 1 + (h % (THEME_ORDER_V10.length - 1))) % THEME_ORDER_V10.length];
  }
  return chosen;
}

// Bake procedural Studio/Arena HDRI Environment Map via PMREMGenerator for true hyper-real chrome reflections!
export function createConcertEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1020);
  // Overhead bright concert softbox strips + warm/cyan/magenta arena bounce panels
  const strips = [
    { pos: [0, 9, 0],     scale: [14, 0.2, 4],  color: 0xffffff },
    { pos: [-8, 5, 4],    scale: [0.3, 6, 10],  color: 0x4de8ff },
    { pos: [8, 5, 4],     scale: [0.3, 6, 10],  color: 0xff5fd8 },
    { pos: [0, 4, 10],    scale: [12, 4, 0.3],  color: 0xffe4b8 },
    { pos: [0, 3, -10],   scale: [14, 5, 0.3],  color: 0x7aa2ff },
    { pos: [0, -5, 0],    scale: [20, 0.2, 20], color: 0x161c2e }
  ];
  strips.forEach((st) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: st.color }));
    m.position.set(...st.pos); m.scale.set(...st.scale);
    envScene.add(m);
  });
  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

export function buildProceduralStageV10(scene) {
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // Glossy Mirror-Clearcoat Reflective Stage Floor with subtle procedural brushed reflection grid!
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512; floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d');
  fCtx.fillStyle = '#0d1426'; fCtx.fillRect(0, 0, 512, 512);
  fCtx.strokeStyle = 'rgba(130, 200, 255, 0.10)'; fCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    fCtx.beginPath(); fCtx.moveTo(i, 0); fCtx.lineTo(i, 512); fCtx.stroke();
    fCtx.beginPath(); fCtx.moveTo(0, i); fCtx.lineTo(512, i); fCtx.stroke();
  }
  const floorTex = new THREE.CanvasTexture(floorCanvas);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(8, 5);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.44, 13),
    new THREE.MeshPhysicalMaterial({
      map: floorTex, color: 0x142038,
      metalness: 0.84, roughness: 0.14,
      clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.6
    })
  );
  deck.position.set(0, -0.22, -0.4);
  deck.receiveShadow = true;
  stageGroup.add(deck);

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 2.0, roughness: 0.15 });
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(20.1, 0.10, 0.14), trimMat);
  frontTrim.position.set(0, 0.02, 6.1); stageGroup.add(frontTrim);

  const ring = new THREE.Mesh(new THREE.RingGeometry(4.45, 4.65, 72), trimMat);
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.015, 0.2); stageGroup.add(ring);

  // Volumetric Concert Lasers
  const lasers = [];
  for (let i = 0; i < 6; i++) {
    const lMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00e5ff : 0xff2ec4, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 11.5, 16, 1, true), lMat);
    cone.position.set(-7.5 + i * 3.0, 5.8, -5.2); stageGroup.add(cone);
    lasers.push({ mesh: cone, mat: lMat, phase: i * 1.1 });
  }

  // 24-Bar Morphing Rear EQ Wall
  const eqCount = 24, eqBars = [];
  for (let i = 0; i < eqCount; i++) {
    const barMat = new THREE.MeshPhysicalMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.35, roughness: 0.16, clearcoat: 0.9 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.24), barMat);
    bar.position.set((i - (eqCount - 1) / 2) * 0.68, 0.5, -5.8); stageGroup.add(bar);
    eqBars.push(bar);
  }

  const propsByTheme = {};
  // 1. Cyber Arena
  const gCyber = new THREE.Group();
  [3.6, 5.2, 6.8].forEach((r, idx) => {
    const hex = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 8, 6), new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x00e5ff : 0xff2ec4 }));
    hex.position.set(0, 4.3, -6.8 - idx * 0.4); gCyber.add(hex);
  });
  stageGroup.add(gCyber); propsByTheme.cyber = gCyber;

  // 2. Midnight Blues
  const gBlues = new THREE.Group();
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x151e3d, roughness: 0.6, metalness: 0.4 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffcc66 });
  for (let i = 0; i < 9; i++) {
    const h = 3.2 + ((i * 19) % 5) * 1.1, bx = -9.6 + i * 2.4;
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, 1.2), bldgMat);
    b.position.set(bx, h * 0.5, -7.8); gBlues.add(b);
    for (let wy = 0.8; wy < h - 0.5; wy += 0.9) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.20, 0.05), winMat);
      w.position.set(bx, wy, -7.18); gBlues.add(w);
    }
  }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.0, 36), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  moon.position.set(5.5, 6.4, -9.5); gBlues.add(moon);
  gBlues.visible = false; stageGroup.add(gBlues); propsByTheme.blues = gBlues;

  // 3. Space Odyssey
  const gSpace = new THREE.Group();
  const starGeo = new THREE.BufferGeometry(), verts = [];
  for (let i = 0; i < 420; i++) verts.push((Math.random() - 0.5) * 34, 1 + Math.random() * 14, -6 - Math.random() * 16);
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  gSpace.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.17 })));
  const planet = new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x7e22ce, emissive: 0x4c1d95, roughness: 0.30, clearcoat: 0.8 }));
  planet.position.set(0, 5.4, -10.5); gSpace.add(planet);
  const pRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.14, 10, 56), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  pRing.position.copy(planet.position); pRing.rotation.set(1.22, 0.24, 0.18); gSpace.add(pRing);
  gSpace.visible = false; stageGroup.add(gSpace); propsByTheme.space = gSpace;

  // 4. Tropical Sunset
  const gSunset = new THREE.Group();
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 40), new THREE.MeshBasicMaterial({ color: 0xff5e1a }));
  sunDisc.position.set(0, 4.2, -9.8); gSunset.add(sunDisc);
  [-7.8, 7.8].forEach((px) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 5.6, 10), new THREE.MeshStandardMaterial({ color: 0x3b1838 }));
    trunk.position.set(px, 2.8, -6.2); trunk.rotation.z = px < 0 ? -0.15 : 0.15; gSunset.add(trunk);
    for (let fi = 0; fi < 6; fi++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.2, 6), new THREE.MeshBasicMaterial({ color: 0x14b8a6 }));
      frond.position.set(px + (px < 0 ? 0.38 : -0.38), 5.5, -6.2);
      frond.rotation.z = (fi - 2.5) * 0.58; frond.rotation.x = 0.22; gSunset.add(frond);
    }
  });
  gSunset.visible = false; stageGroup.add(gSunset); propsByTheme.sunset = gSunset;

  // 5. Industrial Forge
  const gForge = new THREE.Group();
  const gearMat = new THREE.MeshStandardMaterial({ color: 0x5c1a1a, emissive: 0xff4500, emissiveIntensity: 0.78, metalness: 0.90, roughness: 0.22, wireframe: true });
  [-5.4, 0, 5.4].forEach((gx, idx) => {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(idx === 1 ? 2.8 : 2.1, 0.32, 8, 16), gearMat);
    gear.position.set(gx, idx === 1 ? 5.2 : 3.9, -7.4); gForge.add(gear);
  });
  gForge.visible = false; stageGroup.add(gForge); propsByTheme.forge = gForge;

  let currentTheme = STAGE_THEMES_V10.cyber;
  function applyTheme(themeId, { sceneRef, lights, robots = [] }) {
    const th = STAGE_THEMES_V10[themeId] || STAGE_THEMES_V10.cyber;
    currentTheme = th;
    sceneRef.background.setHex(th.bg);
    sceneRef.fog.color.setHex(th.fog);
    trimMat.color.setHex(th.trimHex); trimMat.emissive.setHex(th.trimHex);
    if (lights.spotCyan) lights.spotCyan.color.setHex(th.spotL);
    if (lights.spotMagenta) lights.spotMagenta.color.setHex(th.spotR);
    if (lights.rimAmber) lights.rimAmber.color.setHex(th.rim);
    lasers.forEach((l, i) => l.mat.color.setHex(i % 2 === 0 ? th.spotL : th.spotR));
    Object.keys(propsByTheme).forEach((k) => { propsByTheme[k].visible = (k === th.id); });

    const o = th.outfit;
    robots.forEach((bot, idx) => {
      if (bot.outfitArmorMat) {
        const baseC = new THREE.Color(o.armor);
        baseC.offsetHSL(((idx % 4) - 1.5) * 0.045, 0.04, 0);
        bot.outfitArmorMat.color.copy(baseC);
        bot.outfitArmorMat.metalness = o.metalness;
        bot.outfitArmorMat.roughness = o.roughness;
      }
      if (bot.outfitPlateMat) bot.outfitPlateMat.color.setHex(o.plate);
      if (bot.outfitGlowMat) {
        const gHex = (idx % 2 === 0) ? o.glow : o.secondary;
        bot.outfitGlowMat.color.setHex(gHex); bot.outfitGlowMat.emissive.setHex(gHex);
      }
    });

    eqBars.forEach((bar, i) => {
      const h = (th.eqHueStart + (i / eqCount) * th.eqHueSpan) % 1.0;
      const c = new THREE.Color().setHSL(h, 0.94, 0.58);
      bar.material.color.copy(c); bar.material.emissive.copy(c);
    });
    return th;
  }

  function animateStage(t, dt, energy, eqValues) {
    lasers.forEach((l) => {
      l.mesh.rotation.z = Math.sin(t * 0.9 + l.phase) * (0.36 + energy * 0.28);
      l.mesh.rotation.x = 0.24 + Math.cos(t * 0.7 + l.phase) * 0.14;
      l.mat.opacity = 0.10 + energy * 0.16;
    });
    if (gCyber.visible) gCyber.children.forEach((r, i) => { r.rotation.z = t * (i % 2 === 0 ? 0.32 : -0.25); });
    if (gSpace.visible) gSpace.rotation.y = Math.sin(t * 0.12) * 0.14;
    if (gForge.visible) gForge.children.forEach((g, i) => { g.rotation.z = t * (i % 2 === 0 ? 0.55 : -0.55); });

    const style = currentTheme.eqStyle;
    for (let i = 0; i < eqCount; i++) {
      const val = eqValues[i] || 0, bar = eqBars[i];
      const norm = (i - (eqCount - 1) / 2) / ((eqCount - 1) / 2);
      if (style === 'ring') {
        const ang = (i / eqCount) * Math.PI * 2 + t * 0.25, rad = 2.9 + val * 1.4;
        bar.position.set(Math.cos(ang) * rad, 4.2 + Math.sin(ang) * rad * 0.75, -5.9);
        bar.rotation.z = ang + Math.PI * 0.5;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.4 + val * 2.5, 0.35);
      } else if (style === 'arc') {
        const ang = norm * 1.25;
        bar.position.set(Math.sin(ang) * 7.8, 0.6 + Math.cos(ang) * 1.1 + bar.scale.y * 0.5, -6.0 + (1 - Math.cos(ang)) * 1.2);
        bar.rotation.z = -ang * 0.45;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.35 + val * 4.5, 0.36);
      } else if (style === 'mirror') {
        bar.rotation.z = 0;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.4 + val * 4.7, 0.38);
        bar.position.set((i - (eqCount - 1) / 2) * 0.68, 3.2, -5.8);
      } else {
        bar.rotation.z = 0;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.32 + val * (style === 'shock' ? 5.8 : 5.0), 0.40);
        bar.position.set((i - (eqCount - 1) / 2) * 0.68, bar.scale.y * 0.5 + 0.05, -5.8);
      }
    }
  }

  return { stageGroup, eqBars, eqCount, applyTheme, animateStage, getTheme: () => currentTheme };
}
