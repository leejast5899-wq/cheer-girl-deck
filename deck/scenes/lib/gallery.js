// Route B: Obsidian 3D Cinema Darkroom & Moodboard Gallery Kit for 《樂天，女孩》 (Cheer, Girl).
// Zero blocky 3D stick-figures or flat cartoon cutouts — pure graded 1.50:1 photography, museum lightboxes,
// volumetric dust motes, editorial darkroom typography, and smooth cinema parallax camera moves.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { makeParticles } from '@engine/world/world.js';
import { paperWorld, paperMat, backdrop } from './paper.js';

export const PAL = {
  obsidian: '#060508',
  charcoal: '#121016',
  crimson: '#d94532',
  amber: '#e8b97c',
  cyan: '#52c4e6',
  paper: '#f2eadc',
  muted: '#9b918a',
};

// High-DPI mipmapped CanvasTexture for razor-sharp slate & editorial typography
export function canvasTex(drawFn, w = 1024, h = 512) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Create a sleek darkroom cinema stage with subtle floor grid, warm/cool rim wash, and floating 35mm dust motes
export function createDarkroom(ctx, {
  fov = 34,
  top = '#040407',
  mid = '#0c0910',
  bottom = '#160d10',
  fog = '#07060a',
  fogDensity = 0.036,
  lamp = '#d95432',
  lampI = 2.4,
  lampP = [0, 4.2, 2.0],
  dustColor = '#ffd8b0',
  dustColor2 = '#68d4f4',
  dustCount = 140,
  exposure = 1.0,
  bloom = 0.62,
  vignette = 0.52,
  grain = 0.042,
} = {}) {
  const st = stage(ctx, {
    sky: null, fov, near: 0.05, far: 260,
    look: {
      exposure, bloom, threshold: 0.90, knee: 0.55,
      contrast: 1.14, saturation: 1.04, vignette, grain, halation: 0.42,
    },
  });
  const { scene, cam } = st;
  const W = paperWorld(scene, {
    key: '#ffe2c2', keyDir: [0.3, 0.7, 0.5], keyI: 1.4,
    sky: '#1a2434', ground: '#070608', hemiI: 0.22,
    fog, density: fogDensity,
    lamp, lampI, lampR: 9.0, lampP,
  });
  scene.add(backdrop(W, { top, mid, bottom, horizon: 0.14 }));

  // Sleek dark gallery floor with ultra-subtle architectural grid lines
  const floorTex = canvasTex((g, w, h) => {
    g.fillStyle = '#08070b';
    g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.48);
    rg.addColorStop(0, 'rgba(220, 110, 75, 0.08)');
    rg.addColorStop(0.55, 'rgba(45, 95, 125, 0.04)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(232, 201, 138, 0.055)';
    g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      const pos = (i / 16) * w;
      g.beginPath(); g.moveTo(pos, 0); g.lineTo(pos, h); g.stroke();
      g.beginPath(); g.moveTo(0, pos); g.lineTo(w, pos); g.stroke();
    }
  }, 1024, 1024);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(38, 30),
    new THREE.MeshBasicMaterial({ map: floorTex })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Subtle floating dust motes catching cinema projection light
  const dust = makeParticles({
    count: dustCount,
    box: [18, 6.5, 14],
    center: [0, 2.8, -1.5],
    size: [0.022, 0.055],
    color: dustColor,
    color2: dustColor2,
    intensity: 2.2,
    seed: 23,
    drift: [0.08, 0.06, 0.06],
    twinkle: 0.8,
  });
  scene.add(dust.mesh || dust);

  return { st, scene, cam, W, dust };
}

