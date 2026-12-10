// Shared 3D props & mipmapped 1024^2 CanvasTexture builders for 《樂天，女孩》 (Cheer, Girl).
import * as THREE from 'three';
import { paperMat } from './paper.js';

// High-DPI mipmapped canvas texture painted cleanly onto 3D props
export function signTex(drawFn, w = 1024, h = 1024) {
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

// Reusable 2-meter black-windbreaker mascot with oversized rigid grinning head (K 大 / original mascot)
export function makeMascot(W, { scale = 1, glowRed = true } = {}) {
  const grp = new THREE.Group();
  const coat = paperMat(W, { color: '#141318', color2: '#1e1c24', solid: true, mottle: 2.5, rim: 0.45 });
  const glove = paperMat(W, { color: '#0c0b0e', color2: '#16151a', solid: true, rim: 0.35 });
  const mask = paperMat(W, { color: '#dcd2c0', color2: '#c5b8a2', solid: true, mottle: 3.5, rim: 0.55 });
  const earC = paperMat(W, { color: '#c44628', color2: '#9a301a', solid: true, rim: 0.4 });
  const meshM = paperMat(W, { color: '#0a090c', solid: true });

  // Heavy cylindrical stance legs (cement-pillar posture)
  for (const sx of [-0.18, 0.18]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.85, 12), coat);
    leg.position.set(sx, 0.425, 0);
    grp.add(leg);
  }
  // Wide oversized black windbreaker torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.96, 16), coat);
  torso.position.set(0, 1.24, 0);
  grp.add(torso);
  // Broad shoulder mantle
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), coat);
  shoulders.scale.set(1.22, 0.55, 0.85);
  shoulders.position.set(0, 1.66, 0);
  grp.add(shoulders);

  // Arms (left & right groups for slight posing)
  const leftArm = new THREE.Group(); leftArm.position.set(-0.46, 1.62, 0);
  const rightArm = new THREE.Group(); rightArm.position.set(0.46, 1.62, 0);
  for (const [ag, dir] of [[leftArm, -1], [rightArm, 1]]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.72, 12), coat);
    sleeve.position.set(dir * 0.04, -0.34, 0.03);
    sleeve.rotation.z = dir * 0.12;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), glove);
    hand.position.set(dir * 0.08, -0.72, 0.05);
    ag.add(sleeve, hand);
    grp.add(ag);
  }

  // Head pivot (can tilt 15 deg independently!)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 2.02, 0.02);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), mask);
  skull.scale.set(1.06, 0.96, 0.98);
  headGrp.add(skull);

  // Stylized mascot ears
  for (const sx of [-0.28, 0.28]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), earC);
    ear.position.set(sx, 0.27, -0.02);
    headGrp.add(ear);
  }

  // Painted eerie rigid smile & dark eyes on front faceplate
  const faceTex = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Rigid happy eyes (curved arcs)
    g.strokeStyle = '#141216';
    g.lineWidth = 28;
    g.lineCap = 'round';
    for (const ex of [320, 704]) {
      g.beginPath(); g.arc(ex, 400, 78, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
    // Rosy cheer cheeks
    g.fillStyle = 'rgba(210, 72, 54, 0.42)';
    g.beginPath(); g.ellipse(240, 505, 65, 40, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(784, 505, 65, 40, 0, 0, Math.PI * 2); g.fill();
    // Wide grinning mouth mesh slit (dark honeycomb interior)
    g.fillStyle = '#070609';
    g.beginPath();
    g.arc(512, 520, 240, 0.14 * Math.PI, 0.86 * Math.PI);
    g.quadraticCurveTo(512, 600, 512 + 240 * Math.cos(0.14 * Math.PI), 520 + 240 * Math.sin(0.14 * Math.PI));
    g.fill();
    g.strokeStyle = '#261c1a'; g.lineWidth = 10; g.stroke();
    // Subtle honeycomb lines inside mouth
    g.strokeStyle = 'rgba(95, 85, 85, 0.28)'; g.lineWidth = 3;
    for (let x = 280; x <= 740; x += 22) {
      g.beginPath(); g.moveTo(x, 540); g.lineTo(x, 760); g.stroke();
    }
    for (let y = 555; y <= 750; y += 22) {
      g.beginPath(); g.moveTo(280, y); g.lineTo(740, y); g.stroke();
    }
  }, 1024, 1024);

  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.368, 22, 18, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.18, Math.PI * 0.64),
    new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, depthWrite: false })
  );
  facePatch.scale.set(1.06, 0.96, 0.98);
  facePatch.rotation.y = Math.PI * 0.5; // face +Z
  headGrp.add(facePatch);

  // Subtle crimson lens/glasses glint inside mouth mesh
  const redDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshBasicMaterial({ color: glowRed ? '#ff3628' : '#111111' })
  );
  redDot.position.set(0.02, -0.06, 0.355);
  headGrp.add(redDot);

  grp.add(headGrp);
  grp.scale.setScalar(scale);
  return { group: grp, head: headGrp, leftArm, rightArm, redDot };
}

