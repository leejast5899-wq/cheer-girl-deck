// 06 鏡中吞噬 — 紅館獨立休息室・S17 深夜 (Route A 暗黑紙藝密室：16 燈泡環形化妝鏡與核准 AI 鏡像倒影、白毛巾／網孔相紙／咖啡漬娃娃、黑風衣偶裝 180° 轉身物理吞黑＋12 連拍)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeMascot, makeSilhouette, makeDoll, makeDust, darkWallTex } from './lib/noir.js';

const S = byId('mirror');

export const mirror = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 32, near: 0.04, far: 200,
      look: { exposure: 0.96, bloom: 0.84, threshold: 0.85, knee: 0.58, contrast: 1.22, saturation: 1.02, vignette: 0.70, grain: 0.052, halation: 0.52 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#fff0d8', keyDir: [0, 0.35, -1], keyI: 1.35,
      sky: '#0c121a', ground: '#050406', hemiI: 0.16,
      fog: '#050408', density: 0.048,
      lamp: '#ffe8c2', lampI: 3.1, lampR: 3.6, lampP: [0, 1.65, -1.7],
    });
    scene.add(backdrop(W, { top: '#020203', mid: '#050508', bottom: '#08070b', horizon: 0.1 }));

    // Pitch-dark windowless 2-ping dressing room shell with matte paper texture
    const wallTex = darkWallTex();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: wallTex }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), new THREE.MeshBasicMaterial({ map: wallTex }));
    backWall.position.set(0, 2.0, -2.2);
    scene.add(backWall);

    // Vanity desk + 16-bulb glowing ring vanity mirror showing approved AI paper-craft mirror reflection
    const deskM = paperMat(W, { color: '#1b171c', color2: '#110f14', solid: true, gold: 0.2 });
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.82, 0.72), deskM);
    vanity.position.set(0, 0.41, -1.82);
    scene.add(vanity);

    const mirrorGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.57, 40),
      new THREE.MeshBasicMaterial({ map: ctx.tex('mirror_reflection') })
    );
    mirrorGlass.position.set(0, 1.56, -2.14);
    scene.add(mirrorGlass);

    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.026, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#fff3d6' })
    );
    ringLight.position.set(0, 1.56, -2.12);
    scene.add(ringLight);

    const bulbGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffebd0' });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const b = new THREE.Mesh(bulbGeo, bulbMat);
      b.position.set(Math.cos(ang) * 0.58, 1.56 + Math.sin(ang) * 0.58, -2.09);
      scene.add(b);
    }

    const mcStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.028, 0.05),
      new THREE.MeshBasicMaterial({ color: '#8ad8f0' })
    );
    mcStrip.position.set(0, 0.84, -1.96);
    scene.add(mcStrip);

    // Desktop crime evidence: white towel, fanned real 4x6 honeycomb stealth prints, Route A coffee-stained doll
    const towel = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.035, 0.34),
      paperMat(W, { color: '#dbd6cd', color2: '#c5bfb4', solid: true })
    );
    towel.position.set(-0.58, 0.84, -1.68);
    towel.rotation.y = 0.18;
    scene.add(towel);

    const photoMat = new THREE.MeshBasicMaterial({ map: ctx.tex('still_honeycomb') });
    for (const [px, py, pz, rz] of [
      [0.05, 0.825, -1.65, -0.25],
      [0.24, 0.828, -1.62, 0.14],
      [-0.14, 0.827, -1.58, -0.52],
    ]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), photoMat);
      p.rotation.x = -Math.PI / 2; p.rotation.z = rz;
      p.position.set(px, py, pz);
      scene.add(p);
    }

    const doll = makeDoll(W, { scale: 1.05 });
    doll.position.set(0.06, 0.84, -1.72);
    doll.rotation.y = -0.18;
    scene.add(doll);

    // Coco standing/seated in front of vanity (A-cam 30° angle behind her shoulder)
    const coco = makeSilhouette(W, { role: 'coco', height: 1.54, kneeTape: true, shadow: true });
    coco.position.set(-0.34, 0.0, -1.16);
    coco.rotation.y = Math.PI - 0.16;
    scene.add(coco);

    // 2m black-windbreaker mascot standing silently at the doorway behind Coco
    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(0.45, 0, 1.35);
    mascot.group.rotation.y = 0; // faces away at first, turns 180° in beat 1
    scene.add(mascot.group);

    // Climax 12-fps shutter flash & physical swallow blackout (clears cleanly on beat 3 phone recap slide)
    const swallowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0 });
    const swallowPlane = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), swallowMat);
    swallowPlane.position.set(0, 1.45, -0.25);
    scene.add(swallowPlane);

    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 });
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), flashMat);
    flashPlane.position.set(0, 1.45, -0.20);
    scene.add(flashPlane);

    const dust = makeDust(scene, { color: '#ffecd0', color2: '#8ad8f0', count: 95, box: [8, 4.5, 6] });

    const camRig = rig(cam, [
      { p: [0.85, 1.38, -0.22], t: [-0.04, 1.12, -1.8], fov: 30 },
      { p: [0.92, 1.46, -0.15], t: [0.25, 1.55, 0.6], fov: 32, ease: 2.5 },
      { p: [0.0, 1.48, -0.85], t: [0.32, 1.65, 1.1], fov: 28, ease: 2.2 },
      { p: [0.65, 1.55, 0.85], t: [0.0, 1.3, -1.6], fov: 34, ease: 1.8 },
    ]);

    const sh = shell(ctx, st, 'mirror', { scrimStrength: 0.6 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.2, E.io2);
        const b2 = s.k(2, 0, 2.4, E.in2);
        const b3 = s.k(3, 0, 0.8, E.out2);

        mascot.group.rotation.y = b1 * Math.PI;
        mascot.head.rotation.z = b1 * 0.26;
        mascot.group.position.z = 1.35 - b2 * 1.45;
        mascot.redDot.visible = b1 > 0.3 && b3 < 0.5;

        swallowMat.opacity = clamp(b2 * 0.92 * (1 - b3));
        const shutter = (b2 > 0.65 && b3 < 0.25 && Math.sin(s.t * 24 * Math.PI) > 0.88) ? 0.35 : 0;
        flashMat.opacity = shutter * (1 - b3);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
