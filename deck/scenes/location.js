// 06 台北體育館 — 紅館實景勘景與場館結構模型 (P.14–P.15：台北體育館三張實勘照 ＋ 3D 球場看台紙雕模型)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, scatter } from './lib/paper.js';
import { makeFrameCard, makeSilhouette, makeDust, mapleFloorTex } from './lib/noir.js';

const S = byId('location');

export const location = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.04, far: 300,
      look: { exposure: 1.02, bloom: 0.65, threshold: 0.90, knee: 0.56, contrast: 1.14, saturation: 1.05, vignette: 0.52, grain: 0.04, halation: 0.42 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd6a8', keyDir: [0.3, 0.75, 0.5], keyI: 1.9,
      sky: '#223044', ground: '#100a0a', hemiI: 0.28,
      fog: '#0d090d', density: 0.025,
      lamp: '#e05832', lampI: 2.8, lampR: 9.0, lampP: [0, 4.4, 1.5],
    });
    scene.add(backdrop(W, { top: '#05060a', mid: '#110d14', bottom: '#1f1114', horizon: 0.14 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 24), new THREE.MeshBasicMaterial({ map: mapleFloorTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Centerpiece 3D miniature Taipei Gymnasium architectural cut-paper diorama table
    const baseM = paperMat(W, { color: '#18141a', color2: '#100d12', solid: true, gold: 0.35 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 3.2), baseM);
    plinth.position.set(0, 0.325, 0.2);
    scene.add(plinth);

    const miniCourt = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), new THREE.MeshBasicMaterial({ map: mapleFloorTex() }));
    miniCourt.rotation.x = -Math.PI / 2;
    miniCourt.position.set(0, 0.66, 0.55);
    scene.add(miniCourt);

    const seatM = paperMat(W, { color: '#c44628', color2: '#9a2e18', inst: true, ic: true, solid: true });
    const miniCoords = [];
    for (let r = 0; r < 4; r++) {
      for (let x = -2.1; x <= 2.1; x += 0.28) {
        miniCoords.push([x, 0.72 + r * 0.14, -0.55 - r * 0.2]);
      }
    }
    scene.add(scatter(
      new THREE.BoxGeometry(0.20, 0.12, 0.04), seatM, miniCoords.length,
      (i) => ({ p: miniCoords[i], r: [0, 0, 0], s: 1, c: i % 2 ? '#d25232' : '#9c2d17' }), 7
    ));

    // Mini Coco & K 大 scale figures showing spatial distance in the arena
    const miniCoco = makeSilhouette(W, { role: 'coco', height: 0.44, kneeTape: true, shadow: false });
    miniCoco.position.set(-0.6, 0.66, 0.55);
    scene.add(miniCoco);
    const miniKda = makeSilhouette(W, { role: 'kda_cam', height: 0.46, telephoto: true, shadow: false });
    miniKda.position.set(0.0, 1.14, -1.0);
    scene.add(miniKda);

    // Three real Keynote scouting lightboxes from Slides 14–15 arranged behind the architectural model
    const l0 = makeFrameCard(ctx, W, 'kn_loc_0', {
      h: 1.95, title: '台北體育館・主球場實景', sub: '高架鋼構與全場視角', accent: '#e05832',
    });
    l0.group.position.set(-3.65, 2.25, -1.85);
    l0.group.rotation.y = 0.28;
    scene.add(l0.group);

    const l1 = makeFrameCard(ctx, W, 'kn_loc_1', {
      h: 2.15, title: '台北體育館・橘紅看台', sub: '層層座席形成幾何窺視線條', accent: '#d8b068',
    });
    l1.group.position.set(0, 2.45, -2.55);
    scene.add(l1.group);

    const l2 = makeFrameCard(ctx, W, 'kn_loc_2', {
      h: 1.95, title: '台北體育館・空場木地板', sub: '冷白頂燈與開放空間孤立感', accent: '#58c0e6',
    });
    l2.group.position.set(3.65, 2.25, -1.85);
    l2.group.rotation.y = -0.28;
    scene.add(l2.group);

    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#8ad8f0', count: 140 });

    const camRig = rig(cam, [
      { p: [0.0, 2.2, 6.4], t: [0.0, 1.7, -1.5], fov: 36 },
      { p: [-2.8, 2.05, 4.6], t: [-1.4, 1.85, -1.8], fov: 35, ease: 2.5 },
      { p: [2.8, 2.05, 4.6], t: [1.4, 1.85, -1.8], fov: 35, ease: 2.3 },
      { p: [0.0, 2.4, 7.6], t: [0.0, 1.7, -1.6], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.12; },
    });

    const sh = shell(ctx, st, 'location', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        l1.focus(Math.max(1 - b1, 0.55));
        l0.focus(b1 * (1 - b2 * 0.55));
        l2.focus(b2);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
