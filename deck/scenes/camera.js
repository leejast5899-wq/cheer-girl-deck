// 03 攝影參考 — 《藍色恐懼》×《黑天鵝》 (P.5–P.6：前景遮擋偷拍追蹤 ➔ 延遲鏡像分裂 ➔ 實體窄畫幅壓迫合攏)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import {
  makeFrameCard, makeCinemaCam, makeSilhouette, makeMascot, makeDust, darkWallTex,
  makeSightline, makeShutterFlash, makeViewfinderReticle,
} from './lib/noir.js';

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
    camA.group.position.set(-2.9, 0, 1.35);
    camA.group.rotation.y = 0.25;
    scene.add(camA.group);

    // Beat 0: Voyeuristic foreground occlusion pillar + stalking K 大 snapping Coco across left wing
    const occM = paperMat(W, { color: '#101116', color2: '#09090d', solid: true, mottle: 2.2, rim: 0.35 });
    const fgPillar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 3.8, 0.58), occM);
    fgPillar.position.set(-4.35, 1.9, 1.25);
    scene.add(fgPillar);

    const kdaStalk = makeSilhouette(W, { role: 'kda_cam', height: 1.66, telephoto: true, shadow: true });
    kdaStalk.position.set(-4.15, 0, 0.72);
    kdaStalk.rotation.y = 0.52;
    scene.add(kdaStalk);

    const cocoLeft = makeSilhouette(W, { role: 'coco', height: 1.56, kneeTape: true, shadow: true });
    cocoLeft.position.set(-1.65, 0, -0.35);
    cocoLeft.rotation.y = -0.18;
    scene.add(cocoLeft);

    const camSight = makeSightline({ color: '#ff3c2e', radius: 0.008 });
    scene.add(camSight.group);
    const camFlash = makeShutterFlash({ color: '#e6f4ff', size: 1.3 });
    scene.add(camFlash.mesh);
    const trackBox = makeViewfinderReticle({ w: 1.12, h: 0.76, color: '#e8c98a', label: 'TRACK · 偷拍鎖定' });
    scene.add(trackBox.mesh);

    // Floating 1.50:1 gold viewfinder frame + physical obsidian side matte walls that close in on Beat 2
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

    // Claustrophobic 1.50:1 physical matte walls closing in from both sides on Beat 2
    const matteMat = new THREE.MeshBasicMaterial({ color: '#050508', transparent: true, opacity: 0, depthWrite: false });
    const matteL = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.2), matteMat);
    const matteR = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.2), matteMat);
    matteL.position.set(-4.6, 1.9, 2.2);
    matteR.position.set(4.6, 1.9, 2.2);
    scene.add(matteL, matteR);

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

    // Translucent mirror glass divider between Coco and delayed-reflection Mascot on Right Wing (Beat 1)
    const mirrorDivider = new THREE.Group();
    mirrorDivider.position.set(2.95, 1.25, 0.22);
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 2.45),
      new THREE.MeshBasicMaterial({ color: '#a8e2ff', transparent: true, opacity: 0.38, side: THREE.DoubleSide })
    );
    const mirrorRim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.52, 0.05), vfMat);
    mirrorRim.position.z = -0.02;
    mirrorDivider.add(glassPane, mirrorRim);
    scene.add(mirrorDivider);

    // Coco & Mascot standing across the mirror line — Mascot mimics Coco with an uncanny 0.55s delay!
    const coco = makeSilhouette(W, { role: 'coco', height: 1.58, kneeTape: true, shadow: true });
    coco.position.set(2.25, 0, 0.3);
    coco.rotation.y = 0.45;
    scene.add(coco);

    const mascot = makeMascot(W, { scale: 0.96, glowRed: true, shadow: true });
    mascot.group.position.set(3.65, 0, 0.1);
    mascot.group.rotation.y = -0.45;
    scene.add(mascot.group);

    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#58c0e6', count: 130 });

    const camRig = rig(cam, [
      { p: [-2.7, 1.85, 4.5], t: [-2.7, 1.75, -1.2], fov: 35 },
      { p: [2.95, 1.82, 4.4], t: [2.95, 1.72, -1.0], fov: 33, ease: 2.5 },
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
        const b3 = s.k(3, 0, 0.8, E.out2);
        const leftFocus = Math.max(1 - b1, b2 * 0.85);
        const rightFocus = Math.max(b1 * (1 - b2 * 0.15), b2 * 0.85);
        p05a.focus(leftFocus); p05b.focus(leftFocus);
        p06a.focus(rightFocus); p06b.focus(rightFocus);

        // Beat 0: Coco walks laterally across left stage; K 大 leans out from behind fgPillar & cinema cam pans to track her
        const walkX = -1.85 + Math.sin(s.t * 0.85) * 0.65;
        cocoLeft.position.set(walkX, Math.abs(Math.sin(s.t * 1.7)) * 0.03, -0.35);
        cocoLeft.rotation.y = -0.18 + Math.cos(s.t * 0.85) * 0.22;

        const peek = (1 - b1 * 0.85) * (1 - b3);
        const kdaX = -4.18 + Math.sin(s.t * 0.7) * 0.18 + peek * 0.22;
        kdaStalk.position.set(kdaX, 0, 0.72);
        camA.head.rotation.y = (walkX - (-2.9)) * 0.22;
        camSight.set([kdaX + 0.28, 1.24, 0.62], [walkX, 1.24, -0.35], peek * 0.88, s.t);
        camSight.ring.lookAt(cam.position);
        camFlash.mesh.position.set(kdaX + 0.30, 1.24, 0.58);
        camFlash.mesh.lookAt(cam.position);
        const fl = camFlash.pulse(s.t, peek, { period: 1.75, burst: 2 });
        trackBox.mesh.position.set(walkX, 1.24, -0.12);
        trackBox.mesh.lookAt(cam.position);
        trackBox.mat.opacity = peek * (0.72 + fl * 0.25);
        trackBox.mesh.visible = trackBox.mat.opacity > 0.02;

        // Beat 1: Black Swan / Perfect Blue uncanny delayed mirror split — mascot copies Coco 0.55s late & leans closer!
        const cocoMotion = Math.sin(s.t * 1.35);
        const delayedMotion = Math.sin((s.t - 0.55) * 1.35);
        coco.rotation.y = 0.45 + cocoMotion * 0.24;
        coco.position.y = Math.abs(cocoMotion) * 0.025;
        mascot.group.rotation.y = -0.45 - delayedMotion * 0.24;
        mascot.group.position.x = 3.65 - b1 * 0.22;
        mascot.head.rotation.z = -b1 * 0.26 - delayedMotion * 0.08;
        mascot.redDot.visible = b1 > 0.2 && Math.sin(s.t * 5.0) > -0.35;

        // Beat 2: Physical obsidian side matte walls close inward to squeeze space into claustrophobic 1.50:1 corridor
        const squeeze = b2 * (1 - b3);
        matteMat.opacity = clamp(squeeze * 0.82);
        matteL.position.x = -4.6 + squeeze * 1.55;
        matteR.position.x = 4.6 - squeeze * 1.55;

        vf.position.x = -2.2 + b1 * 4.8 - b2 * 2.6;
        vf.position.z = 0.45 + squeeze * 0.75;
        vf.rotation.y = Math.sin(s.t * 0.5) * 0.08 * (1 - squeeze * 0.7);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
