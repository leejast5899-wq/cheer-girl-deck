// 08 美術提案 — K 大房間：啦啦隊週邊滿牆佈置・海報、應援毛巾、收藏小物與螢幕幽藍 (P.18)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeFrameCard, makeSilhouette, makeDust, darkWallTex, signTex } from './lib/noir.js';

const S = byId('art');

export const art = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 250,
      look: { exposure: 0.96, bloom: 0.80, threshold: 0.84, knee: 0.58, contrast: 1.2, saturation: 1.06, vignette: 0.64, grain: 0.048, halation: 0.48 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#66c6e8', keyDir: [0.15, 0.45, 0.85], keyI: 1.35,
      sky: '#0c1c2c', ground: '#050508', hemiI: 0.2,
      fog: '#060810', density: 0.042,
      lamp: '#48c6e8', lampI: 3.4, lampR: 5.5, lampP: [0, 1.4, -0.5],
    });
    scene.add(backdrop(W, { top: '#020306', mid: '#060b14', bottom: '#0c0d16', horizon: 0.1 }));

    const wallTex = darkWallTex();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshBasicMaterial({ map: wallTex }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const wallM = paperMat(W, { color: '#101218', color2: '#090a0e', solid: true, mottle: 2.2 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 0.1), wallM);
    backWall.position.set(0, 2.4, -2.5);
    scene.add(backWall);

    // K 大's bedroom desk + glowing eerie cyan PC monitor casting 《藍色恐懼》 illumination
    const deskM = paperMat(W, { color: '#1b1a20', color2: '#111015', solid: true, gold: 0.18 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.78, 0.95), deskM);
    desk.position.set(0, 0.39, -1.75);
    scene.add(desk);

    const monTex = signTex((g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#0f3a58'); gr.addColorStop(0.5, '#3cc4eb'); gr.addColorStop(1, '#123e5c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 48px "JetBrainsMono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('COCO ARCHIVE · 應援收藏庫', w / 2, h / 2);
    }, 512, 320);
    const monitor = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), new THREE.MeshBasicMaterial({ map: monTex }));
    monitor.position.set(0, 1.22, -1.92);
    scene.add(monitor);
    const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.68, 0.04), deskM);
    monFrame.position.set(0, 1.22, -1.95);
    scene.add(monFrame);

    // Hanging cheerleading towels on left wall + shelf of collectibles
    const towelM1 = paperMat(W, { color: '#d95432', color2: '#b0381e', solid: true, gold: 0.4 });
    const towelM2 = paperMat(W, { color: '#e8b97c', color2: '#c48d4a', solid: true, gold: 0.4 });
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.03), towelM1); t1.position.set(-3.4, 2.75, -2.42);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.03), towelM2); t2.position.set(-3.4, 2.15, -2.42);
    scene.add(t1, t2);

    // Slide 18 Real Keynote Art-Direction References mounted on the room walls (darkroom cyan-tinted & cleanly spaced)
    const a2 = makeFrameCard(ctx, W, 'kn_art_2', {
      h: 1.65, title: '美術空間：週邊滿牆包圍', sub: '海報、應援毛巾與燈串佈置', accent: '#58c0e6',
      tint: '#d4e6f4', vignette: 0.38,
    });
    a2.group.position.set(0, 2.98, -2.35);
    scene.add(a2.group);

    const a0 = makeFrameCard(ctx, W, 'kn_art_0', {
      h: 1.65, title: '收藏小物：應援抱枕', sub: '「花錢支持」具象化成房間陳設', accent: '#ff9852',
      tint: '#dce6ee', vignette: 0.36,
    });
    a0.group.position.set(-3.1, 1.52, -1.35);
    a0.group.rotation.y = 0.34;
    scene.add(a0.group);

    const a1 = makeFrameCard(ctx, W, 'kn_art_1', {
      h: 1.65, title: '收藏物件：寫真小卡與海報', sub: '甜美笑容在幽藍暗室中凝視', accent: '#e8b97c',
      tint: '#d6e6f2', vignette: 0.36,
    });
    a1.group.position.set(3.1, 1.62, -1.35);
    a1.group.rotation.y = -0.34;
    scene.add(a1.group);

    // K 大 (no camera) standing in the eerie cyan glow beside his shrine desk
    const kDa = makeSilhouette(W, { role: 'kda', height: 1.66, shadow: true });
    kDa.position.set(1.25, 0, -0.75);
    kDa.rotation.y = -0.38;
    scene.add(kDa);

    const dust = makeDust(scene, { color: '#58c0e6', color2: '#ffd2a2', count: 120, box: [10, 4.5, 7] });

    const camRig = rig(cam, [
      { p: [0.0, 1.85, 4.2], t: [0.0, 1.8, -1.9], fov: 35 },
      { p: [-1.8, 1.75, 2.8], t: [-1.2, 1.75, -1.8], fov: 34, ease: 2.4 },
      { p: [1.5, 1.65, 2.4], t: [0.6, 1.45, -1.5], fov: 32, ease: 2.3 },
      { p: [0.0, 2.0, 5.2], t: [0.0, 1.75, -1.8], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.26) * 0.08; },
    });

    const sh = shell(ctx, st, 'art', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        a2.focus(Math.max(1 - b1, 0.52), { dimMin: 0.45 });
        a0.focus(b1 * (1 - b2 * 0.55), { dimMin: 0.45 });
        a1.focus(b2, { dimMin: 0.45 });
        W.set({ lampI: 3.4 - b2 * 1.1 + Math.sin(s.t * 5.0) * 0.15 });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
