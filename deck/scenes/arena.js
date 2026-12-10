// 01 舞台與暗角 — 臺北體育館・紅館 日 (DSC09155 負空間構圖：空曠橘紅 D 區看台正中央持 400mm 重砲的 K 大與場上舞者／巨型偶裝)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { makeSilhouette, makeMascot, signTex } from './lib/noir.js';

const S = byId('arena');

export const arena = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 36, near: 0.05, far: 400,
      look: { exposure: 1.0, bloom: 0.65, threshold: 0.92, knee: 0.55, contrast: 1.18, saturation: 1.04, vignette: 0.55, grain: 0.04, halation: 0.4, warm: 0.06 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd6a8', keyDir: [0.3, 0.75, 0.45], keyI: 2.2,
      sky: '#2a2234', ground: '#160d0b', hemiI: 0.25,
      fog: '#140c0d', density: 0.022,
      lamp: '#ff6e42', lampI: 2.8, lampR: 7.5, lampP: [0, 5.2, 2.0],
    });
    scene.add(backdrop(W, { top: '#09070c', mid: '#1c1014', bottom: '#2b1414', horizon: 0.14 }));

    // Polished Taipei Gymnasium maple court floor + painted boundary markings
    const courtTex = signTex((g, w, h) => {
      g.fillStyle = '#382418';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(255,205,150,0.04)' : 'rgba(0,0,0,0.06)';
        g.fillRect(0, (i / 64) * h, w, h / 64);
      }
      g.strokeStyle = 'rgba(235, 110, 72, 0.55)';
      g.lineWidth = 10;
      g.strokeRect(80, 80, w - 160, h - 160);
      g.beginPath();
      g.arc(w / 2, h / 2, 190, 0, Math.PI * 2);
      g.stroke();
    }, 1024, 1024);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 18),
      new THREE.MeshBasicMaterial({ map: courtTex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 2);
    scene.add(floor);

    // Tiered orange-red Section D bleachers rising behind the stage (DSC09155)
    const seatA = paperMat(W, { color: '#c44628', color2: '#a6341c', solid: true, mottle: 3.5, rim: 0.25 });
    const seatB = paperMat(W, { color: '#8f2916', color2: '#731f10', solid: true, mottle: 2.5 });
    const railM = paperMat(W, { color: '#241b1c', solid: true });
    for (let r = 0; r < 11; r++) {
      const y = 0.55 + r * 0.58;
      const z = -2.2 - r * 1.1;
      const step = new THREE.Mesh(new THREE.BoxGeometry(28, 0.56, 1.12), r % 2 === 0 ? seatA : seatB);
      step.position.set(0, y - 0.28, z);
      scene.add(step);
      // Individual empty seat backs creating stark geometric rhythm
      for (let x = -11.5; x <= 11.5; x += 0.92) {
        if (r === 5 && Math.abs(x) < 0.7) continue; // leave central seat clear for K 大
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.08), seatA);
        back.position.set(x, y + 0.21, z - 0.35);
        scene.add(back);
      }
    }
    // Dark arena railing separating court and Section D
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(28, 0.95, 0.14), railM);
    barrier.position.set(0, 0.48, -1.55);
    scene.add(barrier);

    // Real Taipei Gymnasium Section D scouting lightbox rising behind upper bleachers (DSC09155)
    const arenaPhotoMat = new THREE.MeshBasicMaterial({ map: ctx.tex('scout_arena'), transparent: true, opacity: 0.72 });
    const arenaBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(32, 18), arenaPhotoMat);
    arenaBackdrop.position.set(0, 6.8, -16.8);
    scene.add(arenaBackdrop);

    // Overhead gymnasium fluorescent light strips casting stark cold-white bands
    const stripMat = new THREE.MeshBasicMaterial({ color: '#e8eff8' });
    for (const sx of [-7.5, -2.5, 2.5, 7.5]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.24), stripMat);
      strip.position.set(sx, 8.6, -2.5);
      scene.add(strip);
    }

    // K 大 seated dead-center in empty orange-red Section D with 400mm white telephoto cannon
    const kDa = makeSilhouette(W, { color: '#141218', accent: '#c83e2b', height: 1.72, telephoto: true });
    kDa.position.set(0, 3.05, -7.6);
    scene.add(kDa);

    // Coco on the sunlit foreground stage (cheerleader silhouette + beige knee tape)
    const coco = makeSilhouette(W, { color: '#1f181c', accent: '#e05734', height: 1.62, kneeTape: true });
    coco.position.set(-1.3, 0, 2.2);
    coco.rotation.y = 0.25;
    scene.add(coco);
    const cocoSh = blob(0.55, 0.55); cocoSh.position.set(-1.3, 0.01, 2.2); scene.add(cocoSh);

    // 2m rigid-smiling mascot looming on the far sideline (enters consciousness on beat 2)
    const mascot = makeMascot(W, { scale: 1.0, glowRed: true });
    mascot.group.position.set(3.2, 0, 1.4);
    mascot.group.rotation.y = -0.65;
    scene.add(mascot.group);
    const masSh = blob(0.75, 0.65); masSh.position.set(3.2, 0.01, 1.4); scene.add(masSh);

    // Warm stage key cone + crimson tally glow
    const spotGeo = new THREE.ConeGeometry(3.6, 8.5, 24, 1, true);
    const spotMat = new THREE.MeshBasicMaterial({
      color: '#ff965a', transparent: true, opacity: 0.075, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const spot = new THREE.Mesh(spotGeo, spotMat);
    spot.position.set(-1.3, 4.25, 2.2);
    scene.add(spot);

    const camRig = rig(cam, [
      { p: [0.0, 2.3, 9.6], t: [0.0, 2.2, -3.5], fov: 36 },
      { p: [0.25, 3.4, 2.2], t: [0.0, 4.0, -7.6], fov: 28, ease: 2.6 },
      { p: [4.4, 1.85, 5.4], t: [1.1, 1.5, 1.5], fov: 32, ease: 2.2 },
      { p: [0.0, 2.8, 8.5], t: [0.0, 2.4, -2.5], fov: 38, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.14; P.y += Math.cos(s.t * 0.18) * 0.05; },
    });

    const sh = shell(ctx, st, 'arena', { scrimStrength: 0.62 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        // Subtle dancer sway on Coco, dead-still sniper posture on K 大, slight looming head tilt on mascot
        const b2 = s.k(2, 0, 2.0, E.io2);
        coco.rotation.y = 0.25 + Math.sin(s.t * 1.4) * 0.06 * (1 - b2 * 0.6);
        mascot.group.position.x = 3.2 - b2 * 1.1;
        mascot.head.rotation.z = -b2 * 0.14;
        mascot.redDot.visible = Math.sin(s.t * 3.5) > -0.3 || b2 > 0.2;
        spotMat.opacity = 0.075 * (1 - clamp(s.exit * 1.5));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
