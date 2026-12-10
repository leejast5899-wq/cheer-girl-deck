// 07 妝造與定妝 — 球場甜美青春 × 私下黑白灰極簡反差 (P.16–P.17)
import * as THREE from 'three';
import { stage, E, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeFrameCard, makeSilhouette, makeDust, darkWallTex } from './lib/noir.js';

const S = byId('wardrobe');

export const wardrobe = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.04, far: 300,
      look: { exposure: 1.04, bloom: 0.68, threshold: 0.88, knee: 0.56, contrast: 1.15, saturation: 1.06, vignette: 0.52, grain: 0.04, halation: 0.42 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd8b0', keyDir: [0.3, 0.7, 0.5], keyI: 1.85,
      sky: '#202634', ground: '#0b090c', hemiI: 0.28,
      fog: '#09090d', density: 0.026,
      lamp: '#ff9648', lampI: 2.8, lampR: 7.5, lampP: [-3.0, 2.6, 1.0],
    });
    scene.add(backdrop(W, { top: '#050508', mid: '#0f0d14', bottom: '#191216', horizon: 0.12 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshBasicMaterial({ map: darkWallTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Central glowing gold mirror frame dividing Stage Idol (Left) vs Off-duty Monochrome (Right)
    const divider = new THREE.Group();
    divider.position.set(0, 1.85, -0.4);
    const divM = paperMat(W, { color: '#d8b068', gold: 0.88, solid: true });
    const divGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.08, 3.2),
      new THREE.MeshBasicMaterial({ color: '#ffe8c2', transparent: true, opacity: 0.72 })
    );
    const divPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.14), divM);
    divPost.position.z = -0.06;
    divider.add(divGlass, divPost);
    scene.add(divider);

    // Left Side (Slide 16 + Slide 17 cheer uniform): 甜美、親切、青春感 & 乾淨俐落啦啦隊造型
    const m0 = makeFrameCard(ctx, W, 'kn_makeup_0', {
      h: 1.55, title: '妝造參考 01', sub: '甜美親切・球場青春感', accent: '#ff9852',
    });
    m0.group.position.set(-5.2, 2.05, -0.6);
    m0.group.rotation.y = 0.34;
    scene.add(m0.group);

    const m1 = makeFrameCard(ctx, W, 'kn_makeup_1', {
      h: 1.65, title: '妝造參考 02', sub: '活潑亮眼舞台神態', accent: '#ff9852',
    });
    m1.group.position.set(-3.2, 2.05, -1.65);
    m1.group.rotation.y = 0.18;
    scene.add(m1.group);

    const m2 = makeFrameCard(ctx, W, 'kn_makeup_2', {
      h: 1.35, title: '妝造參考 03', sub: '舞台燈光下高彩神采', accent: '#ff9852',
    });
    m2.group.position.set(-1.35, 1.45, -2.05);
    m2.group.rotation.y = 0.08;
    scene.add(m2.group);

    const fitCheer = makeFrameCard(ctx, W, 'kn_fitting_0', {
      h: 1.95, title: '定妝：啦啦隊表演造型', sub: '乾淨俐落・高彩應援服', accent: '#e05832',
    });
    fitCheer.group.position.set(-1.55, 3.05, -1.55);
    fitCheer.group.rotation.y = 0.12;
    scene.add(fitCheer.group);

    const cocoStand = makeSilhouette(W, { role: 'coco', height: 1.64, kneeTape: true, shadow: true });
    cocoStand.position.set(-2.35, 0, 0.85);
    cocoStand.rotation.y = 0.25;
    scene.add(cocoStand);

    // Right Side (Slide 17 off-duty): 私底下簡單日常・黑白灰色系
    const fitMono1 = makeFrameCard(ctx, W, 'kn_fitting_1', {
      h: 2.15, title: '定妝：私下日常 01', sub: '簡單日常・黑灰素色外搭', accent: '#9aa4b2',
    });
    fitMono1.group.position.set(1.95, 1.95, -1.65);
    fitMono1.group.rotation.y = -0.14;
    scene.add(fitMono1.group);

    const fitMono2 = makeFrameCard(ctx, W, 'kn_fitting_2', {
      h: 2.15, title: '定妝：私下日常 02', sub: '黑白灰色系・色彩抽空對比', accent: '#c4cdd6',
    });
    fitMono2.group.position.set(4.35, 1.95, -0.95);
    fitMono2.group.rotation.y = -0.28;
    scene.add(fitMono2.group);

    const dust = makeDust(scene, { color: '#ffd8ae', color2: '#b0c4d8', count: 130 });

    const camRig = rig(cam, [
      { p: [-3.2, 1.85, 4.6], t: [-3.0, 1.85, -1.2], fov: 35 },
      { p: [2.8, 1.88, 4.5], t: [2.9, 1.85, -1.2], fov: 34, ease: 2.5 },
      { p: [0.0, 2.05, 6.8], t: [0.0, 1.85, -1.2], fov: 37, ease: 2.2 },
      { p: [0.0, 2.25, 8.2], t: [0.0, 1.8, -1.2], fov: 38, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.11; },
    });

    const sh = shell(ctx, st, 'wardrobe', { scrimStrength: 0.54 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.0, E.io2);
        W.set({
          lamp: b1 < 0.5 ? '#ff9648' : '#a8c4d8',
          lampP: [lerp(-3.0, 3.0, b1), 2.6, 1.0],
        });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