// Reusable stylized human silhouette (Coco / K 大)
export function makeSilhouette(W, { color = '#1c1922', accent = '#d9542b', height = 1.65, kneeTape = false, telephoto = false } = {}) {
  const grp = new THREE.Group();
  const bodyM = paperMat(W, { color, color2: '#121016', solid: true, rim: 0.5 });
  const skinM = paperMat(W, { color: '#d8beaa', color2: '#bfa28d', solid: true, rim: 0.3 });
  const accM = paperMat(W, { color: accent, color2: '#a8341c', solid: true, rim: 0.45 });
  const sc = height / 1.65;

  for (const sx of [-0.1, 0.1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.78, 10), kneeTape ? skinM : bodyM);
    leg.position.set(sx, 0.39, 0);
    grp.add(leg);
  }
  if (kneeTape) {
    // Signature beige kinesiology tape on right knee
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.11, 10), paperMat(W, { color: '#e2b896', solid: true }));
    tape.position.set(0.1, 0.43, 0);
    grp.add(tape);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 14), accM);
    skirt.position.set(0, 0.86, 0);
    grp.add(skirt);
  }
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.52, 12), kneeTape ? accM : bodyM);
  torso.position.set(0, 1.15, 0);
  grp.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), kneeTape ? skinM : bodyM);
  head.position.set(0, 1.53, 0);
  grp.add(head);

  if (telephoto) {
    // 400mm white telephoto cannon lens + camera body + red tally dot
    const camB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.12), paperMat(W, { color: '#18181c', solid: true }));
    camB.position.set(0.04, 1.44, 0.16);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.56, 14), paperMat(W, { color: '#ece9e1', color2: '#d5d0c4', solid: true, rim: 0.35 }));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0.04, 1.44, 0.46);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.024, 14), new THREE.MeshBasicMaterial({ color: '#d63226' }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.04, 1.44, 0.64);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), new THREE.MeshBasicMaterial({ color: '#4588a8' }));
    glass.position.set(0.04, 1.44, 0.742);
    grp.add(camB, barrel, ring, glass);
  }
  grp.scale.setScalar(sc);
  return grp;
}

// Reusable cinema camera rig on tripod (FX3 / ZV-E1)
export function makeCinemaCam(W, { label = 'A 機 FX3', color = '#d64136', coneLen = 4.2 } = {}) {
  const grp = new THREE.Group();
  const darkM = paperMat(W, { color: '#1e1f24', color2: '#2d2f38', solid: true, rim: 0.4 });
  const metalM = paperMat(W, { color: '#585c68', solid: true });
  // Tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 1.25, 6), metalM);
    leg.position.set(Math.cos(a) * 0.24, 0.58, Math.sin(a) * 0.24);
    leg.rotation.z = -Math.cos(a) * 0.32;
    leg.rotation.x = Math.sin(a) * 0.32;
    grp.add(leg);
  }
  const head = new THREE.Group(); head.position.set(0, 1.22, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), darkM);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.28, 14), darkM);
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 0, 0.24);
  const matte = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.06), darkM);
  matte.position.set(0, 0, 0.4);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color }));
  tally.position.set(0.07, 0.09, 0.08);
  // Translucent frustum light cone
  const coneGeo = new THREE.ConeGeometry(coneLen * 0.34, coneLen, 4, 1, true);
  coneGeo.rotateY(Math.PI / 4);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, coneLen * 0.5 + 0.42);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.add(body, lens, matte, tally, cone);

  // Label plate above camera
  const lt = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(12,10,14,0.84)';
    g.fillRect(30, 80, w - 60, h - 160);
    g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(30, 80, w - 60, h - 160);
    g.fillStyle = '#f5eee4'; g.font = '700 130px "NotoSansTC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, w / 2, h / 2);
  }, 1024, 384);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.27), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
  tag.position.set(0, 0.34, 0);
  head.add(tag);

  grp.add(head);
  return { group: grp, head, cone };
}

// Reusable #23 rhinestone magnetic badge + reverse micro-tracker disc
export function makePin23(W, { scale = 1 } = {}) {
  const grp = new THREE.Group();
  const frontTex = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const grd = g.createRadialGradient(cx - 80, cy - 80, 40, cx, cy, 460);
    grd.addColorStop(0, '#fff2cf');
    grd.addColorStop(0.4, '#e69d52');
    grd.addColorStop(0.85, '#b84226');
    grd.addColorStop(1, '#58160d');
    g.fillStyle = grd;
    g.beginPath(); g.arc(cx, cy, 460, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff5dc'; g.lineWidth = 22; g.stroke();
    // Rhinestone sparkle dots around rim
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffe3a8';
      g.beginPath(); g.arc(cx + Math.cos(a) * 412, cy + Math.sin(a) * 412, 16, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#140b0a';
    g.font = '900 320px "NotoSerifTC", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('#23', cx, cy + 16);
  }, 1024, 1024);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 36), paperMat(W, { color: '#d8b068', gold: 0.8, solid: true }));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), new THREE.MeshBasicMaterial({ map: frontTex, transparent: true }));
  face.position.z = 0.032;
  const backPlate = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), paperMat(W, { color: '#38363c', solid: true }));
  backPlate.rotation.y = Math.PI; backPlate.position.z = -0.032;

  // White circular micro-tracker glued to the reverse!
  const tracker = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 28), paperMat(W, { color: '#f0ece4', color2: '#d8d2c6', solid: true }));
  tracker.rotation.x = Math.PI / 2; tracker.position.set(0, -0.04, -0.055);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: '#ff2b1f' }));
  led.position.set(0, 0.05, -0.085);

  grp.add(rim, face, backPlate, tracker, led);
  grp.scale.setScalar(scale);
  return { group: grp, led };
}
