// 03 子母道具 — 超商騎樓・後台鐵架 夜 (#23 定位胸章、咖啡漬紙袋垃圾桶、暗柱窺視 K 大與單一頭套閉環)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { makePin23, makeSilhouette, makeMascot, makeDoll } from './lib/noir.js';

const S = byId('pin');

export const pin = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 0.96, bloom: 0.78, threshold: 0.88, knee: 0.55, contrast: 1.2, saturation: 1.05, vignette: 0.6, grain: 0.045, halation: 0.45 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#48a4c8', keyDir: [-0.5, 0.7, 0.4], keyI: 1.5,
      sky: '#102438', ground: '#0b0a0e', hemiI: 0.25,
      fog: '#090d14', density: 0.036,
      lamp: '#ff9648', lampI: 3.2, lampR: 5.5, lampP: [-1.4, 2.8, 0.8],
    });
    scene.add(backdrop(W, { top: '#04060c', mid: '#0b131e', bottom: '#16141a', horizon: 0.1 }));

    // Rain-slicked arcade tile floor
    const tileM = paperMat(W, { color: '#1b1d24', color2: '#252832', solid: true, mottle: 4 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 24), tileM);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Cold cyan convenience-store backlit window strip on the left
    const storeWin = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 2.8),
      new THREE.MeshBasicMaterial({ color: '#42b8d8', transparent: true, opacity: 0.26 })
    );
    storeWin.position.set(-4.6, 1.55, -2.5);
    storeWin.rotation.y = 0.25;
    scene.add(storeWin);

    // Concrete arcade pillar casting deep shadow; K 大 watches silently from behind it
    const pillarM = paperMat(W, { color: '#1e1f24', color2: '#131418', solid: true, mottle: 2.5 });
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 0.95), pillarM);
    pillar.position.set(2.3, 2.2, -3.6);
    scene.add(pillar);

    const kDa = makeSilhouette(W, { color: '#0d0c10', accent: '#62b2d8', height: 1.72, telephoto: false });
    kDa.position.set(2.75, 0, -4.15);
    kDa.rotation.y = -0.35;
    scene.add(kDa);

    // Street trash bin + paper bag soaked with spilled iced Americano cup
    const binM = paperMat(W, { color: '#2b2d34', color2: '#1d1f26', solid: true });
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.88, 16), binM);
    bin.position.set(-1.35, 0.44, -0.4);
    scene.add(bin);
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.18),
      paperMat(W, { color: '#9c7852', color2: '#5c3c22', solid: true, mottle: 5 })
    );
    bag.position.set(-1.35, 0.92, -0.4);
    bag.rotation.set(0.18, 0.4, -0.15);
    scene.add(bag);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.045, 0.18, 12),
      paperMat(W, { color: '#dfd6c8', color2: '#3a2216', solid: true })
    );
    cup.position.set(-1.26, 0.98, -0.32);
    cup.rotation.z = -0.75;
    scene.add(cup);
    // Coffee-stained handmade doll sticking crookedly out of the soaked trash paper bag
    const binDoll = makeDoll(W, { scale: 0.92 });
    binDoll.position.set(-1.38, 0.92, -0.34);
    binDoll.rotation.set(0.12, 0.55, 0.34);
    scene.add(binDoll);
    const binSh = blob(0.55, 0.6); binSh.position.set(-1.35, 0.01, -0.4); scene.add(binSh);

    // Hero floating #23 magnetic rhinestone badge (front) + reverse micro-tracker LED
    const pin23 = makePin23(W, { scale: 1.15 });
    pin23.group.position.set(0.0, 1.55, 1.1);
    scene.add(pin23.group);

    // Single mascot head + backstage rack / floor fan silhouette on the right (beat 2)
    const rackGrp = new THREE.Group();
    rackGrp.position.set(2.2, 0, 0.8);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.85, 8), pillarM);
    pole.position.y = 0.92;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.65), pillarM);
    shelf.position.y = 1.05;
    const singleMascot = makeMascot(W, { scale: 0.72, glowRed: false });
    singleMascot.group.position.set(0, -0.38, 0);
    // Keep only head visible above rack shelf by clipping body scale subtly or seating it
    rackGrp.add(pole, shelf, singleMascot.group);
    scene.add(rackGrp);

    const camRig = rig(cam, [
      { p: [0.0, 1.68, 3.65], t: [0.0, 1.5, 0.8], fov: 32 },
      { p: [-2.2, 1.55, 2.2], t: [0.8, 1.15, -2.2], fov: 34, ease: 2.4 },
      { p: [0.8, 1.65, 3.8], t: [1.8, 1.25, 0.4], fov: 32, ease: 2.2 },
      { p: [0.0, 1.75, 4.4], t: [0.0, 1.35, 0.0], fov: 35, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.3) * 0.08; },
    });

    const sh = shell(ctx, st, 'pin', { scrimStrength: 0.6 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        // Rotate #23 badge to reveal hidden white micro-tracker & blinking crimson LED
        pin23.group.rotation.y = s.t * 0.65 + b1 * 2.4;
        pin23.group.position.y = 1.55 + Math.sin(s.t * 1.7) * 0.04;
        pin23.led.visible = Math.sin(s.t * 6.5) > -0.2;
        rackGrp.visible = b2 > 0.05 || s.p[2] > 0.05;
        singleMascot.head.rotation.y = -0.35 + Math.sin(s.t * 1.2) * 0.08;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
