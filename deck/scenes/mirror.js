// 06 鏡中吞噬 — 紅館獨立休息室・S17 深夜 (關吸頂燈僅留環形鏡燈、咖啡漬缺胸章娃娃＋網孔相紙、2 公尺黑風衣偶裝物理吞黑整面鏡框)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeMascot, makeSilhouette, signTex } from './lib/noir.js';

const S = byId('mirror');

export const mirror = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 32, near: 0.04, far: 200,
      look: { exposure: 0.92, bloom: 0.85, threshold: 0.85, knee: 0.6, contrast: 1.24, saturation: 1.0, vignette: 0.72, grain: 0.055, halation: 0.52 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#fff0d8', keyDir: [0, 0.35, -1], keyI: 1.2,
      sky: '#0c121a', ground: '#050406', hemiI: 0.14,
      fog: '#050408', density: 0.05,
      lamp: '#ffe8c2', lampI: 3.0, lampR: 3.4, lampP: [0, 1.65, -1.7],
    });
    scene.add(backdrop(W, { top: '#020203', mid: '#050508', bottom: '#08070b', horizon: 0.1 }));

    // Pitch-dark windowless 2-ping dressing room shell
    const wallM = paperMat(W, { color: '#100f14', color2: '#09080b', solid: true, mottle: 2.5 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), wallM);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), wallM);
    backWall.position.set(0, 2, -2.2);
    scene.add(backWall);

    // Vanity table + glowing ring mirror + faint cool-white MC strip underneath
    const deskM = paperMat(W, { color: '#1d191e', color2: '#131116', solid: true });
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.82, 0.72), deskM);
    vanity.position.set(0, 0.41, -1.82);
    scene.add(vanity);

    const mirrorGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 36),
      new THREE.MeshBasicMaterial({ color: '#16171d' })
    );
    mirrorGlass.position.set(0, 1.56, -2.14);
    scene.add(mirrorGlass);

    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.028, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#fff3d6' })
    );
    ringLight.position.set(0, 1.56, -2.12);
    scene.add(ringLight);

    const mcStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.03, 0.05),
      new THREE.MeshBasicMaterial({ color: '#8ad8f0' })
    );
    mcStrip.position.set(0, 0.84, -1.96);
    scene.add(mcStrip);

    // Desktop crime evidence: white towel, honeycomb 4x6 photo prints, coffee-stained doll (missing #23 pin)
    const towel = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.035, 0.34),
      paperMat(W, { color: '#dbd6cd', color2: '#c5bfb4', solid: true })
    );
    towel.position.set(-0.55, 0.84, -1.68);
    towel.rotation.y = 0.18;
    scene.add(towel);

    const photoTex = signTex((g, w, h) => {
      g.fillStyle = '#ded5c8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0c0b0e'; g.fillRect(18, 18, w - 36, h - 36);
      g.strokeStyle = 'rgba(205,190,175,0.45)'; g.lineWidth = 4;
      for (let x = 20; x < w - 20; x += 28) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, h - 20); g.stroke(); }
      for (let y = 20; y < h - 20; y += 28) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    }, 256, 180);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), new THREE.MeshBasicMaterial({ map: photoTex }));
    photo.rotation.x = -Math.PI / 2; photo.rotation.z = -0.25;
    photo.position.set(0.05, 0.825, -1.65);
    scene.add(photo);

    // Coffee-stained doll seated on the prints (no #23 badge on chest!)
    const dollGrp = new THREE.Group();
    dollGrp.position.set(0.05, 0.84, -1.72);
    const dollBodyM = paperMat(W, { color: '#b89472', color2: '#6b472d', solid: true, mottle: 5 });
    const dTorso = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), dollBodyM); dTorso.position.y = 0.12;
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), dollBodyM); dHead.position.y = 0.28;
    dollGrp.add(dTorso, dHead);
    scene.add(dollGrp);

    // Coco seated at vanity (A-cam 30 deg angle behind her shoulder)
    const coco = makeSilhouette(W, { color: '#1b161a', accent: '#c8452e', height: 1.52, kneeTape: false });
    coco.position.set(-0.32, 0.0, -1.15);
    coco.rotation.y = Math.PI - 0.15;
    scene.add(coco);

    // 2-meter black-windbreaker mascot standing silently at the dark doorway behind Coco
    const mascot = makeMascot(W, { scale: 1.0, glowRed: true });
    mascot.group.position.set(0.45, 0, 1.35);
    mascot.group.rotation.y = 0; // initially turned away (+Z), then slowly turns 180° toward camera/mirror
    scene.add(mascot.group);

    // Full-black blackout veil for final physical swallow & 12fps shutter cut
    const swallowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 4),
      new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0 })
    );
    swallowPlane.position.set(0, 1.45, -0.3);
    scene.add(swallowPlane);

    const camRig = rig(cam, [
      { p: [0.85, 1.38, -0.25], t: [-0.05, 1.1, -1.8], fov: 30 },
      { p: [0.92, 1.46, -0.15], t: [0.25, 1.55, 0.6], fov: 32, ease: 2.5 },
      { p: [0.0, 1.48, -0.85], t: [0.32, 1.65, 1.1], fov: 28, ease: 2.2 },
      { p: [0.65, 1.55, 0.85], t: [0.0, 1.3, -1.6], fov: 34, ease: 1.8 },
    ]);

    const sh = shell(ctx, st, 'mirror', { scrimStrength: 0.62 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        const b1 = s.k(1, 0, 2.2, E.io2);
        const b2 = s.k(2, 0, 2.4, E.in2);
        const b3 = s.k(3, 0, 0.8, E.out2);

        // Beat 1: Mascot turns half-circle silently and tilts head 15°
        mascot.group.rotation.y = b1 * Math.PI;
        mascot.head.rotation.z = b1 * 0.26;
        // Beat 2: Mascot advances until black windbreaker fills the frame; pulls off into phone slide cleanly at beat 3
        mascot.group.position.z = 1.35 - b2 * 1.45;
        mascot.redDot.visible = b1 > 0.3 && b3 < 0.5;
        swallowPlane.material.opacity = clamp(b2 * 0.92 * (1 - b3));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
