// 04 燈光參考 — 舞台強光與冷白壓迫反差 × 暗房螢幕幽藍與壓黑終局 (P.7–P.8)
import * as THREE from 'three';
import { stage, E, clamp, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, backdrop } from './lib/paper.js';
import { makeFrameCard, makeSoftSpot, makeMascot, makeDust, darkWallTex } from './lib/noir.js';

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

    // Overhead fluorescent bar + warm stage spotlight on left
    const coldTube = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: '#e6f6ff' }));
    coldTube.position.set(-2.6, 3.65, -1.5);
    scene.add(coldTube);
    const stageSpot = makeSoftSpot(W, { color: '#ffd9a8', opacity: 0.14, r: 2.2, h: 5.5, pos: [-1.4, 2.75, -0.4] });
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

    // Glowing cyan monitor strips + looming mascot silhouette in right shadow
    for (const tx of [1.1, 4.7]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.2, 10), new THREE.MeshBasicMaterial({ color: '#4cc6e8' }));
      tube.position.set(tx, 1.55, -0.8);
      scene.add(tube);
    }

    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(3.2, 0, 0.35);
    mascot.group.rotation.y = -0.25;
    scene.add(mascot.group);

    const dust = makeDust(scene, { color: '#68d6f5', color2: '#ff8a62', count: 140 });

    const camRig = rig(cam, [
      { p: [-2.6, 1.85, 4.3], t: [-2.6, 1.9, -1.7], fov: 34 },
      { p: [2.85, 1.82, 4.2], t: [2.9, 1.85, -1.4], fov: 33, ease: 2.5 },
      { p: [0.0, 1.95, 6.2], t: [0.0, 1.75, -1.4], fov: 36, ease: 2.2 },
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
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        const leftFocus = Math.max(1 - b1, b2 * 0.85);
        const rightFocus = Math.max(b1 * (1 - b2 * 0.1), b2 * 0.9);
        p07a.focus(leftFocus, { dimMin: 0.48 }); p07b.focus(leftFocus, { dimMin: 0.48 });
        p08a.focus(rightFocus, { dimMin: 0.48 }); p08b.focus(rightFocus, { dimMin: 0.48 });
        W.set({ keyI: lerp(1.75, 0.95, b1), lampI: lerp(3.2, 2.2, b2) });
        stageSpot.u.uA.value = 0.14 * (1 - b1 * 0.55) * (1 - clamp(s.exit * 1.5));
        mascot.head.rotation.z = b1 * 0.2;
        mascot.redDot.visible = Math.sin(s.t * 4) > -0.4;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