// Precision museum-grade 1.50:1 real-photo lightbox slab with thin dark metal bevel & slate caption bar
export function photoPlate(ctx, W, texKey, {
  w = 3.9,
  aspect = 1.5,
  code = '',
  caption = '',
  accent = PAL.crimson,
  opacity = 1.0,
  reflect = true,
  frame = true,
  reticle = false,
} = {}) {
  const h = w / aspect;
  const grp = new THREE.Group();
  const bezel = frame ? 0.06 : 0;
  const barH = (code || caption) ? 0.24 : 0;
  const totalW = w + bezel * 2;
  const totalH = h + bezel * 2 + barH;

  // Matte obsidian slab backing
  const slabM = paperMat(W, { color: '#111015', color2: '#1a1720', solid: true, rim: 0.45 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(totalW, totalH, 0.055), slabM);
  slab.position.set(0, -barH * 0.5, -0.03);
  grp.add(slab);

  // Crisp 1.50:1 photograph face (true sRGB photographic contrast)
  const photoMat = new THREE.MeshBasicMaterial({
    map: ctx.tex(texKey),
    transparent: opacity < 1,
    opacity,
  });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
  photo.position.set(0, 0, 0.002);
  grp.add(photo);

  // Hairline metallic border + optional 1.50:1 viewfinder corner marks
  if (frame) {
    const rimMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.48 * opacity });
    const topL = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.01, 0.012, 0.01), rimMat);
    topL.position.set(0, h / 2 + bezel, 0.005);
    grp.add(topL);
  }

  if (reticle) {
    const retTex = canvasTex((g, cw, ch) => {
      g.clearRect(0, 0, cw, ch);
      const m = 36, tk = 42;
      g.strokeStyle = 'rgba(232, 201, 138, 0.72)';
      g.lineWidth = 4;
      for (const [x, y, dx, dy] of [[m, m, tk, tk], [cw - m, m, -tk, tk], [m, ch - m, tk, -tk], [cw - m, ch - m, -tk, -tk]]) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y); g.moveTo(x, y); g.lineTo(x, y + dy); g.stroke();
      }
      // Subtle center cross
      g.strokeStyle = 'rgba(232, 201, 138, 0.32)';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(cw / 2 - 22, ch / 2); g.lineTo(cw / 2 + 22, ch / 2); g.moveTo(cw / 2, ch / 2 - 22); g.lineTo(cw / 2, ch / 2 + 22); g.stroke();
      // REC dot
      g.fillStyle = '#eb3b2e';
      g.beginPath(); g.arc(cw - 78, 66, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f2eadc';
      g.font = '600 28px "JetBrainsMono", monospace';
      g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText('1.50:1  S-Log3', cw - 100, 67);
    }, 1024, 682);
    const retMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: retTex, transparent: true, depthWrite: false })
    );
    retMesh.position.set(0, 0, 0.012);
    grp.add(retMesh);
  }

  // Bottom slate metadata bar
  if (code || caption) {
    const slateTex = canvasTex((g, cw, ch) => {
      g.fillStyle = '#0c0b10';
      g.fillRect(0, 0, cw, ch);
      g.fillStyle = accent;
      g.fillRect(24, ch * 0.28, 8, ch * 0.44);
      g.fillStyle = '#e8c98a';
      g.font = '600 38px "JetBrainsMono", monospace';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(code, 48, ch * 0.52);
      g.fillStyle = '#cfc6bc';
      g.font = '500 38px "NotoSansTC", sans-serif';
      g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText(caption, cw - 28, ch * 0.52);
    }, 1024, 96);
    const bar = new THREE.Mesh(
      new THREE.PlaneGeometry(w, barH),
      new THREE.MeshBasicMaterial({ map: slateTex, transparent: opacity < 1, opacity })
    );
    bar.position.set(0, -h / 2 - barH / 2 - 0.01, 0.004);
    grp.add(bar);
  }

  // Subtle floor reflection pool directly below plate
  if (reflect) {
    const refMat = new THREE.MeshBasicMaterial({
      map: ctx.tex(texKey),
      transparent: true,
      opacity: 0.10 * opacity,
      depthWrite: false,
    });
    const ref = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.5), refMat);
    ref.scale.y = -1;
    ref.position.set(0, -totalH / 2 - h * 0.32, -0.02);
    grp.add(ref);
  }

  return { group: grp, photoMat, w: totalW, h: totalH };
}

