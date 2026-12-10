// 04 窄畫幅美學 — 攝影與燈光・雙機調度 (1.50:1 窄畫幅框、FX3 + ZV-E1 雙機光錐、PT4C 6500K 冷青邊光與水泥樁定格)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { makeCinemaCam, makeSilhouette, makeMascot, signTex } from './lib/noir.js';

const S = byId('frame');

export const frame = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.05, far: 300,
      look: { exposure: 0.98, bloom: 0.72, threshold: 0.88, knee: 0.55, contrast: 1.18, saturation: 1.06, vignette: 0.56, grain: 0.04, halation: 0.45 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffe2b8', keyDir: [0.25, 0.55, 0.8], keyI: 1.6,
      sky: '#224456', ground: '#0b0a0e', hemiI: 0.24,
      fog: '#0a0f16', density: 0.032,
      lamp: '#48c6e8', lampI: 3.4, lampR: 6.5, lampP: [-2.6, 2.4, -1.8],
    });
    scene.add(backdrop(W, { top: '#05080d', mid: '#0d1924', bottom: '#18141c', horizon: 0.1 }));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 24),
      paperMat(W, { color: '#14151b', color2: '#1b1e28', solid: true, mottle: 2.5 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Floating 1.50:1 / 4:3 cinema aspect-ratio frame suspended in smoke
    const frameGrp = new THREE.Group();
    frameGrp.position.set(0, 1.55, 0.4);
    const fMat = paperMat(W, { color: '#1b191f', color2: '#2d2834', solid: true, rim: 0.5 });
    const fw = 3.0, fh = 2.0, th = 0.07; // 3.0 / 2.0 = 1.50:1
    const topB = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.08), fMat); topB.position.y = fh / 2;
    const botB = new THREE.Mesh(new THREE.BoxGeometry(fw + th * 2, th, 0.08), fMat); botB.position.y = -fh / 2;
    const lftB = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.08), fMat); lftB.position.x = -fw / 2;
    const rgtB = new THREE.Mesh(new THREE.BoxGeometry(th, fh, 0.08), fMat); rgtB.position.x = fw / 2;
    frameGrp.add(topB, botB, lftB, rgtB);

    // Aspect ratio badge "1.50:1 / 4:3"
    const badgeTex = signTex((g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(14,12,18,0.88)';
      g.fillRect(16, 16, w - 32, h - 32);
      g.strokeStyle = '#e8c98a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
      g.fillStyle = '#f5eee2'; g.font = '700 104px "JetBrainsMono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('1.50:1  S-Log3', w / 2, h / 2);
    }, 1024, 256);
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.28), new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true }));
    badge.position.set(0, fh / 2 + 0.22, 0);
    frameGrp.add(badge);
    scene.add(frameGrp);

    // Real 2F Taipei Gym red-door corridor scouting backdrop framed behind the 1.50:1 reticle (DSC09191)
    const corridorBack = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 4.95),
      new THREE.MeshBasicMaterial({ map: ctx.tex('scout_corridor'), transparent: true, opacity: 0.85 })
    );
    corridorBack.position.set(0, 2.1, -3.9);
    scene.add(corridorBack);

    // Director's field monitor (Hollyland Mars M1) displaying real Taipei Gym CCTV wall feed (DSC09187)
    const monGrp = new THREE.Group();
    monGrp.position.set(-1.35, 1.02, 2.35);
    monGrp.rotation.y = 0.42;
    const monBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.04), fMat);
    const monScr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.35), new THREE.MeshBasicMaterial({ map: ctx.tex('cctv_wall') }));
    monScr.position.z = 0.023;
    const monPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.02, 8), fMat);
    monPole.position.y = -0.51;
    monGrp.add(monBody, monScr, monPole);
    scene.add(monGrp);

    // A-cam FX3 (warm crimson cone) & B-cam ZV-E1 (6500K cold cyan cone)
    const camA = makeCinemaCam(W, { label: 'A 機 FX3 · 1/8 黑柔焦', color: '#e0503c', coneLen: 4.5 });
    camA.group.position.set(-2.4, 0, 2.9);
    camA.group.rotation.y = 0.62;
    scene.add(camA.group);

    const camB = makeCinemaCam(W, { label: 'B 機 ZV-E1 · 同步雙機', color: '#48c6e8', coneLen: 4.2 });
    camB.group.position.set(2.5, 0, 2.7);
    camB.group.rotation.y = -0.68;
    scene.add(camB.group);

    // PT4C 6500K cold cyan tube light behind subjects
    const pt4c = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.5, 10),
      new THREE.MeshBasicMaterial({ color: '#6ee2ff' })
    );
    pt4c.position.set(-2.3, 1.45, -1.6);
    pt4c.rotation.z = -0.08;
    scene.add(pt4c);

    // Coco inside the claustrophobic frame + cement-pillar mascot right behind her
    const coco = makeSilhouette(W, { color: '#21191d', accent: '#e05734', height: 1.62, kneeTape: true });
    coco.position.set(-0.25, 0, -0.55);
    scene.add(coco);
    const cocoSh = blob(0.45, 0.55); cocoSh.position.set(-0.25, 0.01, -0.55); scene.add(cocoSh);

    const mascot = makeMascot(W, { scale: 1.0, glowRed: true });
    mascot.group.position.set(0.55, 0, -1.25);
    mascot.group.rotation.y = -0.22;
    scene.add(mascot.group);
    const masSh = blob(0.68, 0.65); masSh.position.set(0.55, 0.01, -1.25); scene.add(masSh);

    const camRig = rig(cam, [
      { p: [0.0, 1.65, 5.8], t: [0.0, 1.45, -0.4], fov: 35 },
      { p: [-3.4, 2.05, 5.2], t: [0.1, 1.35, -0.4], fov: 36, ease: 2.3 },
      { p: [0.55, 1.78, 2.65], t: [0.2, 1.55, -1.0], fov: 30, ease: 2.2 },
      { p: [0.0, 1.85, 6.2], t: [0.0, 1.45, -0.5], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.08; },
    });

    const sh = shell(ctx, st, 'frame', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        const b2 = s.k(2, 0, 1.8, E.io2);
        // Mascot stands like concrete pillar, then tilts head 15 deg + adjusts Coco's shoulder angle
        mascot.head.rotation.z = -b2 * 0.26;
        mascot.rightArm.rotation.x = -b2 * 0.35;
        coco.rotation.y = b2 * 0.26;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
