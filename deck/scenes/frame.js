// 04 窄畫幅美學 — 攝影與燈光・雙機調度 (Route A 暗黑紙藝片場：1.50:1 幽閉畫幅框、FX3 + ZV-E1 雙機光錐、PT4C 6500K 冷青邊光、可可與偶裝定格歪頭)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import { makeCinemaCam, makeSilhouette, makeMascot, makeDust, signTex, darkWallTex } from './lib/noir.js';

const S = byId('frame');

export const frame = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.05, far: 300,
      look: { exposure: 1.0, bloom: 0.72, threshold: 0.88, knee: 0.56, contrast: 1.18, saturation: 1.06, vignette: 0.56, grain: 0.042, halation: 0.45 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffe2b8', keyDir: [0.25, 0.55, 0.8], keyI: 1.65,
      sky: '#224456', ground: '#0b0a0e', hemiI: 0.25,
      fog: '#090e15', density: 0.032,
      lamp: '#48c6e8', lampI: 3.4, lampR: 6.8, lampP: [-2.6, 2.4, -1.8],
    });
    scene.add(backdrop(W, { top: '#04070c', mid: '#0c1722', bottom: '#17131b', horizon: 0.1 }));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      new THREE.MeshBasicMaterial({ map: darkWallTex() })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Subtle fog-graded real 2F corridor depth lightbox far behind the subjects
    const corrMat = new THREE.MeshBasicMaterial({ map: ctx.tex('still_corridor'), transparent: true, opacity: 0.34 });
    const corrPlane = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 7.6), corrMat);
    corrPlane.position.set(0, 3.2, -7.2);
    scene.add(corrPlane);

    // Floating 1.50:1 / 4:3 gold-trimmed cut-paper cinema aspect-ratio frame suspended in smoke
    const frameGrp = new THREE.Group();
    frameGrp.position.set(0, 1.55, 0.42);
    const fMat = paperMat(W, { color: '#1b191f', color2: '#2d2834', solid: true, gold: 0.55, rim: 0.5 });
    const fw = 3.0, fh = 2.0, th = 0.07;
    const topB = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.08), fMat); topB.position.y = fh / 2;
    const botB = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.08), fMat); botB.position.y = -fh / 2;
    const lftB = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.08), fMat); lftB.position.x = -fw / 2;
    const rgtB = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.08), fMat); rgtB.position.x = fw / 2;
    frameGrp.add(topB, botB, lftB, rgtB);

    const badgeTex = signTex((g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(12,10,16,0.90)';
      g.fillRect(16, 16, w - 32, h - 32);
      g.strokeStyle = '#e8c98a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
      g.fillStyle = '#f5eee2'; g.font = '700 100px "JetBrainsMono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('1.50:1  S-Log3', w / 2, h / 2);
    }, 1024, 256);
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.28), new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true }));
    badge.position.set(0, fh / 2 + 0.22, 0);
    frameGrp.add(badge);
    scene.add(frameGrp);

    // A-cam FX3 (warm crimson cone) & B-cam ZV-E1 (6500K cold cyan cone)
    const camA = makeCinemaCam(W, { label: 'A 機 FX3 · 1/8 黑柔焦', color: '#e0503c', coneLen: 4.5 });
    camA.group.position.set(-2.4, 0, 2.9);
    camA.group.rotation.y = 0.62;
    scene.add(camA.group);

    const camB = makeCinemaCam(W, { label: 'B 機 ZV-E1 · 同步雙機', color: '#48c6e8', coneLen: 4.2 });
    camB.group.position.set(2.5, 0, 2.7);
    camB.group.rotation.y = -0.68;
    scene.add(camB.group);

    // Glowing PT4C 6500K cold cyan tube + 300W warm key light stand
    const pt4c = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.55, 10),
      new THREE.MeshBasicMaterial({ color: '#6ee2ff' })
    );
    pt4c.position.set(-2.25, 1.45, -1.6);
    pt4c.rotation.z = -0.08;
    scene.add(pt4c);

    const keyBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10),
      new THREE.MeshBasicMaterial({ color: '#ffb578' })
    );
    keyBar.position.set(2.25, 1.45, -1.55);
    keyBar.rotation.z = 0.08;
    scene.add(keyBar);

    // Coco inside the claustrophobic frame + 2m baseball mascot right behind her
    const coco = makeSilhouette(W, { role: 'coco', height: 1.62, kneeTape: true, shadow: true });
    coco.position.set(-0.28, 0, -0.55);
    scene.add(coco);

    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(0.48, 0, -1.32);
    mascot.group.rotation.y = -0.18;
    scene.add(mascot.group);

    const dust = makeDust(scene, { color: '#6ee2ff', color2: '#ffb578', count: 140 });

    const camRig = rig(cam, [
      { p: [0.0, 1.65, 5.8], t: [0.0, 1.45, -0.4], fov: 35 },
      { p: [-3.35, 2.02, 5.2], t: [0.1, 1.35, -0.4], fov: 36, ease: 2.3 },
      { p: [0.55, 1.78, 2.65], t: [0.15, 1.55, -1.0], fov: 30, ease: 2.2 },
      { p: [0.0, 1.85, 6.2], t: [0.0, 1.45, -0.5], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.08; },
    });

    const sh = shell(ctx, st, 'frame', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b2 = s.k(2, 0, 1.8, E.io2);
        mascot.head.rotation.z = -b2 * 0.26;
        coco.rotation.y = b2 * 0.26;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
