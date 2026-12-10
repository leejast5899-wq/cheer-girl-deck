// 06 台北體育館 — 紅館實景勘景與動態 3D 球場跟蹤模擬模型 (P.14–P.15：迷你舞台演出 ➔ 看台紅線偷拍 ➔ 偶裝沿場邊包圍)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, scatter } from './lib/paper.js';
import {
  makeFrameCard, makeSilhouette, makeMascot, makeDust, mapleFloorTex,
  makeSoftSpot, makeSightline, makeShutterFlash, makeViewfinderReticle,
} from './lib/noir.js';

const S = byId('location');

export const location = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.04, far: 300,
      look: { exposure: 1.02, bloom: 0.65, threshold: 0.90, knee: 0.56, contrast: 1.14, saturation: 1.05, vignette: 0.52, grain: 0.04, halation: 0.42 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd6a8', keyDir: [0.3, 0.75, 0.5], keyI: 1.9,
      sky: '#223044', ground: '#100a0a', hemiI: 0.28,
      fog: '#0d090d', density: 0.025,
      lamp: '#e05832', lampI: 2.8, lampR: 9.0, lampP: [0, 4.4, 1.5],
    });
    scene.add(backdrop(W, { top: '#05060a', mid: '#110d14', bottom: '#1f1114', horizon: 0.14 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 24), new THREE.MeshBasicMaterial({ map: mapleFloorTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Centerpiece 3D miniature Taipei Gymnasium architectural cut-paper diorama table
    const baseM = paperMat(W, { color: '#18141a', color2: '#100d12', solid: true, gold: 0.35 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 3.2), baseM);
    plinth.position.set(0, 0.325, 0.2);
    scene.add(plinth);

    const miniCourt = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), new THREE.MeshBasicMaterial({ map: mapleFloorTex() }));
    miniCourt.rotation.x = -Math.PI / 2;
    miniCourt.position.set(0, 0.66, 0.55);
    scene.add(miniCourt);

    const seatM = paperMat(W, { color: '#c44628', color2: '#9a2e18', inst: true, ic: true, solid: true });
    const miniCoords = [];
    for (let r = 0; r < 4; r++) {
      for (let x = -2.1; x <= 2.1; x += 0.28) {
        miniCoords.push([x, 0.72 + r * 0.14, -0.55 - r * 0.2]);
      }
    }
    scene.add(scatter(
      new THREE.BoxGeometry(0.20, 0.12, 0.04), seatM, miniCoords.length,
      (i) => ({ p: miniCoords[i], r: [0, 0, 0], s: 1, c: i % 2 ? '#d25232' : '#9c2d17' }), 7
    ));

    // Architectural backstage tunnel gates flanking the mini-bleachers + overhead lighting truss
    const gateM = paperMat(W, { color: '#221c24', color2: '#151118', solid: true, gold: 0.4 });
    for (const gx of [-2.25, 2.25]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.36), gateM);
      arch.position.set(gx, 0.91, -0.35);
      const voidDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.38), new THREE.MeshBasicMaterial({ color: '#050408' }));
      voidDoor.position.set(gx, 0.85, -0.165);
      scene.add(arch, voidDoor);
    }

    // Mini Coco dancing on court, Mini K 大 sniping from orange bleachers, Mini Mascot emerging from tunnel to encircle!
    const miniCoco = makeSilhouette(W, { role: 'coco', height: 0.46, kneeTape: true, shadow: false });
    miniCoco.position.set(-0.6, 0.66, 0.55);
    scene.add(miniCoco);

    const miniKda = makeSilhouette(W, { role: 'kda_cam', height: 0.48, telephoto: true, shadow: false });
    miniKda.position.set(0.0, 1.14, -1.0);
    scene.add(miniKda);

    const miniMascot = makeMascot(W, { scale: 0.26, glowRed: true, shadow: false });
    miniMascot.group.position.set(2.2, 0.66, -0.25);
    miniMascot.group.rotation.y = -Math.PI * 0.5;
    scene.add(miniMascot.group);

    // Miniature warm stage spot following Coco + K 大's red telephoto lock-on + shutter flash + enclosure perimeter ring
    const miniSpot = makeSoftSpot(W, { color: '#ffae66', opacity: 0.16, r: 0.72, h: 2.1, pos: [-0.6, 1.7, 0.55] });
    scene.add(miniSpot.mesh);

    const miniSight = makeSightline({ color: '#ff3628', radius: 0.005 });
    scene.add(miniSight.group);
    const miniFlash = makeShutterFlash({ color: '#fff4e2', size: 0.65 });
    miniFlash.mesh.position.set(0.05, 1.48, -0.92);
    scene.add(miniFlash.mesh);
    const miniRet = makeViewfinderReticle({ w: 0.56, h: 0.38, color: '#ff5242', label: 'LOCK' });
    scene.add(miniRet.mesh);

    // Crimson entrapment perimeter ring lighting up around the open court on Beat 2
    const trapRingMat = new THREE.MeshBasicMaterial({
      color: '#e04234', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const trapRing = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.24, 64), trapRingMat);
    trapRing.rotation.x = -Math.PI / 2;
    trapRing.position.set(-0.2, 0.675, 0.55);
    scene.add(trapRing);

    // Three real Keynote scouting lightboxes from Slides 14–15 arranged behind the architectural model
    const l0 = makeFrameCard(ctx, W, 'kn_loc_0', {
      h: 1.95, title: '台北體育館・主球場實景', sub: '高架鋼構與全場視角', accent: '#e05832',
    });
    l0.group.position.set(-3.65, 2.25, -1.85);
    l0.group.rotation.y = 0.28;
    scene.add(l0.group);

    const l1 = makeFrameCard(ctx, W, 'kn_loc_1', {
      h: 2.15, title: '台北體育館・橘紅看台', sub: '層層座席形成幾何窺視線條', accent: '#d8b068',
    });
    l1.group.position.set(0, 2.45, -2.55);
    scene.add(l1.group);

    const l2 = makeFrameCard(ctx, W, 'kn_loc_2', {
      h: 1.95, title: '台北體育館・空場木地板', sub: '冷白頂燈與開放空間孤立感', accent: '#58c0e6',
    });
    l2.group.position.set(3.65, 2.25, -1.85);
    l2.group.rotation.y = -0.28;
    scene.add(l2.group);

    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#8ad8f0', count: 140 });

    const camRig = rig(cam, [
      { p: [0.0, 2.25, 6.2], t: [0.0, 1.55, -1.1], fov: 36 },
      { p: [-2.6, 2.08, 4.4], t: [-0.9, 1.55, -1.2], fov: 35, ease: 2.5 },
      { p: [2.4, 2.12, 4.3], t: [0.7, 1.45, -0.8], fov: 34, ease: 2.3 },
      { p: [0.0, 2.4, 7.6], t: [0.0, 1.7, -1.6], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.12; },
    });

    const sh = shell(ctx, st, 'location', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 2.4, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);
        l1.focus(Math.max(1 - b1, 0.55));
        l0.focus(b1 * (1 - b2 * 0.55));
        l2.focus(b2);

        // Beat 0-1: Mini Coco dances along the miniature maple court; freezes as Mascot closes in on Beat 2
        const danceK = 1 - b2 * 0.88;
        const cx = -0.55 + Math.sin(s.t * 1.25) * 0.62 * danceK;
        const cz = 0.55 + Math.cos(s.t * 0.85) * 0.24 * danceK;
        const cy = 0.66 + Math.abs(Math.sin(s.t * 2.5)) * 0.025 * danceK;
        miniCoco.position.set(cx, cy, cz);
        miniCoco.rotation.y = Math.sin(s.t * 1.1) * 0.25 * danceK;
        miniSpot.mesh.position.set(cx, 1.7, cz);
        miniSpot.u.uA.value = (0.16 - b2 * 0.07) * (1 - clamp(s.exit * 1.5));

        // Beat 1: Mini K 大 locks red 400mm telephoto beam + shutter flashes directly onto moving miniCoco
        const snipe = b1 * (1 - b3);
        miniSight.set([0.04, 1.48, -0.96], [cx, cy + 0.34, cz], snipe * 0.9, s.t);
        miniSight.ring.lookAt(cam.position);
        const fl = miniFlash.pulse(s.t, snipe, { period: 1.55, burst: 2 });
        miniFlash.mesh.lookAt(cam.position);
        miniRet.mesh.position.set(cx, cy + 0.36, cz + 0.18);
        miniRet.mesh.lookAt(cam.position);
        miniRet.mat.opacity = snipe * (0.76 + fl * 0.24);
        miniRet.mesh.visible = miniRet.mat.opacity > 0.02;

        // Beat 2: Mini Mascot emerges from right backstage tunnel & stalks along the court sideline to encircle Coco
        const stalk = b2;
        const mx = 2.15 - stalk * 1.95;
        const mz = -0.25 + stalk * 0.82;
        miniMascot.group.visible = stalk > 0.02;
        miniMascot.group.position.set(mx, 0.66 + Math.abs(Math.sin(stalk * Math.PI * 5)) * 0.018 * (stalk < 0.98 ? 1 : 0), mz);
        miniMascot.group.rotation.y = -Math.PI * 0.5 + stalk * 0.65;
        miniMascot.head.rotation.z = -stalk * 0.24;
        miniMascot.redDot.visible = stalk > 0.2 && Math.sin(s.t * 4.5) > -0.3;

        // Crimson encirclement perimeter lights up around the court
        trapRing.position.set(cx, 0.675, cz);
        trapRing.scale.setScalar(1.22 - stalk * 0.42);
        trapRingMat.opacity = clamp(stalk * 0.72 * (1 - b3) * (0.75 + 0.25 * Math.sin(s.t * 4.0)));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
