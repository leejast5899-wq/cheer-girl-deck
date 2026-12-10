// 03 攝影參考 — 《藍色恐懼》×《黑天鵝》 (P.5–P.6：偶像舞台與狂粉窺視構圖➔ 鏡像分裂與密室壓迫對視)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeFrameCard, makeCinemaCam, makeSilhouette, makeMascot, makeDust, darkWallTex } from './lib/noir.js';

const S = byId('camera');

export const camera = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 1.0, bloom: 0.72, threshold: 0.88, knee: 0.56, contrast: 1.16, saturation: 1.05, vignette: 0.55, grain: 0.042, halation: 0.45 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#9ed2ea', keyDir: [0.3, 0.65, 0.6], keyI: 1.65,
      sky: '#182b3a', ground: '#09080c', hemiI: 0.25,
      fog: '#080b12', density: 0.032,
      lamp: '#e05832', lampI: 2.8, lampR: 7.5, lampP: [-2.8, 2.6, 0.8],
    });
    scene.add(backdrop(W, { top: '#04060a', mid: '#0b121c', bottom: '#151018', horizon: 0.1 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshBasicMaterial({ map: darkWallTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Left Wing (Slide 05): 《藍色恐懼》×《黑天鵝》 舞台與狂粉窺視構圖
    const p05a = makeFrameCard(ctx, W, 'kn_s05_0', {
      h: 1.55, title: '《藍色恐懼》偶像舞台', sub: '炫目表演與看台孤立感', accent: '#e05832',
      tint: '#eef2f6', vignette: 0.28,
    });
    p05a.group.position.set(-4.1, 2.05, -1.6);
    p05a.group.rotation.y = 0.22;
    scene.add(p05a.group);

    const p05b = makeFrameCard(ctx, W, 'kn_s05_1', {
      h: 1.55, title: '《黑天鵝》俯視窺視', sub: '建築樓梯縱深 × 視線追蹤', accent: '#58c0e6',
      tint: '#e8f1f8', vignette: 0.28,
    });
    p05b.group.position.set(-1.35, 2.05, -2.1);
    p05b.group.rotation.y = 0.08;
    scene.add(p05b.group);

    const camA = makeCinemaCam(W, { label: '靜態定鏡 · 窺視構圖', color: '#e05832', coneLen: 3.8 });
    camA.group.position.set(-2.9, 0, 1.3);
    camA.group.rotation.y = 0.25;
    scene.add(camA.group);

    // Floating 1.50:1 gold viewfinder frame hovering between wings
    const vf = new THREE.Group();
    vf.position.set(0, 1.9, 0.45);
    const vfMat = paperMat(W, { color: '#d8b068', gold: 0.85, solid: true });
    const fw = 2.4, fh = 1.6, th = 0.045;
    const tb = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.06), vfMat); tb.position.y = fh / 2;
    const bb = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.06), vfMat); bb.position.y = -fh / 2;
    const lb = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.06), vfMat); lb.position.x = -fw / 2;
    const rb = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.06), vfMat); rb.position.x = fw / 2;
    vf.add(tb, bb, lb, rb);
    scene.add(vf);

    // Right Wing (Slide 06): 鏡像分裂與密室壓迫對視
    const p06a = makeFrameCard(ctx, W, 'kn_s06_0', {
      h: 1.55, title: '《黑天鵝》化妝鏡分裂', sub: '鏡框內雙影重疊壓迫', accent: '#d8b068',
      tint: '#edeff4', vignette: 0.30,
    });
    p06a.group.position.set(1.65, 2.05, -2.0);
    p06a.group.rotation.y = -0.1;
    scene.add(p06a.group);

    const p06b = makeFrameCard(ctx, W, 'kn_s06_1', {
      h: 1.55, title: '《藍色恐懼》鏡面凝視', sub: '真實與虛像錯位對視', accent: '#58c0e6',
      tint: '#e6f0f8', vignette: 0.30,
    });
    p06b.group.position.set(4.35, 2.05, -1.4);
    p06b.group.rotation.y = -0.24;
    scene.add(p06b.group);

    // Coco & Mascot standing across an invisible mirror line on the right
    const coco = makeSilhouette(W, { role: 'coco', height: 1.58, kneeTape: true, shadow: true });
    coco.position.set(2.35, 0, 0.3);
    coco.rotation.y = 0.45;
    scene.add(coco);

    const mascot = makeMascot(W, { scale: 0.96, glowRed: true, shadow: true });
    mascot.group.position.set(3.55, 0, 0.1);
    mascot.group.rotation.y = -0.45;
    scene.add(mascot.group);

    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#58c0e6', count: 130 });

    const camRig = rig(cam, [
      { p: [-2.7, 1.85, 4.4], t: [-2.7, 1.9, -1.8], fov: 34 },
      { p: [2.9, 1.85, 4.4], t: [2.9, 1.85, -1.5], fov: 33, ease: 2.5 },
      { p: [0.0, 1.85, 5.4], t: [0.0, 1.85, -1.0], fov: 35, ease: 2.2 },
      { p: [0.0, 2.2, 7.8], t: [0.0, 1.75, -1.5], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.1; },
    });

    const sh = shell(ctx, st, 'camera', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        const leftFocus = Math.max(1 - b1, b2 * 0.85);
        const rightFocus = Math.max(b1 * (1 - b2 * 0.15), b2 * 0.85);
        p05a.focus(leftFocus); p05b.focus(leftFocus);
        p06a.focus(rightFocus); p06b.focus(rightFocus);
        vf.position.x = -2.2 + b1 * 4.8 - b2 * 2.6;
        vf.rotation.y = Math.sin(s.t * 0.5) * 0.08;
        mascot.head.rotation.z = -b1 * 0.22;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
