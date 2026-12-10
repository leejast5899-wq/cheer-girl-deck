// 01 核心概念 — 創意提案 (P.1–P.2：親密建立在金錢之上、算帳的付出、失去拒絕的自由)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, card, scatter } from './lib/paper.js';
import { makeSilhouette, makeMascot, makeDust, makeSoftSpot, mapleFloorTex, signTex } from './lib/noir.js';

const S = byId('concept');

export const concept = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.05, far: 300,
      look: { exposure: 1.04, bloom: 0.65, threshold: 0.90, knee: 0.55, contrast: 1.16, saturation: 1.06, vignette: 0.54, grain: 0.042, halation: 0.42, warm: 0.06 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd6a8', keyDir: [0.35, 0.72, 0.48], keyI: 2.1,
      sky: '#202638', ground: '#120a09', hemiI: 0.28,
      fog: '#11090c', density: 0.024,
      lamp: '#e05832', lampI: 3.0, lampR: 8.5, lampP: [0, 5.4, 2.0],
    });
    scene.add(backdrop(W, { top: '#050508', mid: '#140c10', bottom: '#231012', horizon: 0.14 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: mapleFloorTex() }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 2);
    scene.add(floor);

    // Individual cut-paper orange-red stadium bleachers + gold aisle rails
    const riserA = paperMat(W, { color: '#1b1518', color2: '#120d10', solid: true, mottle: 2.2, rim: 0.25 });
    const riserB = paperMat(W, { color: '#141013', color2: '#0c090c', solid: true, mottle: 2.0 });
    const seatM = paperMat(W, { color: '#c44628', color2: '#9a2e18', trans: 0.08, inst: true, ic: true, mottle: 3.2, rim: 0.25 });
    const railM = paperMat(W, { color: '#1b161a', solid: true, gold: 0.35 });
    const goldRailM = paperMat(W, { color: '#c8a05a', gold: 0.85, solid: true });

    const seatCoords = [];
    for (let r = 0; r < 9; r++) {
      const y = 0.6 + r * 0.62;
      const z = -2.2 - r * 1.18;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(28, 0.58, 1.15), r % 2 === 0 ? riserA : riserB);
      deck.position.set(0, y - 0.29, z);
      scene.add(deck);
      for (let x = -11.5; x <= 11.5; x += 0.88) {
        if (Math.abs(x) > 1.3 && Math.abs(x) < 2.2) continue;
        if (r === 4 && Math.abs(x) < 0.7) continue;
        seatCoords.push({ x, y: y + 0.24, z: z - 0.34 });
      }
    }
    scene.add(scatter(
      new THREE.BoxGeometry(0.62, 0.44, 0.06), seatM, seatCoords.length,
      (i, R) => ({ p: [seatCoords[i].x, seatCoords[i].y, seatCoords[i].z], r: [-0.08, (R() - 0.5) * 0.03, 0], s: [1, 0.96 + R() * 0.08, 1], c: i % 3 === 0 ? '#d25232' : i % 3 === 1 ? '#b83e22' : '#9c2d17' }),
      19
    ));
    for (const ax of [-1.75, 1.75]) {
      const hr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 10.8), goldRailM);
      hr.position.set(ax, 3.65, -6.9); hr.rotation.x = -0.48;
      scene.add(hr);
    }

    const barrier = new THREE.Mesh(card([[-14, 0], [14, 0], [14, 0.72], [-14, 0.72]], 0.08), railM);
    barrier.position.set(0, 0, -1.55); scene.add(barrier);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 0.1), goldRailM);
    barTop.position.set(0, 0.74, -1.55); scene.add(barTop);

    // K 大 watching from empty Section D center + Coco on stage
    const kDa = makeSilhouette(W, { role: 'kda_cam', height: 1.78, telephoto: true, shadow: true });
    kDa.position.set(0, 3.08, -6.92); scene.add(kDa);
    const coco = makeSilhouette(W, { role: 'coco', height: 1.66, kneeTape: true, shadow: true });
    coco.position.set(-1.35, 0, 2.25); coco.rotation.y = 0.22; scene.add(coco);

    // Floating translucent gold-trimmed "transaction / merch debt" tickets rising between K 大 and Coco (beat 1 & 2)
    const receipts = [];
    const labels = ['周邊應援', '記得名字', '多聊幾句', '為妳花了這麼多錢', '沒有拒絕的自由'];
    for (let i = 0; i < labels.length; i++) {
      const rt = signTex((g, w, h) => {
        g.fillStyle = 'rgba(14, 11, 16, 0.88)'; g.fillRect(0, 0, w, h);
        g.strokeStyle = i >= 3 ? '#e04838' : '#d8b068'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = i >= 3 ? '#ff8a75' : '#f5eee2'; g.font = '700 62px "NotoSansTC", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(labels[i], w / 2, h / 2);
      }, 512, 160);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.36), new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false;
      m.position.set(-1.1 + i * 0.52, 0.9 + (i % 3) * 0.45, 0.4 - i * 0.55);
      scene.add(m);
      receipts.push(m);
    }

    // Looming mascot silhouette representing suffocating commodity-love pressure on beat 2
    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(2.95, 0, 1.6); mascot.group.rotation.y = -0.58; scene.add(mascot.group);

    const spot = makeSoftSpot(W, { color: '#ff965a', opacity: 0.14, r: 3.4, h: 8.6, pos: [-1.35, 4.3, 2.25] });
    scene.add(spot.mesh);
    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#e85b3a', count: 140 });

    const camRig = rig(cam, [
      { p: [-0.2, 2.15, 9.4], t: [-0.4, 1.65, -2.2], fov: 35 },
      { p: [0.35, 2.95, 4.4], t: [0.0, 2.45, -4.5], fov: 31, ease: 2.6 },
      { p: [3.9, 1.78, 5.4], t: [0.95, 1.45, 1.7], fov: 32, ease: 2.2 },
      { p: [0.0, 2.6, 8.6], t: [0.0, 2.2, -2.4], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.13; P.y += Math.cos(s.t * 0.18) * 0.04; },
    });

    const sh = shell(ctx, st, 'concept', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 2.0, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);
        receipts.forEach((m, i) => {
          const op = clamp((i < 3 ? b1 : b2) * 0.92 * (1 - b3));
          m.material.opacity = op;
          m.visible = op > 0.02;
          m.position.y = 0.95 + (i % 3) * 0.42 + Math.sin(s.t * 1.1 + i) * 0.06;
        });
        coco.rotation.y = 0.22 + Math.sin(s.t * 1.4) * 0.05 * (1 - b2 * 0.5);
        mascot.group.position.x = 2.95 - b2 * 1.05;
        mascot.head.rotation.z = -b2 * 0.16;
        mascot.redDot.visible = Math.sin(s.t * 3.5) > -0.3 || b2 > 0.2;
        spot.u.uA.value = 0.14 * (1 - clamp(s.exit * 1.5));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
