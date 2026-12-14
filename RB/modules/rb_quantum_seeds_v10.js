// RB v10.0 Module — Genuine Harvested IBM Quantum (ibm_fez, job dcf0eb8m0k8s738n460g, CHSH S=2.494141)
// Seed-Driven Procedural PBR Textures (robots, mics, guitars, drums, floor) + Lightweight Quantum Stage Backdrop!
// ZERO new QPU runs — uses existing quantum_bell_chsh_seed_pack_v1.json (new_qpu_seconds_spent=0).
import * as THREE from '../vendor/three.module.min.js';

export const QUANTUM_META = {"backend": "ibm_fez", "job_id": "dcf0eb8m0k8s738n460g", "chsh_S": 2.494141, "raw_stream_sha256_16": "2651f1f54baf7bb1"};
export const QUANTUM_SEEDS = [{"idx": 0, "hex": "8532179b5a964b7a", "u32": 2234652571}, {"idx": 1, "hex": "a9dffe808233b482", "u32": 2850029184}, {"idx": 2, "hex": "f260759cbd9ff73b", "u32": 4066407836}, {"idx": 3, "hex": "142a4f23ce992125", "u32": 338317091}, {"idx": 4, "hex": "e7eca874cdd44f64", "u32": 3891046516}, {"idx": 5, "hex": "b8f5c4cc4eb35a0b", "u32": 3103114444}, {"idx": 6, "hex": "d512bd5ba9b2a0be", "u32": 3574775131}, {"idx": 7, "hex": "0eb190eb35b6c8d3", "u32": 246517995}, {"idx": 8, "hex": "9892ad6785e3c47a", "u32": 2559749479}, {"idx": 9, "hex": "d445145d2d481ac9", "u32": 3561296989}, {"idx": 10, "hex": "53368b251ceff258", "u32": 1396083493}, {"idx": 11, "hex": "fd65dce87ee2eac7", "u32": 4251311336}, {"idx": 12, "hex": "c6d0b8783df0b293", "u32": 3335567480}, {"idx": 13, "hex": "c865983a6c5766e8", "u32": 3362101306}, {"idx": 14, "hex": "116345ee0c2145ab", "u32": 291718638}, {"idx": 15, "hex": "86bff65e126ba674", "u32": 2260727390}];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let _drawCount = 0;
export function nextQuantumSeed() {
  const s = QUANTUM_SEEDS[_drawCount % QUANTUM_SEEDS.length];
  const salt = (_drawCount * 2654435761) >>> 0;
  _drawCount++;
  return {
    idx: s.idx,
    hex: s.hex,
    u32: (s.u32 ^ salt) >>> 0,
    label: `ibm_fez #${s.idx} (${s.hex.slice(0,8)}) S=${QUANTUM_META.chsh_S}`
  };
}

export function makeQuantumTexture(rng, baseHex, accentHex, patternType = -1) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const bc = new THREE.Color(baseHex), ac = new THREE.Color(accentHex);
  ctx.fillStyle = '#' + bc.getHexString();
  ctx.fillRect(0, 0, 256, 256);

  const pat = patternType >= 0 ? patternType : Math.floor(rng() * 5);
  ctx.strokeStyle = '#' + ac.getHexString();
  ctx.fillStyle = '#' + ac.getHexString();

  if (pat === 0) {
    ctx.globalAlpha = 0.28;
    for (let y = 0; y < 256; y += 16)
      for (let x = 0; x < 256; x += 16)
        ctx.strokeRect(x + ((y / 16) % 2) * 8, y, 12, 12);
  } else if (pat === 1) {
    ctx.globalAlpha = 0.44; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      let x = Math.floor(rng() * 16) * 16, y = Math.floor(rng() * 16) * 16;
      ctx.beginPath(); ctx.moveTo(x, y);
      x += (rng() > 0.5 ? 1 : -1) * 32; ctx.lineTo(x, y);
      y += (rng() > 0.5 ? 1 : -1) * 32; ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pat === 2) {
    ctx.globalAlpha = 0.30; ctx.lineWidth = 5;
    for (let i = -256; i < 512; i += 24) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.lineTo(i, 256); ctx.stroke();
    }
  } else if (pat === 3) {
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 180; i++) ctx.fillRect(0, rng() * 256, 256, 1 + rng() * 2);
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, 110 + rng() * 30, 256, 10);
  } else {
    ctx.globalAlpha = 0.32; ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath(); ctx.arc(rng() * 256, rng() * 256, 10 + rng() * 44, 0, Math.PI * 2); ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createQuantumStageBackdrop(scene) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.70, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 8.2), mat);
  mesh.position.set(0, 4.3, -6.5);
  scene.add(mesh);

  let mode = 0, hueA = 190, hueB = 310, freqA = 3, freqB = 5, lastDraw = 0;

  function reseed(seedObj) {
    const rng = mulberry32(seedObj.u32 ^ 0x9E3779B9);
    mode = Math.floor(rng() * 4);
    hueA = Math.floor(rng() * 360);
    hueB = (hueA + 90 + Math.floor(rng() * 140)) % 360;
    freqA = 2 + Math.floor(rng() * 5);
    freqB = 3 + Math.floor(rng() * 6);
    draw(0, 0.45);
  }

  function draw(t, energy) {
    if (t > 0 && t - lastDraw < 0.055) return;
    lastDraw = t;
    ctx.fillStyle = 'rgba(4, 8, 18, 0.28)';
    ctx.fillRect(0, 0, 512, 256);

    const amp = 26 + energy * 64;
    if (mode === 0) {
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = `hsla(${(hueA + k * 24) % 360}, 92%, 60%, 0.75)`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let x = 0; x <= 512; x += 12) {
          const y = 128 + Math.sin(x * 0.015 * freqA + t * 2.2 + k) * amp * Math.cos(x * 0.008 * freqB - t);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (mode === 1) {
      for (let r = 0; r < 9; r++) {
        const rad = ((r * 30 + t * 48) % 250) + 12;
        ctx.strokeStyle = `hsla(${(hueB + r * 18) % 360}, 90%, 62%, ${0.85 - rad / 280})`;
        ctx.lineWidth = 2 + energy * 3;
        ctx.beginPath();
        ctx.ellipse(256, 128, rad * 1.4, rad * 0.72, Math.sin(t * 0.5) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (mode === 2) {
      ctx.save(); ctx.translate(256, 128); ctx.rotate(t * 0.3);
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.strokeStyle = `hsla(${(hueA + i * 28) % 360}, 94%, 64%, 0.72)`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(90 + amp * 1.4, Math.sin(t * 3 + i) * 28); ctx.stroke();
      }
      ctx.restore();
    } else {
      for (let i = 0; i < 24; i++) {
        const h = 24 + Math.abs(Math.sin(t * 3.1 + i * 0.45 * freqA)) * (95 + energy * 90);
        ctx.fillStyle = `hsla(${(hueA + i * 10) % 360}, 90%, 58%, 0.65)`;
        ctx.fillRect(i * 21.5 + 3, 128 - h * 0.5, 14, h);
      }
    }
    tex.needsUpdate = true;
  }

  return { mesh, reseed, draw };
}
