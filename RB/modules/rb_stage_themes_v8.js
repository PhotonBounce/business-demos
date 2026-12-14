// RB v8.0 Module — Bite 6: Crazy High-Tech Vector Procedural Stage + Per-Song Transformation
// + Dynamic Robot Outfit/Armor Finishes + Adaptive Equalizer Styles
import * as THREE from '../vendor/three.module.min.js';

export const STAGE_THEMES = {
  cyber: {
    id: 'cyber', label: 'CYBER ARENA',
    bg: 0x060b18, fog: 0x080f22,
    armorHex: 0x526584, plateHex: 0x26324a, trimHex: 0x00d8ff,
    spotL: 0x00d8ff, spotR: 0xff38cc, rim: 0xffa438,
    eqStyle: 'bars', eqHueStart: 0.52, eqHueSpan: 0.36
  },
  blues: {
    id: 'blues', label: 'MIDNIGHT BLUES',
    bg: 0x0c0916, fog: 0x120d22,
    armorHex: 0x4b5878, plateHex: 0x211d34, trimHex: 0xffa830,
    spotL: 0x3b82f6, spotR: 0xff9d2e, rim: 0xff5a36,
    eqStyle: 'arc', eqHueStart: 0.06, eqHueSpan: 0.14
  },
  space: {
    id: 'space', label: 'SPACE ODYSSEY',
    bg: 0x040512, fog: 0x070920,
    armorHex: 0x8ea4c8, plateHex: 0x2a2452, trimHex: 0x9b5cff,
    spotL: 0x8b5cf6, spotR: 0x22d3ee, rim: 0xf472b6,
    eqStyle: 'ring', eqHueStart: 0.64, eqHueSpan: 0.28
  },
  sunset: {
    id: 'sunset', label: 'TROPICAL SUNSET',
    bg: 0x16091c, fog: 0x220d28,
    armorHex: 0x607288, plateHex: 0x382040, trimHex: 0xff6b4a,
    spotL: 0xff7b36, spotR: 0x10e8b8, rim: 0xffd147,
    eqStyle: 'mirror', eqHueStart: 0.96, eqHueSpan: 0.18
  },
  forge: {
    id: 'forge', label: 'INDUSTRIAL FORGE',
    bg: 0x120808, fog: 0x1c0b0b,
    armorHex: 0x454954, plateHex: 0x221c1e, trimHex: 0xff3b2f,
    spotL: 0xff3b2f, spotR: 0xffaa22, rim: 0xff6a00,
    eqStyle: 'shock', eqHueStart: 0.0, eqHueSpan: 0.12
  }
};

export function inferThemeFromSong(title = '') {
  const s = String(title).toLowerCase();
  if (/blues|midnight|jazz|soul|night|lounge|vesper|rain/.test(s)) return 'blues';
  if (/space|star|cosmos|odyssey|quantum|galaxy|synth|spark|lumen|cyber|neon/.test(s)) return 'space';
  if (/reggae|chill|summer|beach|sunset|island|tropical|palm|wave|sun/.test(s)) return 'sunset';
  if (/metal|rock|rap|techno|forge|fire|heavy|hard|war|guitar|dmitri/.test(s)) return 'forge';
  return 'cyber';
}

