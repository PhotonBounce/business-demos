// RB-TOON PSEUDO-2D CEL-SHADING & ANIME ENGINE (Separate Clone — Main RB/ untouched!)
// Supports TWO distinct viewable styles:
//   style === 'cartoon' -> Style 1: Realistic 3D Cartoon (4-band toon ramp, soft ink outlines, warm comic lighting)
//   style === 'anime'   -> Style 2: Cel-Shaded Anime (sharp 3-band high-contrast cel ramp, bold black ink outlines, vibrant anime saturation & rim glow)
import * as THREE from '../vendor/three.module.min.js';

function makeToonGradientMap(steps) {
  const data = new Uint8Array(steps.length * 4);
  for (let i = 0; i < steps.length; i++) {
    const v = steps[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function applyPseudo2DToonStyle(scene, renderer, style = 'cartoon') {
  const isAnime = style === 'anime';

  // Quantized cel-shading ramps:
  // Cartoon: 4 smooth-stepped dimensional bands (Pixar/Arcane 3D cartoon)
  // Anime: 2 razor-sharp high-contrast cel bands (classic 2D anime cel look!)
  const gradMap = isAnime
    ? makeToonGradientMap([54, 255])
    : makeToonGradientMap([52, 124, 198, 255]);

  // Remove realistic PBR envMap reflections so surfaces read as pure 2D cel-shaded paint!
  scene.environment = null;
  if (renderer) {
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.0;
  }
  scene.background = new THREE.Color(isAnime ? 0x1e0e3d : 0x161c30);
  if (scene.fog) {
    scene.fog.color.setHex(isAnime ? 0x1e0e3d : 0x161c30);
  }

  // Tune lights for crisp directional cel-shadow bands
  scene.traverse((obj) => {
    if (obj.isHemisphereLight) {
      obj.intensity = isAnime ? 0.55 : 0.72;
      obj.color.setHex(isAnime ? 0xffeef8 : 0xfff8ec);
      obj.groundColor.setHex(isAnime ? 0x26164a : 0x20263a);
    } else if (obj.isDirectionalLight) {
      obj.intensity = isAnime ? 1.55 : 1.35;
      obj.color.setHex(0xffffff);
    } else if (obj.isSpotLight || obj.isPointLight) {
      obj.intensity = isAnime ? 1.05 : 1.15;
    }
  });

  const outlineMat = new THREE.MeshBasicMaterial({
    color: isAnime ? 0x05050a : 0x141824,
    side: THREE.BackSide,
  });
  const outlineScale = isAnime ? 1.055 : 1.028;

  const toOutline = [];
  scene.traverse((obj) => {
    if (!obj.isMesh || !obj.material || obj.userData.__isToonOutline) return;
    if (Array.isArray(obj.material)) return;
    const oldMat = obj.material;
    const em = oldMat.emissive;
    const isGlow = em && (em.r + em.g + em.b) > 0.25 && (oldMat.emissiveIntensity || 0) > 0.45;
    const isFlatFloor = obj.geometry && (obj.geometry.type === 'PlaneGeometry' || obj.geometry.type === 'CircleGeometry' || obj.geometry.type === 'RingGeometry');

    if (isGlow) {
      // Keep emissive neon accents bright & flat for crisp 2D cel pop
      const col = oldMat.color ? oldMat.color.clone() : new THREE.Color(0x00e5ff);
      if (isAnime) col.offsetHSL(0, 0.14, 0.04);
      obj.material = new THREE.MeshBasicMaterial({
        color: col,
        transparent: !!oldMat.transparent,
        opacity: oldMat.opacity ?? 1.0,
      });
      return;
    }
    if (isFlatFloor && oldMat.transparent) {
      // Keep soft floor shadow planes dark & translucent instead of light grey squares
      obj.material = new THREE.MeshBasicMaterial({
        color: 0x070a14,
        transparent: true,
        opacity: Math.min(0.28, oldMat.opacity ?? 0.25),
        depthWrite: false,
      });
      return;
    }

    const baseCol = oldMat.color ? oldMat.color.clone() : new THREE.Color(0xe2e8f0);
    if (isAnime) {
      // Boost anime cel saturation & lift dark midtones slightly
      const hsl = {};
      baseCol.getHSL(hsl);
      baseCol.setHSL(hsl.h, Math.min(1.0, hsl.s * 1.32 + 0.04), Math.min(0.92, hsl.l * 1.06 + 0.02));
    } else {
      const hsl = {};
      baseCol.getHSL(hsl);
      baseCol.setHSL(hsl.h, Math.min(1.0, hsl.s * 1.15), hsl.l);
    }

    obj.material = new THREE.MeshToonMaterial({
      color: baseCol,
      gradientMap: gradMap,
      transparent: !!oldMat.transparent,
      opacity: oldMat.opacity ?? 1.0,
      side: oldMat.side,
    });

    // Queue 3D character/instrument meshes (non-floor, non-transparent) for inverted-hull ink outlines!
    if (!isFlatFloor && !oldMat.transparent && obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position) {
      const vc = obj.geometry.attributes.position.count;
      if (vc >= 16 && vc <= 4000) {
        toOutline.push(obj);
      }
    }
  });

  // Attach crisp BackSide ink outline shells
  for (const mesh of toOutline) {
    const outline = new THREE.Mesh(mesh.geometry, outlineMat);
    outline.userData.__isToonOutline = true;
    outline.scale.setScalar(outlineScale);
    outline.renderOrder = -1;
    mesh.add(outline);
  }

  // Add subtle Anime comic rim/horizon ring for Style 2
  if (isAnime) {
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(5.6, 5.9, 64),
      new THREE.MeshBasicMaterial({ color: 0xff4fd8, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    halo.position.set(0, 2.2, -5.1);
    scene.add(halo);
  }
}
