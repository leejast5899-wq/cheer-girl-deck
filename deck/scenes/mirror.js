// 06 鏡中吞噬 — Route B 深夜無窗休息室 S17 高潮情緒板（實拍暗角密室・環形化妝燈・4x6 網孔相紙・物理吞黑與 12 連拍斷電）
import * as THREE from 'three';
import { E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, photoPlate, PAL } from './lib/gallery.js';

const S = byId('mirror');

export const mirror = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 33,
      top: '#020203', mid: '#060509', bottom: '#0d090b',
      fog: '#040306', fogDensity: 0.044,
      lamp: '#ffe4bc', lampI: 2.8, lampP: [0, 2.3, -1.6],
      dustColor: '#ffe4c4', dustColor2: '#e04234', dustCount: 170,
      exposure: 0.94, bloom: 0.84, vignette: 0.68, grain: 0.052,
    });

    // Centerpiece S17 Hero: Real dark dressing-room / corridor still framed inside an architectural glowing vanity ring light
    const pClimax = photoPlate(ctx, W, 'still_studio_dark', {
      w: 4.35, code: 'S17-5 · 30° 化妝鏡一鏡到底', caption: '關死吸頂燈・環形鏡燈＋甘油水霧鏡片',
      accent: PAL.crimson, reticle: true,
    });
    pClimax.group.position.set(0, 2.15, -2.55);
    scene.add(pClimax.group);

    // Floating physical vanity ring light + 18 glowing warm tungsten bulbs hovering in front of centerpiece
    const ringGrp = new THREE.Group();
    ringGrp.position.set(0, 2.22, -1.65);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffecd0', transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.022, 12, 64), ringMat);
    ringGrp.add(ring);
    const bulbGeo = new THREE.SphereGeometry(0.032, 10, 10);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3de', transparent: true, opacity: 0.95 });
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const b = new THREE.Mesh(bulbGeo, bulbMat);
      b.position.set(Math.cos(ang) * 1.12, Math.sin(ang) * 1.12, 0.02);
      ringGrp.add(b);
    }
    // Cold-white Aputure MC micro strip underneath the ring
    const mcBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.022, 0.03),
      new THREE.MeshBasicMaterial({ color: '#78d8f5', transparent: true, opacity: 0.85 })
    );
    mcBar.position.set(0, -1.28, 0.05);
    ringGrp.add(mcBar);
    scene.add(ringGrp);

    // Beat 0 (Left): Desktop evidence cluster — 3 fanned real 4x6 honeycomb stealth prints + darkroom location still
    const pRoom = photoPlate(ctx, W, 'still_darkroom_a', {
      w: 3.45, code: 'S17-1 · 防盜鈕咔噠落鎖', caption: '無窗兩坪獨立休息室・桌面罪證齊聚',
      accent: PAL.amber,
    });
    pRoom.group.position.set(-4.3, 2.12, -1.4);
    pRoom.group.rotation.y = 0.28;
    scene.add(pRoom.group);

    // Three floating 4x6 honeycomb-mesh prints fanned cleanly in front of the left lightbox
    const prints = [];
    for (const [px, py, pz, ry, rz] of [
      [-3.55, 1.32, -0.55, 0.24, -0.10],
      [-2.85, 1.22, -0.35, 0.16, 0.06],
      [-4.15, 1.20, -0.45, 0.30, -0.22],
    ]) {
      const pr = photoPlate(ctx, W, 'still_honeycomb', {
        w: 1.25, code: '', caption: '', accent: PAL.crimson, reflect: false, frame: false,
      });
      pr.group.position.set(px, py, pz);
      pr.group.rotation.set(-0.08, ry, rz);
      scene.add(pr.group);
      prints.push(pr.group);
    }

    // Beat 2 (Right): Low-light abyssal still + subtle red shutter tally dot (double-ending blackout)
    const pAbyss = photoPlate(ctx, W, 'still_darkroom_b', {
      w: 3.45, code: 'S17-6 · 原速語音與 12 連拍', caption: '「嘴角別抖，這樣修起來很假。重拍一張。」',
      accent: PAL.crimson,
    });
    pAbyss.group.position.set(4.3, 2.12, -1.4);
    pAbyss.group.rotation.y = -0.28;
    scene.add(pAbyss.group);

    // Physical pure-black swallow veil (climaxes at end of Beat 2, cleanly clears on Beat 3 phone recap)
    const swallowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false });
    const swallowPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), swallowMat);
    swallowPlane.position.set(0, 2.2, 1.4);
    scene.add(swallowPlane);

    // Crisp 12fps shutter flash pulse plane right before blackout
    const flashMat = new THREE.MeshBasicMaterial({ color: '#fff4e6', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false });
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), flashMat);
    flashPlane.position.set(0, 2.2, 1.45);
    scene.add(flashPlane);

    const camRig = rig(cam, [
      // b0: inspect left evidence cluster & fanned 4x6 honeycomb stealth prints
      { p: [-3.15, 2.02, 3.6], t: [-3.85, 1.88, -1.1], fov: 33 },
      // b1 HERO: slow, claustrophobic push straight through the glowing vanity ring light
      { p: [0.0, 2.18, 3.05], t: [0.0, 2.18, -2.55], fov: 30, ease: 2.8 },
      // b2: creeping push into dark abyss as physical blackness swallows the mirror
      { p: [2.8, 2.12, 3.4], t: [3.95, 2.10, -1.4], fov: 31, ease: 2.4 },
      // b3: pull back cleanly into phone recap slide
      { p: [0.0, 2.35, 7.6], t: [0.0, 2.0, -2.0], fov: 36, ease: 1.6 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.2) * 0.08; },
    });

    const sh = shell(ctx, st, 'mirror', { scrimStrength: 0.62 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.8, E.io2);
        const b2 = s.k(2, 0.4, 3.6, E.in2);
        const b3 = s.k(3, 0, 0.7, E.out2);

        // Vanity ring breathes closer during Beat 1
        ringGrp.position.z = -1.65 + b1 * 0.42;
        ringGrp.rotation.z = Math.sin(s.t * 0.35) * 0.03;

        // Subtle float on fanned 4x6 honeycomb prints
        prints.forEach((pr, idx) => {
          pr.position.y = (idx === 0 ? 1.32 : 1.21) + Math.sin(s.t * 0.9 + idx * 1.4) * 0.025;
        });

        // 12fps shutter flash ticks early in Beat 2, then pure physical swallow to black (cleared on Beat 3)
        const shutterPulse = s.beat === 2 && s.at(2) > 0.25 && s.at(2) < 1.15
          ? Math.pow(Math.max(0, Math.sin(s.t * 36.0)), 12) * 0.16
          : 0;
        flashMat.opacity = shutterPulse * (1 - b3);
        swallowMat.opacity = clamp(b2 * 0.92 * (1 - b3));

        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