export function buildProceduralStage(scene, mats) {
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // High-Tech Octagonal Vector Stage Deck + Concentric Neon Conduit Rings
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x141d32, metalness: 0.72, roughness: 0.26 });
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.6, 11.4), deckMat);
  stageDeck.position.set(0, -0.3, -0.6);
  stageDeck.receiveShadow = true;
  stageGroup.add(stageDeck);

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x183050, emissive: 0x00d8ff, emissiveIntensity: 1.9, roughness: 0.18 });
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(19.25, 0.10, 0.16), trimMat);
  frontTrim.position.set(0, 0.02, 5.08);
  stageGroup.add(frontTrim);

  // Glowing Floor Vector Conduit Ring
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.045, 8, 48), trimMat);
  floorRing.rotation.x = Math.PI * 0.5;
  floorRing.position.set(0, 0.015, 0.2);
  stageGroup.add(floorRing);

  const gridHelper = new THREE.GridHelper(40, 40, 0x26528a, 0x101c34);
  gridHelper.position.set(0, -0.59, 0);
  stageGroup.add(gridHelper);

  // Overhead High-Tech Vector Truss Arch & Moving Laser Beams
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x3b4a64, metalness: 0.84, roughness: 0.28 });
  [-8.8, 8.8].forEach((tx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 8.2, 0.42), trussMat);
    col.position.set(tx, 4.1, -4.9);
    stageGroup.add(col);
  });
  const topTruss = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.40, 0.40), trussMat);
  topTruss.position.set(0, 8.0, -4.9);
  stageGroup.add(topTruss);

  // Procedural Moving Volumetric Laser Cones
  const lasers = [];
  [-6.2, -3.1, 0, 3.1, 6.2].forEach((lx, idx) => {
    const lMat = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x00e1ff : 0xff4fd8,
      transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.95, 11.5, 14, 1, true), lMat);
    beam.position.set(lx, 7.6, -4.6);
    beam.geometry.translate(0, -5.75, 0);
    stageGroup.add(beam);
    lasers.push({ mesh: beam, mat: lMat, phase: idx * 1.15 });
  });

  // 24-Bar Adaptive Procedural Vector EQ Wall (morphs shape per song theme!)
  const eqBars = [];
  const eqCount = 24;
  for (let i = 0; i < eqCount; i++) {
    const col = new THREE.Color().setHSL(0.54 + (i / eqCount) * 0.34, 0.95, 0.58);
    const barMat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 1.45, roughness: 0.22, metalness: 0.35
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.0, 0.16), barMat);
    bar.position.set((i - (eqCount - 1) / 2) * 0.62, 0.55, -5.4);
    stageGroup.add(bar);
    eqBars.push(bar);
  }

  // Theme-Specific Procedural Vector Prop Groups (swapped cleanly per song!)
  const propsByTheme = {};

  // 1. Cyber Arena: Floating Holographic Hex Rings
  const gCyber = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(3.2 + i * 1.4, 0.04, 6, 6),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0xff4fd8 : 0x00e5ff, wireframe: true })
    );
    r.position.set(0, 4.4, -6.4 - i * 0.5);
    gCyber.add(r);
  }
  stageGroup.add(gCyber);
  propsByTheme.cyber = gCyber;

  // 2. Midnight Blues: Procedural Vector City Skyline Silhouettes + Warm Streetlamps
  const gBlues = new THREE.Group();
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x141628, emissive: 0x22183a, emissiveIntensity: 0.5, roughness: 0.6 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffb84d });
  for (let bi = 0; bi < 11; bi++) {
    const bw = 1.1 + (bi % 3) * 0.55;
    const bh = 2.6 + ((bi * 17) % 5) * 1.25;
    const bx = (bi - 5) * 2.1;
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.9), bldgMat);
    b.position.set(bx, bh * 0.5 - 0.5, -8.2);
    gBlues.add(b);
    const w = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.16, 0.05), winMat);
    w.position.set(bx, bh - 0.9, -7.72);
    gBlues.add(w);
  }
  gBlues.visible = false;
  stageGroup.add(gBlues);
  propsByTheme.blues = gBlues;

  // 3. Space Odyssey: Procedural Starfield + Orbiting Hologram Planet Rings
  const gSpace = new THREE.Group();
  const starGeo = new THREE.BufferGeometry();
  const starVerts = [];
  for (let si = 0; si < 240; si++) {
    const ang = (si * 2.39996) % (Math.PI * 2);
    const rad = 14 + (si % 9) * 1.4;
    starVerts.push(Math.cos(ang) * rad, 2.5 + (si % 13) * 0.9, -6 - Math.abs(Math.sin(ang)) * 12);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
  gSpace.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdbeafe, size: 0.16 })));
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.75, 22, 16), new THREE.MeshStandardMaterial({ color: 0x5b21b6, emissive: 0x3b0764, roughness: 0.4 }));
  planet.position.set(0, 5.4, -10.2);
  gSpace.add(planet);
  const pRing = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.09, 8, 42), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  pRing.position.copy(planet.position);
  pRing.rotation.set(1.25, 0.22, 0.18);
  gSpace.add(pRing);
  gSpace.visible = false;
  stageGroup.add(gSpace);
  propsByTheme.space = gSpace;

  // 4. Tropical Sunset: Synthwave Horizon Sun Disc + Procedural Vector Palms
  const gSunset = new THREE.Group();
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(3.8, 32), new THREE.MeshBasicMaterial({ color: 0xff6b35 }));
  sunDisc.position.set(0, 4.0, -9.8);
  gSunset.add(sunDisc);
  [-7.4, 7.4].forEach((px) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, 5.2, 8), new THREE.MeshStandardMaterial({ color: 0x2b1530 }));
    trunk.position.set(px, 2.6, -6.2); trunk.rotation.z = px < 0 ? -0.14 : 0.14;
    gSunset.add(trunk);
    for (let fi = 0; fi < 5; fi++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 5), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
      frond.position.set(px + (px < 0 ? 0.35 : -0.35), 5.1, -6.2);
      frond.rotation.z = (fi - 2) * 0.65;
      frond.rotation.x = 0.25;
      gSunset.add(frond);
    }
  });
  gSunset.visible = false;
  stageGroup.add(gSunset);
  propsByTheme.sunset = gSunset;

  // 5. Industrial Forge: Rotating Vector Gears + Ember Pillars
  const gForge = new THREE.Group();
  const gearMat = new THREE.MeshStandardMaterial({ color: 0x3b2626, emissive: 0xff3b2f, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.3, wireframe: true });
  [-5.2, 5.2].forEach((gx) => {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.28, 6, 12), gearMat);
    gear.position.set(gx, 4.4, -7.2);
    gForge.add(gear);
  });
  gForge.visible = false;
  stageGroup.add(gForge);
  propsByTheme.forge = gForge;

  // Apply theme cleanly (stage lighting + props + robot armor outfits + EQ colors!)
  let currentTheme = STAGE_THEMES.cyber;
  function applyTheme(themeId, { sceneRef, matsRef, lights }) {
    const th = STAGE_THEMES[themeId] || STAGE_THEMES.cyber;
    currentTheme = th;
    sceneRef.background.setHex(th.bg);
    sceneRef.fog.color.setHex(th.fog);
    trimMat.emissive.setHex(th.trimHex);
    matsRef.titaniumArmor.color.setHex(th.armorHex);
    matsRef.slatePlate.color.setHex(th.plateHex);
    if (lights.spotCyan) lights.spotCyan.color.setHex(th.spotL);
    if (lights.spotMagenta) lights.spotMagenta.color.setHex(th.spotR);
    if (lights.rimAmber) lights.rimAmber.color.setHex(th.rim);
    lasers.forEach((l, i) => l.mat.color.setHex(i % 2 === 0 ? th.spotL : th.spotR));
    Object.keys(propsByTheme).forEach((k) => { propsByTheme[k].visible = (k === th.id); });
    eqBars.forEach((bar, i) => {
      const h = (th.eqHueStart + (i / eqCount) * th.eqHueSpan) % 1.0;
      const c = new THREE.Color().setHSL(h, 0.94, 0.56);
      bar.material.color.copy(c);
      bar.material.emissive.copy(c);
    });
    return th;
  }

  function animateStage(t, dt, energy, eqValues) {
    // Animate moving lasers
    lasers.forEach((l) => {
      l.mesh.rotation.z = Math.sin(t * 0.9 + l.phase) * (0.38 + energy * 0.30);
      l.mesh.rotation.x = 0.25 + Math.cos(t * 0.7 + l.phase) * 0.16;
      l.mat.opacity = 0.10 + energy * 0.16;
    });
    // Animate theme props
    if (gCyber.visible) gCyber.children.forEach((r, i) => { r.rotation.z = t * (i % 2 === 0 ? 0.35 : -0.28); });
    if (gSpace.visible) gSpace.rotation.y = Math.sin(t * 0.12) * 0.14;
    if (gForge.visible) gForge.children.forEach((g, i) => { g.rotation.z = t * (i === 0 ? 0.6 : -0.6); });

    // Morph 24-bar EQ layout by currentTheme.eqStyle!
    const style = currentTheme.eqStyle;
    for (let i = 0; i < eqCount; i++) {
      const val = eqValues[i] || 0;
      const bar = eqBars[i];
      const norm = (i - (eqCount - 1) / 2) / ((eqCount - 1) / 2); // -1..+1
      if (style === 'ring') {
        const ang = (i / eqCount) * Math.PI * 2 + t * 0.25;
        const rad = 2.8 + val * 1.4;
        bar.position.set(Math.cos(ang) * rad, 4.1 + Math.sin(ang) * rad * 0.75, -5.6);
        bar.rotation.z = ang + Math.PI * 0.5;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.4 + val * 2.4, 0.35);
      } else if (style === 'arc') {
        const ang = norm * 1.25;
        bar.position.set(Math.sin(ang) * 7.6, 0.6 + Math.cos(ang) * 1.1 + bar.scale.y * 0.5, -5.8 + (1 - Math.cos(ang)) * 1.2);
        bar.rotation.z = -ang * 0.45;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, 0.3 + val * 4.4, 0.36);
      } else if (style === 'mirror') {
        bar.rotation.z = 0;
        const h = 0.35 + val * 4.6;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, h, 0.38);
        bar.position.set((i - (eqCount - 1) / 2) * 0.64, 3.1, -5.5);
      } else {
        bar.rotation.z = 0;
        const h = 0.28 + val * (style === 'shock' ? 5.6 : 4.9);
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, h, 0.40);
        bar.position.set((i - (eqCount - 1) / 2) * 0.64, bar.scale.y * 0.5 + 0.05, -5.4);
      }
    }
  }

  return { stageGroup, eqBars, eqCount, applyTheme, animateStage };
}
