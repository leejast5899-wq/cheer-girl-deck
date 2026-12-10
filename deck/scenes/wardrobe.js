// 07 妝造與定妝 — 球場甜美青春閃光 × 穿越鏡門抽空色彩 × 私服背後 K 大黑影跟蹤 (P.16–P.17)
import * as THREE from 'three';
import { stage, E, clamp, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import {
  makeFrameCard, makeSilhouette, makeSoftSpot, makeDust, darkWallTex, lerpHex,
  makeSightline, makeShutterFlash,
} from './lib/noir.js';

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

    // Left Side (Slide 16 + Slide 17 cheer uniform): 甜美、親切、青春感 & 乾淨俐落啦啦隊造型（純實拍定妝，不疊假紙偶）
    const m0 = makeFrameCard(ctx, W, 'kn_makeup_0', {
      h: 1.55, title: '妝造參考 01', sub: '甜美親切・球場青春感', accent: '#ff9852',
    });
    m0.group.position.set(-5.7, 2.0, -0.35);
    m0.group.rotation.y = 0.38;
    scene.add(m0.group);

    const m1 = makeFrameCard(ctx, W, 'kn_makeup_1', {
      h: 1.62, title: '妝造參考 02', sub: '活潑亮眼舞台神態', accent: '#ff9852',
    });
    m1.group.position.set(-3.95, 2.02, -1.35);
    m1.group.rotation.y = 0.24;
    scene.add(m1.group);

    const m2 = makeFrameCard(ctx, W, 'kn_makeup_2', {
      h: 1.52, title: '妝造參考 03', sub: '舞台燈光下高彩神采', accent: '#ff9852',
    });
    m2.group.position.set(-2.55, 1.98, -1.95);
    m2.group.rotation.y = 0.14;
    scene.add(m2.group);

    const fitCheer = makeFrameCard(ctx, W, 'kn_fitting_0', {
      h: 2.02, title: '定妝：啦啦隊表演造型', sub: '乾淨俐落・高彩應援服', accent: '#e05832',
    });
    fitCheer.group.position.set(-1.15, 2.05, -1.75);
    fitCheer.group.rotation.y = 0.08;
    scene.add(fitCheer.group);

    // Right Side (Slide 17 off-duty): 私底下簡單日常・黑白灰色系
    const fitMono1 = makeFrameCard(ctx, W, 'kn_fitting_1', {
      h: 2.1, title: '定妝：私下日常 01', sub: '簡單日常・黑灰素色外搭', accent: '#9aa4b2',
    });
    fitMono1.group.position.set(1.85, 2.02, -1.65);
    fitMono1.group.rotation.y = -0.14;
    scene.add(fitMono1.group);

    const fitMono2 = makeFrameCard(ctx, W, 'kn_fitting_2', {
      h: 2.1, title: '定妝：私下日常 02', sub: '黑白灰色系・色彩抽空對比', accent: '#c4cdd6',
    });
    fitMono2.group.position.set(4.15, 2.02, -0.95);
    fitMono2.group.rotation.y = -0.28;
    scene.add(fitMono2.group);

    // Left-wing warm cheer stage spotlight + celebratory paparazzi camera flashes (Beat 0)
    const stageSpot = makeSoftSpot(W, { color: '#ffae60', opacity: 0.15, r: 3.1, h: 6.4, pos: [-3.2, 3.2, -0.8] });
    scene.add(stageSpot.mesh);
    const cheerFlashA = makeShutterFlash({ color: '#fff2d8', size: 1.8 });
    cheerFlashA.mesh.position.set(-4.3, 2.75, -0.4);
    const cheerFlashB = makeShutterFlash({ color: '#ffe6c2', size: 1.5 });
    cheerFlashB.mesh.position.set(-1.55, 2.85, -0.8);
    scene.add(cheerFlashA.mesh, cheerFlashB.mesh);

    // Right-wing off-duty monochrome corridor shadow: K 大 silently stalking BEHIND the off-duty fitting portraits!
    const stalkShadow = makeSilhouette(W, { role: 'kda', height: 1.78, shadow: true });
    stalkShadow.position.set(0.65, 0, -2.95);
    stalkShadow.rotation.y = 0.42;
    scene.add(stalkShadow);

    const coldSpot = makeSoftSpot(W, { color: '#78b8d8', opacity: 0.0, r: 2.4, h: 6.2, pos: [2.8, 3.1, -2.5] });
    scene.add(coldSpot.mesh);
    const stalkSight = makeSightline({ color: '#58c0e6', radius: 0.008 });
    scene.add(stalkSight.group);
    const phoneFlash = makeShutterFlash({ color: '#9ee8ff', size: 1.15 });
    scene.add(phoneFlash.mesh);

    const dust = makeDust(scene, { color: '#ffd8ae', color2: '#b0c4d8', count: 130 });

    const camRig = rig(cam, [
      { p: [-3.2, 1.9, 4.9], t: [-3.1, 1.92, -1.3], fov: 36 },
      { p: [2.8, 1.92, 4.5], t: [2.9, 1.92, -1.4], fov: 34, ease: 2.5 },
      { p: [-0.2, 2.05, 7.2], t: [-0.2, 1.92, -1.3], fov: 38, ease: 2.2 },
      { p: [-0.2, 2.25, 8.6], t: [-0.2, 1.88, -1.3], fov: 39, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.11; },
    });

    const sh = shell(ctx, st, 'wardrobe', { scrimStrength: 0.54 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.4, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);
        const leftF = Math.max(1 - b1, b2 * 0.9);
        const rightF = Math.max(b1 * (1 - b2 * 0.1), b2 * 0.9);
        m0.focus(leftF); m1.focus(leftF); m2.focus(leftF); fitCheer.focus(leftF);
        fitMono1.focus(rightF); fitMono2.focus(rightF);

        // Beat 0: Bright warm cheer flashes & sweeping stage spotlight on left wing
        const stageAct = (1 - b1 * 0.85) * (1 - b3);
        stageSpot.mesh.position.x = -3.2 + Math.sin(s.t * 0.9) * 0.85;
        stageSpot.u.uA.value = (0.15 * leftF) * (1 - clamp(s.exit * 1.5));
        cheerFlashA.pulse(s.t, stageAct * 0.85, { period: 1.45, burst: 2 });
        cheerFlashB.pulse(s.t + 0.65, stageAct * 0.72, { period: 1.85, burst: 1 });
        cheerFlashA.mesh.lookAt(cam.position);
        cheerFlashB.mesh.lookAt(cam.position);

        // Central golden mirror frame glows subtly as we cross from colorful idol -> monochrome reality
        divGlass.material.opacity = 0.58 + 0.28 * Math.sin(s.t * 2.2) * (0.4 + b1 * 0.6);

        // Beat 1-2: K 大's shadow silently stalks behind the monochrome off-duty portraits (z=-2.95) & snaps stealth photo!
        const stalkK = b1;
        const kx = lerp(0.55, 3.15, stalkK);
        const kStepY = Math.abs(Math.sin(stalkK * Math.PI * 5)) * 0.032 * (stalkK < 0.98 ? 1 : 0);
        stalkShadow.position.set(kx, kStepY, -2.95);
        stalkShadow.rotation.y = lerp(0.45, -0.12, stalkK);
        stalkShadow.visible = stalkK > 0.02;

        coldSpot.mesh.position.x = kx;
        coldSpot.u.uA.value = clamp(stalkK * 0.14 * (1 - clamp(s.exit * 1.5)));

        const snapOp = clamp((stalkK - 0.55) / 0.45) * (1 - b3);
        stalkSight.set([kx - 0.05, 1.38, -2.75], [2.95, 1.98, -1.35], snapOp * 0.72, s.t);
        stalkSight.ring.lookAt(cam.position);
        phoneFlash.mesh.position.set(kx - 0.05, 1.38, -2.65);
        phoneFlash.mesh.lookAt(cam.position);
        phoneFlash.pulse(s.t, snapOp * 0.85, { period: 2.1, burst: 2 });

        W.set({
          key: lerpHex('#ffd8b0', '#b8cad8', b1 * (1 - b2 * 0.35)),
          lamp: lerpHex('#ff9648', '#8eb4cf', b1),
          lampP: [lerp(-3.0, 3.0, b1), 2.6, 1.0],
        });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
