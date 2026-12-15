// RB v14.0 PHOTONBOUNCE MASTER — 6 Distinct Concert Modes (including Humanoid White Studio Reveal!) + PMREM Concert HDRI
import * as THREE from '../vendor/three.module.min.js';

export const CONCERT_MODES_V11 = [
  {
    id: 'arena_rock', label: 'Arena Rock', icon: '🏟️',
    bgHex: 0x090d22, fogHex: 0x101636, fogDens: 0.017,
    floorHex: 0x11172a, ringHex: 0x00e5ff, spotA: 0x00e5ff, spotB: 0xff2ec4, rimHex: 0xffaa33,
    shellHex: 0xf2f4f8, accentHex: 0x00e5ff, exposure: 1.38
  },
  {
    id: 'jazz_lounge', label: 'Jazz Lounge', icon: '🎷',
    bgHex: 0x120b09, fogHex: 0x1c120d, fogDens: 0.020,
    floorHex: 0x1e130c, ringHex: 0xffb347, spotA: 0xffa630, spotB: 0x6b8cff, rimHex: 0xffd07b,
    shellHex: 0xeae2d3, accentHex: 0xffb347, exposure: 1.32
  },
  {
    id: 'cyber_rave', label: 'Cyber Rave', icon: '⚡',
    bgHex: 0x050312, fogHex: 0x0c0524, fogDens: 0.019,
    floorHex: 0x09071a, ringHex: 0x00ffd5, spotA: 0x00ffd5, spotB: 0xff00c8, rimHex: 0x7b2cff,
    shellHex: 0xe6f6ff, accentHex: 0x00ffd5, exposure: 1.44
  },
  {
    id: 'cosmic_quantum', label: 'Cosmic Quantum', icon: '🌌',
    bgHex: 0x040718, fogHex: 0x090e2c, fogDens: 0.015,
    floorHex: 0x0b1024, ringHex: 0x60a5fa, spotA: 0x38bdf8, spotB: 0xa855f7, rimHex: 0x22d3ee,
    shellHex: 0xedf4ff, accentHex: 0x60a5fa, exposure: 1.36
  },
  {
    id: 'sunset_fest', label: 'Sunset Festival', icon: '🌅',
    bgHex: 0x24101c, fogHex: 0x381926, fogDens: 0.016,
    floorHex: 0x20131e, ringHex: 0xff7a33, spotA: 0xff8c42, spotB: 0xff3d8b, rimHex: 0xffd166,
    shellHex: 0xf7eee3, accentHex: 0xff8c42, exposure: 1.40
  },
  {
    id: 'humanoid_studio', label: 'Humanoid White Studio', icon: '🏛️',
    bgHex: 0xd8dfe8, fogHex: 0xd8dfe8, fogDens: 0.010,
    floorHex: 0xe6ecf2, ringHex: 0x0ea5e9, spotA: 0xffffff, spotB: 0xe0f2fe, rimHex: 0xffffff,
    shellHex: 0xf8fafc, accentHex: 0x0284c7, exposure: 1.15
  }
];

export function getConcertModeV11(id) {
  return CONCERT_MODES_V11.find((m) => m.id === id) || CONCERT_MODES_V11[0];
}

export function createConcertEnvMapV11(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x141e38);
  const panels = [
    { pos: [0, 12, 0],   scale: [22, 0.5, 22], hex: 0xffffff },
    { pos: [-14, 6, 8],  scale: [1, 10, 16],   hex: 0x38e8ff },
    { pos: [14, 6, 8],   scale: [1, 10, 16],   hex: 0xff4fd8 },
    { pos: [0, 5, -14],  scale: [18, 8, 1],    hex: 0xffc04d },
    { pos: [0, 6, 14],   scale: [16, 8, 1],    hex: 0xdbeafe }
  ];
  panels.forEach((p) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(p.scale[0], p.scale[1], p.scale[2]),
      new THREE.MeshBasicMaterial({ color: p.hex })
    );
    m.position.set(p.pos[0], p.pos[1], p.pos[2]);
    envScene.add(m);
  });
  const rt = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return rt.texture;
}

export function buildProceduralStageV11(scene) {
  const floorMat = new THREE.MeshPhysicalMaterial({
    color: 0x11172a, metalness: 0.65, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.7
  });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.2, 0.30, 56), floorMat);
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  scene.add(floor);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 2.0, roughness: 0.2 });
  const stageRing = new THREE.Mesh(new THREE.TorusGeometry(8.85, 0.06, 12, 64), ringMat);
  stageRing.rotation.x = Math.PI / 2; stageRing.position.y = 0.01;
  scene.add(stageRing);

  // Sleek Truss Arch
  const trussMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.25 });
  [-7.2, 7.2].forEach((tx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 8.2, 12), trussMat);
    col.position.set(tx, 4.1, -3.8); scene.add(col);
  });
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 14.8, 12), trussMat);
  topBar.rotation.z = Math.PI / 2; topBar.position.set(0, 8.1, -3.8); scene.add(topBar);

  function applyConcertMode(mode, lights, robots, renderer, qBackdrop) {
    scene.background = new THREE.Color(mode.bgHex);
    scene.fog = new THREE.FogExp2(mode.fogHex, mode.fogDens);
    floorMat.color.setHex(mode.floorHex);
    floorMat.metalness = mode.id === 'humanoid_studio' ? 0.18 : 0.65;
    ringMat.color.setHex(mode.ringHex);
    ringMat.emissive.setHex(mode.ringHex);
    lights.spotCyan.color.setHex(mode.spotA);
    lights.spotMagenta.color.setHex(mode.spotB);
    lights.rimAmber.color.setHex(mode.rimHex);
    if (renderer) renderer.toneMappingExposure = mode.exposure || 1.38;
    if (qBackdrop && qBackdrop.mesh) qBackdrop.mesh.visible = (mode.id !== 'humanoid_studio');
    robots.forEach((bot) => {
      if (bot.outfitArmorMat) bot.outfitArmorMat.color.setHex(mode.shellHex);
    });
  }

  return { floor, floorMat, stageRing, ringMat, applyConcertMode };
}
