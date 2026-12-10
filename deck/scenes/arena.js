// 01 舞台與暗角 — Route B 純實拍電影劇照與暗房情緒板運鏡（臺北體育館・紅館 DSC09142 / DSC09155 / DSC09150）
import * as THREE from 'three';
import { E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, photoPlate, filmStrip, viewfinderFrame, PAL } from './lib/gallery.js';

const S = byId('arena');

export const arena = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 34,
      top: '#050408', mid: '#120a0e', bottom: '#1d0e10',
      fog: '#090609', fogDensity: 0.032,
      lamp: '#e05832', lampI: 2.8, lampP: [0, 4.4, 2.2],
      dustColor: '#ffd4a6', dustColor2: '#e85b3a', dustCount: 150,
    });

    // Triptych of real Taipei Gymnasium 1.50:1 graded scouting stills arranged in a cinematic parallax arc
    const pStage = photoPlate(ctx, W, 'still_arena_wide', {
      w: 3.6, code: 'S1-1 · 紅館舞台', caption: '木地板球場・八顆牙職業微笑',
      accent: PAL.amber,
    });
    pStage.group.position.set(-4.35, 2.05, -1.6);
    pStage.group.rotation.y = 0.28;
    scene.add(pStage.group);

    // Centerpiece HERO plate: DSC09155 iconic orange-red Section D bleachers with 1.50:1 viewfinder reticle
    const pHero = photoPlate(ctx, W, 'still_arena_bleacher', {
      w: 4.5, code: 'S1-2 · DSC09155', caption: '橘紅 D 區負空間中心・400mm 重砲凝視',
      accent: PAL.crimson, reticle: true,
    });
    pHero.group.position.set(0, 2.15, -2.6);
    scene.add(pHero.group);

    // Floating depth viewfinder frame hovering in front of the hero plate for 3D parallax
    const vf = viewfinderFrame(4.78, 3.18, PAL.amber);
    vf.position.set(0, 2.22, -1.95);
    scene.add(vf);

    const pMask = photoPlate(ctx, W, 'still_arena_deep', {
      w: 3.6, code: 'S1-5 · 偶裝鏡像', caption: '百萬代言爭奪・兩公尺僵硬笑臉寄生',
      accent: PAL.crimson,
    });
    pMask.group.position.set(4.35, 2.05, -1.6);
    pMask.group.rotation.y = -0.28;
    scene.add(pMask.group);

    // Deep background 35mm contact-sheet filmstrips for darkroom architectural depth
    const stripL = filmStrip(ctx, W, ['still_entrance', 'still_arena_wide', 'still_backstage'], { w: 1.05 });
    stripL.position.set(-7.6, 2.4, -5.8);
    stripL.rotation.y = 0.42;
    scene.add(stripL);

    const stripR = filmStrip(ctx, W, ['still_arena_deep', 'still_corridor', 'still_darkroom_a'], { w: 1.05 });
    stripR.position.set(7.6, 2.4, -5.8);
    stripR.rotation.y = -0.42;
    scene.add(stripR);

    // Subtle cinema floor light bar beneath the centerpiece
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.015, 0.02),
      new THREE.MeshBasicMaterial({ color: PAL.crimson, transparent: true, opacity: 0.7 })
    );
    bar.position.set(0, 0.02, -2.55);
    scene.add(bar);

    const camRig = rig(cam, [
      // b0: glide in toward S1-1 sunlit stage lightbox (left) with hero bleachers visible in depth
      { p: [-4.6, 2.1, 4.4], t: [-2.6, 2.0, -1.7], fov: 35 },
      // b1 HERO: slow cinematic push straight into DSC09155 through the floating 1.50:1 viewfinder frame
      { p: [0.0, 2.18, 3.1], t: [0.0, 2.15, -2.6], fov: 31, ease: 2.8 },
      // b2: lateral track right toward S1-5 crimson bleacher / mascot tension plate
      { p: [4.2, 2.08, 4.1], t: [2.7, 2.05, -1.7], fov: 34, ease: 2.3 },
      // b3: wide gallery pullback as the phone recap slide rises
      { p: [0.0, 2.35, 7.6], t: [0.0, 2.0, -2.2], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) {
        P.x += Math.sin(s.t * 0.24) * 0.14;
        P.y += Math.cos(s.t * 0.19) * 0.04;
      },
    });

    const sh = shell(ctx, st, 'arena', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.4, E.io2);
        const b2 = s.k(2, 0, 2.0, E.io2);
        // Subtle 3D breathing & depth push on viewfinder frame during hero beat
        vf.position.z = -1.95 + b1 * 0.35 - b2 * 0.25;
        vf.scale.setScalar(1.0 + Math.sin(s.t * 0.7) * 0.008);
        stripL.position.y = 2.4 + Math.sin(s.t * 0.3) * 0.12;
        stripR.position.y = 2.4 - Math.sin(s.t * 0.3) * 0.12;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
