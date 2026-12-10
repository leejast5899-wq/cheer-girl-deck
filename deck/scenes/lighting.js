// 04 燈光參考 — 舞台追光與日光燈閃爍反差 × 暗房螢幕幽藍掃描與逐盞熄燈壓黑終局 (P.7–P.8)
import * as THREE from 'three';
import { stage, E, clamp, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, backdrop } from './lib/paper.js';
import {
  makeFrameCard, makeSoftSpot, makeSilhouette, makeMascot, makeDust, darkWallTex,
  makeFluorescentBar, lerpHex,
} from './lib/noir.js';

const S = byId('lighting');

export const lighting = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 1.0, bloom: 0.82, threshold: 0.84, knee: 0.58, contrast: 1.2, saturation: 1.06, vignette: 0.62, grain: 0.046, halation: 0.5 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#d8ecf8', keyDir: [0.3, 0.7, 0.5], keyI: 1.7,
      sky: '#142438', ground: '#060509', hemiI: 0.22,
      fog: '#060810', density: 0.034,
      lamp: '#58c0e6', lampI: 3.2, lampR: 7.5, lampP: [2.6, 2.4, 0.8],
    });
    scene.add(backdrop(W, { top: '#020306', mid: '#070b14', bottom: '#110c14', horizon: 0.1 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshBasicMaterial({ map: darkWallTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Left Wing (Slide 07): 舞台強光與冷白日光燈反差
    const p07a = makeFrameCard(ctx, W, 'kn_s07_0', {
      h: 1.55, title: '《藍色恐懼》冷光窗格', sub: '日常與窺視的色溫切割', accent: '#6ee2ff',
      tint: '#dcebf5', vignette: 0.36,
    });
    p07a.group.position.set(-4.0, 2.05, -1.6);
    p07a.group.rotation.y = 0.2;
    scene.add(p07a.group);

    const p07b = makeFrameCard(ctx, W, 'kn_s07_1', {
      h: 1.55, title: '《黑天鵝》冷白壓迫', sub: '舞台強光與鏡前孤立', accent: '#f2eadc',
      tint: '#e2ecf4', vignette: 0.36,
    });
    p07b.group.position.set(-1.3, 2.05, -2.0);
    p07b.group.rotation.y = 0.08;
    scene.add(p07b.group);

    // 3 staggered overhead clinical fluorescent tubes that buzz/flicker on (Beat 0) and die out one by one (Beat 2)
    const fluoBars = [-4.1, -2.2, -0.3].map((fx, i) => {
      const fb = makeFluorescentBar(1.6, { color: '#e6f6ff' });
      fb.group.position.set(fx, 3.62, -1.35 + (i % 2) * 0.45);
      scene.add(fb.group);
      return fb;
    });

    // Coco standing in harsh stage spotlight vs cold fluorescent clash on Left Wing
    const cocoLight = makeSilhouette(W, { role: 'coco', height: 1.56, kneeTape: true, shadow: true });
    cocoLight.position.set(-2.45, 0, -0.35);
    cocoLight.rotation.y = 0.22;
    scene.add(cocoLight);

    const stageSpot = makeSoftSpot(W, { color: '#ffd9a8', opacity: 0.16, r: 2.0, h: 5.6, pos: [-2.45, 2.8, -0.35] });
    scene.add(stageSpot.mesh);

    // Right Wing (Slide 08): 螢幕幽藍 × 壓黑終局
    const p08a = makeFrameCard(ctx, W, 'kn_s08_0', {
      h: 1.55, title: '《黑天鵝》逆光剪影', sub: '高光輪廓與壓黑背景', accent: '#e8b97c',
      tint: '#dce6f0', vignette: 0.42,
    });
    p08a.group.position.set(1.5, 2.05, -2.0);
    p08a.group.rotation.y = -0.08;
    scene.add(p08a.group);

    const p08b = makeFrameCard(ctx, W, 'kn_s08_1', {
      h: 1.55, title: '暗房螢幕幽藍 × 壓黑終局', sub: '極低暗部讓黑影吞沒空間', accent: '#d94532',
      tint: '#d6e6f2', vignette: 0.44,
    });
    p08b.group.position.set(4.2, 2.05, -1.5);
    p08b.group.rotation.y = -0.22;
    scene.add(p08b.group);

    // Glowing cyan monitor strips + pulsing CRT scan-wave light sheet + looming mascot advancing in dark shadow
    const cyanTubes = [1.1, 4.7].map((tx) => {
      const mat = new THREE.MeshBasicMaterial({ color: '#4cc6e8', transparent: true, opacity: 0.9 });
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.2, 10), mat);
      tube.position.set(tx, 1.55, -0.8);
      scene.add(tube);
      return mat;
    });

    const scanMat = new THREE.MeshBasicMaterial({
      color: '#46c6ee', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const scanWave = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.16), scanMat);
    scanWave.position.set(2.9, 1.2, 0.45);
    scene.add(scanWave);

    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(3.2, 0, -0.05);
    mascot.group.rotation.y = -0.25;
    scene.add(mascot.group);

    // Final darkness veil enveloping the scene on Beat 2 (clears cleanly on Beat 3 phone recap)
    const blackoutMat = new THREE.MeshBasicMaterial({ color: '#030306', transparent: true, opacity: 0, depthWrite: false });
    const blackoutVeil = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), blackoutMat);
    blackoutVeil.position.set(0, 2.0, 2.6);
    scene.add(blackoutVeil);

    const dust = makeDust(scene, { color: '#68d6f5', color2: '#ff8a62', count: 140 });

    const camRig = rig(cam, [
      { p: [-2.6, 1.85, 4.3], t: [-2.6, 1.82, -1.3], fov: 34 },
      { p: [2.85, 1.82, 4.2], t: [2.9, 1.8, -1.1], fov: 33, ease: 2.5 },
      { p: [0.35, 1.92, 6.0], t: [0.5, 1.65, -0.8], fov: 36, ease: 2.2 },
      { p: [0.0, 2.2, 7.8], t: [0.0, 1.75, -1.4], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.1; },
    });

    const sh = shell(ctx, st, 'lighting', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b0 = s.k(0, 0.15, 1.9, E.out2);
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 2.2, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);

        const leftFocus = Math.max(1 - b1, b2 * 0.45);
        const rightFocus = Math.max(b1 * (1 - b2 * 0.25), b2 * 0.55);
        p07a.focus(leftFocus, { dimMin: 0.44 }); p07b.focus(leftFocus, { dimMin: 0.44 });
        p08a.focus(rightFocus, { dimMin: 0.44 }); p08b.focus(rightFocus, { dimMin: 0.44 });

        // Beat 0: Fluorescent bars flicker on sequentially; Beat 2: die out sequentially one by one!
        let fluoSum = 0;
        fluoBars.forEach((fb, i) => {
          const onK = clamp((b0 - i * 0.22) * 2.2);
          const offK = clamp((b2 - i * 0.26) * 2.4) * (1 - b3);
          fluoSum += fb.setPower(s.t, onK * (1 - offK), i + 1);
        });
        const fluoAvg = fluoSum / fluoBars.length;

        // Sweeping theatrical stage spotlight on Left Wing
        const sweep = Math.sin(s.t * 1.15) * 0.55;
        stageSpot.mesh.position.x = -2.45 + sweep;
        stageSpot.mesh.rotation.z = -sweep * 0.14;
        stageSpot.u.uA.value = (0.16 * (1 - b1 * 0.55) * (1 - b2 * 0.85) + b3 * 0.08) * (1 - clamp(s.exit * 1.5));

        // Beat 1: Pulsing cyan CRT scan wave sweeps vertically across right wing & mascot
        const scanActive = b1 * (1 - b2 * 0.65) * (1 - b3);
        scanWave.position.y = 0.25 + ((s.t * 0.85) % 1) * 2.55;
        scanMat.opacity = scanActive * (0.28 + 0.14 * Math.sin(s.t * 9.0));
        cyanTubes.forEach((m, i) => {
          m.opacity = (0.4 + 0.6 * b1) * (1 - b2 * 0.72 * (1 - b3)) * (0.85 + 0.15 * Math.sin(s.t * 7 + i * 2));
        });

        // Smooth lighting plunge into darkroom abyss on Beat 2
        W.set({
          key: lerpHex('#d8ecf8', '#5298c4', b1),
          keyI: lerp(1.45 + fluoAvg * 0.45, 0.35, b2 * (1 - b3)),
          lamp: lerpHex('#58c0e6', '#d9382a', b2 * (1 - b3)),
          lampI: lerp(3.1, 1.35, b2 * (1 - b3)),
        });

        // Mascot stalks forward out of cyan shadows toward camera on Beat 1-2, leaving only crimson mouth dot in blackout
        mascot.group.position.z = -0.05 + b1 * 0.55 + b2 * 0.75 * (1 - b3);
        mascot.group.position.y = Math.abs(Math.sin((b1 + b2) * Math.PI * 3)) * 0.03 * (b2 < 0.96 ? 1 : 0);
        mascot.head.rotation.z = b1 * 0.16 + b2 * 0.14;
        mascot.redDot.visible = Math.sin(s.t * 4.5) > -0.45 || b2 > 0.3;
        blackoutMat.opacity = clamp(b2 * 0.62 * (1 - b3));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
