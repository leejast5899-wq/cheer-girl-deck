// 05 零特效實拍 — 製片拆場・兩日實拍 (Day 1 紅館 10 場 / Day 2 室內夜戲 7 場・五大實拍道具工作台・674 字對白)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { signTex } from './lib/noir.js';

const S = byId('practical');

export const practical = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 0.98, bloom: 0.72, threshold: 0.88, knee: 0.55, contrast: 1.18, saturation: 1.05, vignette: 0.54, grain: 0.04, halation: 0.42 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd1a3', keyDir: [0.35, 0.75, 0.45], keyI: 1.7,
      sky: '#22384c', ground: '#0d0b0e', hemiI: 0.26,
      fog: '#0c0d12', density: 0.032,
      lamp: '#ff9044', lampI: 2.6, lampR: 6, lampP: [-1.4, 2.6, 0.5],
    });
    scene.add(backdrop(W, { top: '#06070c', mid: '#101622', bottom: '#1a1216', horizon: 0.1 }));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      paperMat(W, { color: '#13141a', color2: '#1a1c24', solid: true })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Production workbench
    const benchM = paperMat(W, { color: '#242026', color2: '#1a171c', solid: true, mottle: 3 });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.2), benchM);
    bench.position.set(0, 0.92, 0);
    scene.add(bench);
    for (const lx of [-2.5, 2.5]) {
      for (const lz of [-0.9, 0.9]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 0.1), benchM);
        leg.position.set(lx, 0.46, lz);
        scene.add(leg);
      }
    }

    // Two-day shooting timeline light-rail above workbench
    const railTex = signTex((g, w, h) => {
      g.fillStyle = '#0f0e14';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d95432'; g.lineWidth = 8; g.strokeRect(20, 20, w / 2 - 40, h - 40);
      g.strokeStyle = '#48c6e8'; g.lineWidth = 8; g.strokeRect(w / 2 + 20, 20, w / 2 - 40, h - 40);
      g.fillStyle = '#ff9860'; g.font = '900 72px "NotoSansTC", sans-serif'; g.textAlign = 'center';
      g.fillText('DAY 1  紅館 10 場', w * 0.25, 130);
      g.fillStyle = '#f2eadc'; g.font = '500 44px "NotoSansTC", sans-serif';
      g.fillText('S1 / S7 / S10 舞台＋看台＋外圍', w * 0.25, 210);
      g.fillStyle = '#68d6f5'; g.font = '900 72px "NotoSansTC", sans-serif';
      g.fillText('DAY 2  室內夜戲 7 場', w * 0.75, 130);
      g.fillStyle = '#f2eadc'; g.font = '500 44px "NotoSansTC", sans-serif';
      g.fillText('文大會議室＋騎樓＋S17 密室', w * 0.75, 210);
    }, 1024, 280);
    const railSign = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.3), new THREE.MeshBasicMaterial({ map: railTex }));
    railSign.position.set(0, 2.35, -0.8);
    scene.add(railSign);

    // Practical Prop 1: Pre-cracked white lens hood on left
    const hoodGrp = new THREE.Group();
    hoodGrp.position.set(-1.85, 1.15, 0.25);
    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.19, 0.34, 16, 1, true),
      paperMat(W, { color: '#ece6da', color2: '#d8d0c2', solid: true })
    );
    hood.rotation.x = 0.35; hood.rotation.z = -0.25;
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.28, 0.04), new THREE.MeshBasicMaterial({ color: '#181416' }));
    crack.position.set(0.11, 0.04, 0.18); crack.rotation.z = 0.25;
    hoodGrp.add(hood, crack);
    scene.add(hoodGrp);

    // Practical Prop 2: Pre-recorded Lightroom laptop (50% brightness, zero green screen)
    const lapGrp = new THREE.Group();
    lapGrp.position.set(-0.4, 1.0, 0.1);
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.65), paperMat(W, { color: '#2b2d34', solid: true }));
    const scrTex = signTex((g, w, h) => {
      g.fillStyle = '#14151a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#24262e'; g.fillRect(0, 0, 140, h); g.fillRect(w - 170, 0, 170, h);
      g.fillStyle = '#382a22'; g.fillRect(160, 40, w - 350, h - 80);
      g.fillStyle = '#ff7248'; g.font = '700 40px "JetBrainsMono", monospace'; g.textAlign = 'center';
      g.fillText('RAW_TRUTH.mp4 (預錄直拍)', w / 2, h / 2);
    }, 1024, 640);
    const lapScr = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.025), paperMat(W, { color: '#1b1c22', solid: true }));
    lapScr.position.set(0, 0.3, -0.32); lapScr.rotation.x = -0.18;
    const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.54), new THREE.MeshBasicMaterial({ map: scrTex }));
    scrFace.position.set(0, 0.3, -0.305); scrFace.rotation.x = -0.18;
    lapGrp.add(lapBase, lapScr, scrFace);
    scene.add(lapGrp);

    // Practical Prop 3: Cracked-glass stunt phone
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.025, 0.52),
      paperMat(W, { color: '#1a1b20', solid: true })
    );
    phone.position.set(0.7, 1.01, 0.32);
    phone.rotation.y = 0.25;
    scene.add(phone);

    // Practical Prop 4: Real 4x6 honeycomb-mesh printed photo
    const photoTex = signTex((g, w, h) => {
      g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#121014'; g.fillRect(36, 36, w - 72, h - 72);
      g.strokeStyle = 'rgba(210,190,170,0.42)'; g.lineWidth = 5;
      for (let x = 40; x < w - 40; x += 48) {
        g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h - 40); g.stroke();
      }
      for (let y = 40; y < h - 40; y += 48) {
        g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40, y); g.stroke();
      }
      g.fillStyle = '#ff3b2f'; g.font = '700 44px "NotoSansTC", sans-serif'; g.textAlign = 'center';
      g.fillText('4x6 頭套網孔實拍相紙', w / 2, h - 84);
    }, 640, 440);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.46), new THREE.MeshBasicMaterial({ map: photoTex }));
    photo.rotation.x = -Math.PI / 2;
    photo.rotation.z = -0.18;
    photo.position.set(1.65, 1.005, 0.22);
    scene.add(photo);

    // Holographic spec slate: 674 字 / 0 VFX / NT$30,000 (beat 2)
    const specTex = signTex((g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(15,13,18,0.86)'; g.fillRect(10, 10, w - 20, h - 20);
      g.strokeStyle = '#e8c98a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#f5eee2'; g.font = '900 72px "JetBrainsMono", monospace'; g.textAlign = 'center';
      g.fillText('674 字對白  ·  0 VFX  ·  NT$30,000', w / 2, h / 2 + 12);
    }, 1024, 220);
    const specSlate = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.68), new THREE.MeshBasicMaterial({ map: specTex, transparent: true }));
    specSlate.position.set(0, 1.55, 1.25);
    scene.add(specSlate);

    const benchSh = blob(3.4, 0.65); benchSh.position.set(0, 0.01, 0); scene.add(benchSh);

    const camRig = rig(cam, [
      { p: [0.0, 2.35, 5.4], t: [0.0, 1.65, -0.2], fov: 35 },
      { p: [-1.4, 1.85, 3.3], t: [0.0, 1.18, 0.1], fov: 32, ease: 2.3 },
      { p: [1.5, 1.85, 3.6], t: [0.0, 1.35, 0.4], fov: 33, ease: 2.1 },
      { p: [0.0, 2.1, 5.2], t: [0.0, 1.45, 0.0], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.28) * 0.08; },
    });

    const sh = shell(ctx, st, 'practical', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        const b2 = s.k(2, 0, 1.4, E.io2);
        specSlate.material.opacity = b2;
        specSlate.position.y = 1.45 + b2 * 0.14;
        hoodGrp.rotation.y = Math.sin(s.t * 0.6) * 0.08;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