// Editorial darkroom dossier card: combines a real moody photograph + crisp A24 character/spec typography
export function dossierPlate(ctx, W, texKey, {
  w = 1.95,
  h = 2.85,
  glyph = '',
  kicker = '',
  name = '',
  role = '',
  accent = PAL.crimson,
} = {}) {
  const grp = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06),
    paperMat(W, { color: '#110f15', color2: '#1a1620', solid: true, rim: 0.4 })
  );
  slab.position.z = -0.032;
  grp.add(slab);

  // Top 52% real graded photograph window
  const imgH = h * 0.50;
  const img = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.06, imgH),
    new THREE.MeshBasicMaterial({ map: ctx.tex(texKey) })
  );
  img.position.set(0, h * 0.5 - imgH * 0.5 - 0.03, 0.002);
  grp.add(img);

  // Bottom 50% razor-sharp editorial typography panel + oversized watermark kanji
  const txtTex = canvasTex((g, cw, ch) => {
    g.fillStyle = '#0d0c11';
    g.fillRect(0, 0, cw, ch);
    // Accent rule across seam
    g.fillStyle = accent;
    g.fillRect(0, 0, cw, 10);
    // Oversized editorial kanji watermark on right
    g.fillStyle = accent;
    g.globalAlpha = 0.22;
    g.font = '900 380px "NotoSerifTC", serif';
    g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(glyph, cw - 20, ch * 0.54);
    g.globalAlpha = 1.0;

    // Sharp foreground kanji badge
    g.fillStyle = accent;
    g.font = '900 132px "NotoSerifTC", serif';
    g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText(glyph, 44, 48);

    // Kicker
    g.fillStyle = '#9e958e';
    g.font = '500 34px "JetBrainsMono", monospace';
    g.fillText(kicker, 198, 66);

    // Character Name
    g.fillStyle = '#f5eee4';
    g.font = '700 72px "NotoSerifTC", serif';
    g.fillText(name, 196, 114);

    // Role / Action line
    g.fillStyle = '#d4cbc2';
    g.font = '500 40px "NotoSansTC", sans-serif';
    g.fillText(role, 46, 250);
  }, 768, 420);

  const infoH = h * 0.48;
  const info = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.06, infoH),
    new THREE.MeshBasicMaterial({ map: txtTex })
  );
  info.position.set(0, -h * 0.5 + infoH * 0.5 + 0.03, 0.004);
  grp.add(info);

  // Glowing accent top bar
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.035, 0.07),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  bar.position.set(0, h / 2 + 0.055, -0.025);
  grp.add(bar);

  return { group: grp };
}

// Floating 35mm cinema contact-sheet filmstrip for subtle depth parallax
export function filmStrip(ctx, W, keys, { w = 1.1, gap = 0.08 } = {}) {
  const grp = new THREE.Group();
  const fh = w / 1.5;
  const step = fh + gap;
  const totalH = keys.length * step + 0.16;
  const backing = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.24, totalH),
    new THREE.MeshBasicMaterial({ color: '#09080c', transparent: true, opacity: 0.82 })
  );
  grp.add(backing);
  keys.forEach((k, i) => {
    const y = (keys.length - 1) * 0.5 * step - i * step;
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, fh),
      new THREE.MeshBasicMaterial({ map: ctx.tex(k), transparent: true, opacity: 0.72 })
    );
    p.position.set(0, y, 0.005);
    grp.add(p);
  });
  return grp;
}

// Floating razor-thin cinema 1.50:1 viewfinder frame
export function viewfinderFrame(w = 3.6, h = 2.4, color = PAL.amber) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 });
  const t = 0.016;
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, t, t), mat); top.position.y = h / 2;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, t, t), mat); bot.position.y = -h / 2;
  const lft = new THREE.Mesh(new THREE.BoxGeometry(t, h, t), mat); lft.position.x = -w / 2;
  const rgt = new THREE.Mesh(new THREE.BoxGeometry(t, h, t), mat); rgt.position.x = w / 2;
  grp.add(top, bot, lft, rgt);
  return grp;
}
