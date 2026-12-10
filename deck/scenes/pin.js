// 03 子母道具 — 超商騎樓・後台鐵架 夜 (Route A 暗黑紙藝：#23 定位胸章、騎樓暗柱窺視 K 大、咖啡漬紙袋與布偶、單一棒球偶頭閉環)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { makePin23, makeSilhouette, makeDoll, noirStandee, makeDust, wetTileTex } from './lib/noir.js';
import { CAST } from './lib/cast.js';

const S = byId('pin');

export const pin = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 0.98, bloom: 0.76, threshold: 0.86, knee: 0.56, contrast: 1.18, saturation: 1.06, vignette: 0.58, grain: 0.044, halation: 0.45 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#52b8db', keyDir: [-0.45, 0.7, 0.45], keyI: 1.6,
      sky: '#102438', ground: '#0a090d', hemiI: 0.26,
      fog: '#080c12', density: 0.036,
      lamp: '#ff9648', lampI: 3.2, lampR: 6.0, lampP: [-1.4, 2.8, 0.8],
    });
    scene.add(backdrop(W, { top: '#04060b', mid: '#0b121c', bottom: '#151319', horizon: 0.1 }));

    // Rain-slicked convenience store arcade pavement texture
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 24),
      new THREE.MeshBasicMaterial({ map: wetTileTex() })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Cold cyan convenience-store window spill on left
    const storeWin = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 2.9),
      new THREE.MeshBasicMaterial({ color: '#42b8d8', transparent: true, opacity: 0.26 })
    );
    storeWin.position.set(-4.6, 1.55, -2.5);
    storeWin.rotation.y = 0.26;
    scene.add(storeWin);

    // Cut-paper arcade pillar casting shadow; K 大 (no camera) peers silently from behind it
    const pillarM = paperMat(W, { color: '#1b1c22', color2: '#121318', solid: true, mottle: 2.5, gold: 0.14 });
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 0.95), pillarM);
    pillar.position.set(2.2, 2.2, -3.5);
    scene.add(pillar);

    const kDa = makeSilhouette(W, { role: 'kda', height: 1.72, telephoto: false, shadow: true });
    kDa.position.set(2.72, 0, -4.05);
    kDa.rotation.y = -0.32;
    scene.add(kDa);

    // Street bin + soaked paper bag + iced coffee cup + AI cut-paper coffee-stained doll
    const bin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 0.88, 16),
      paperMat(W, { color: '#272930', color2: '#1a1c22', solid: true })
    );
    bin.position.set(-1.35, 0.44, -0.4);
    scene.add(bin);
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.34, 0.18),
      paperMat(W, { color: '#9c7852', color2: '#5c3c22', solid: true, mottle: 5 })
    );
    bag.position.set(-1.35, 0.92, -0.4);
    bag.rotation.set(0.16, 0.35, -0.14);
    scene.add(bag);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.045, 0.18, 12),
      paperMat(W, { color: '#dfd6c8', color2: '#3a2216', solid: true })
    );
    cup.position.set(-1.25, 0.98, -0.32);
    cup.rotation.z = -0.75;
    scene.add(cup);

    const doll = makeDoll(W, { scale: 1.1 });
    doll.position.set(-1.55, 0.88, -0.25);
    doll.rotation.set(-0.22, 0.25, 0.32);
    scene.add(doll);
    const binSh = blob(0.6, 0.6); binSh.position.set(-1.35, 0.01, -0.4); scene.add(binSh);

    // Hero floating #23 magnetic rhinestone badge + reverse blinking micro-tracker LED
    const pin23 = makePin23(W, { scale: 1.15 });
    pin23.group.position.set(0.0, 1.55, 1.1);
    scene.add(pin23.group);

    // Beat 2 backstage wire rack holding the single standalone vintage-baseball mascot head
    const rackGrp = new THREE.Group();
    rackGrp.position.set(2.25, 0, 0.75);
    for (const px of [-0.52, 0.52]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.85, 8), pillarM);
      pole.position.set(px, 0.925, 0);
      rackGrp.add(pole);
    }
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.045, 0.62), pillarM);
    shelf.position.y = 1.05;
    rackGrp.add(shelf);

    const loneHead = noirStandee(W, 'cast_mascot_head', {
      h: 0.72, aspect: CAST.cast_mascot_head || 0.9457, backDark: 0.22, selfLit: 0.38,
    });
    loneHead.group.position.set(0, 1.07, 0.04);
    rackGrp.add(loneHead.group);
    scene.add(rackGrp);

    const dust = makeDust(scene, { color: '#ffaf70', color2: '#48c6e8', count: 120 });

    const camRig = rig(cam, [
      { p: [0.0, 1.66, 3.65], t: [0.0, 1.5, 0.8], fov: 32 },
      { p: [-2.15, 1.52, 2.25], t: [0.75, 1.15, -2.1], fov: 34, ease: 2.4 },
      { p: [0.85, 1.62, 3.75], t: [2.05, 1.32, 0.6], fov: 32, ease: 2.2 },
      { p: [0.0, 1.75, 4.4], t: [0.0, 1.35, 0.0], fov: 35, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.28) * 0.08; },
    });

    const sh = shell(ctx, st, 'pin', { scrimStrength: 0.6 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        pin23.group.rotation.y = s.t * 0.65 + b1 * 2.4;
        pin23.group.position.y = 1.55 + Math.sin(s.t * 1.7) * 0.04;
        pin23.led.visible = Math.sin(s.t * 6.5) > -0.2;
        rackGrp.visible = b2 > 0.05 || s.p[2] > 0.05;
        loneHead.group.rotation.y = -0.25 + Math.sin(s.t * 1.1) * 0.08;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
