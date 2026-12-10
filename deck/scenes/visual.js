// 02 短片視覺 — 寫實日常，慢慢變冷 (P.3：台灣寫實日常開場➔ 1/8 黑柔焦靜態定鏡➔ 練笑鏡子與黑影逼近首尾呼應)
import * as THREE from 'three';
import { stage, E, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import {
  makeSilhouette, makeMascot, makeFrameCard, makeDust, signTex, darkWallTex, lerpHex,
  makeSightline, makeShutterFlash, makeViewfinderReticle,
} from './lib/noir.js';

const S = byId('visual');

export const visual = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 300,
      look: { exposure: 1.0, bloom: 0.78, threshold: 0.86, knee: 0.58, contrast: 1.15, saturation: 1.04, vignette: 0.54, grain: 0.042, halation: 0.52 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffe2b8', keyDir: [0.35, 0.7, 0.5], keyI: 1.9,
      sky: '#2b3446', ground: '#100c0b', hemiI: 0.3,
      fog: '#100d12', density: 0.032,
      lamp: '#ffc480', lampI: 2.8, lampR: 7.0, lampP: [-2.6, 2.5, 1.0],
    });
    scene.add(backdrop(W, { top: '#05060a', mid: '#0f121b', bottom: '#1b1418', horizon: 0.12 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshBasicMaterial({ map: darkWallTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Beat 0 (Left): Warm Taiwanese daily-life mirror practice zone
    const practiceMirror = new THREE.Group();
    practiceMirror.position.set(-3.4, 1.55, -0.8);
    const pRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.028, 12, 48), new THREE.MeshBasicMaterial({ color: '#ffd9a8' }));
    const pGlass = new THREE.Mesh(new THREE.CircleGeometry(0.60, 36), paperMat(W, { color: '#282328', solid: true }));
    pGlass.position.z = -0.02;
    practiceMirror.add(pRing, pGlass);
    scene.add(practiceMirror);

    const cocoPractice = makeSilhouette(W, { role: 'coco', height: 1.62, kneeTape: true, shadow: true });
    cocoPractice.position.set(-3.4, 0, 0.4);
    cocoPractice.rotation.y = Math.PI - 0.18;
    scene.add(cocoPractice);

    // Beat 1 HERO (Center): Suspended 1/8 Black Pro-Mist optical filter halo + Keynote Slide 03 reference plate
    const filterGrp = new THREE.Group();
    filterGrp.position.set(0, 1.85, 0.95);
    const filterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.032, 14, 56),
      paperMat(W, { color: '#d8b068', gold: 0.85, solid: true })
    );
    const filterGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.86, 48),
      new THREE.MeshBasicMaterial({ color: '#68b4d0', transparent: true, opacity: 0.12 })
    );
    const lblTex = signTex((g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(10,9,14,0.88)'; g.fillRect(10, 10, w - 20, h - 20);
      g.strokeStyle = '#d8b068'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#f5eee2'; g.font = '700 84px "JetBrainsMono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('1/8 Black Pro-Mist · 靜態定鏡', w / 2, h / 2);
    }, 1024, 220);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.45), new THREE.MeshBasicMaterial({ map: lblTex, transparent: true }));
    lbl.position.set(0, 1.12, 0);
    filterGrp.add(filterRing, filterGlass, lbl);
    scene.add(filterGrp);

    const s03Plate = makeFrameCard(ctx, W, 'kn_s03_0', {
      h: 1.55, title: '短片視覺・慢慢變冷', sub: '高光微散 × 構圖窺視感', accent: '#58c0e6',
      tint: '#e6eff6', vignette: 0.34,
    });
    s03Plate.group.position.set(0, 1.75, -1.8);
    scene.add(s03Plate.group);

    // Stalking & Peeping animation behind concrete doorway pillar in center-left dark space (Beat 1)
    const pillarM = paperMat(W, { color: '#14151c', color2: '#0c0d12', solid: true, mottle: 2.5, rim: 0.35 });
    const doorwayPillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 3.6, 0.68), pillarM);
    doorwayPillar.position.set(-1.75, 1.8, -0.35);
    scene.add(doorwayPillar);

    const kdaPeep = makeSilhouette(W, { role: 'kda_cam', height: 1.66, telephoto: true, shadow: true });
    kdaPeep.position.set(-1.78, 0, -0.78);
    kdaPeep.rotation.y = -0.32;
    scene.add(kdaPeep);

    const peepSight = makeSightline({ color: '#58c0e6', radius: 0.008 });
    scene.add(peepSight.group);
    const peepFlash = makeShutterFlash({ color: '#c8f0ff', size: 1.2 });
    scene.add(peepFlash.mesh);
    const peepBox = makeViewfinderReticle({ w: 1.15, h: 0.78, color: '#6ee2ff', label: 'PEEP · 靜態定鏡' });
    scene.add(peepBox.mesh);

    // Beat 2 (Right): Closing cold vanity mirror with approved reflection & looming 180°-turning mascot
    const closeMirror = new THREE.Group();
    closeMirror.position.set(3.6, 1.58, -1.35);
    const cGlass = new THREE.Mesh(new THREE.CircleGeometry(0.68, 40), new THREE.MeshBasicMaterial({ map: ctx.tex('mirror_reflection') }));
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.03, 12, 48), new THREE.MeshBasicMaterial({ color: '#ffe5ba' }));
    cRing.position.z = 0.02;
    closeMirror.add(cGlass, cRing);
    scene.add(closeMirror);

    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(4.15, 0, 0.95);
    mascot.group.rotation.y = 0.15; // starts facing away, then turns silently 180° toward mirror on Beat 2
    scene.add(mascot.group);

    const dust = makeDust(scene, { color: '#ffd8ae', color2: '#5ecce8', count: 130 });

    const camRig = rig(cam, [
      { p: [-3.2, 1.65, 4.5], t: [-3.4, 1.35, -0.4], fov: 33 },
      { p: [-0.2, 1.75, 4.8], t: [-0.45, 1.65, -1.0], fov: 33, ease: 2.5 },
      { p: [3.35, 1.55, 3.6], t: [3.75, 1.55, -1.1], fov: 31, ease: 2.3 },
      { p: [0.0, 2.2, 7.6], t: [0.0, 1.55, -0.8], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.09; },
    });

    const sh = shell(ctx, st, 'visual', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        // Smoothly cool down lighting from warm Taiwanese daily life -> cold cyan thriller -> dark shadow
        const cool = s.k(1, 0, 2.2, E.io2);
        const dark = s.k(2, 0, 2.2, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);
        W.set({
          key: lerpHex('#ffe2b8', '#7ecae6', cool),
          keyI: lerp(1.9, 1.1, dark),
          lamp: lerpHex('#ffc480', '#48c6e8', cool),
          lampI: lerp(2.8, 2.1, dark),
          lampP: [lerp(-2.6, 3.6, cool), 2.5, 0.5],
        });

        // Beat 0: Coco subtly practices her cheer smile in front of the warm mirror
        cocoPractice.position.y = Math.sin(s.t * 1.9) * 0.025 * (1 - dark);
        cocoPractice.rotation.y = Math.PI - 0.18 + Math.sin(s.t * 1.2) * 0.08 * (1 - dark);

        // Beat 1: K 大 silently leans/slides out from behind the doorway pillar to peep & snap Coco
        const peep = cool * (1 - dark * 0.75) * (1 - b3);
        const kX = -1.78 + cool * 0.52;
        kdaPeep.position.set(kX, 0, -0.78 + cool * 0.22);
        kdaPeep.rotation.z = -cool * 0.06;
        peepSight.set([kX - 0.12, 1.25, -0.42], [-3.35, 1.28, 0.35], peep * 0.85, s.t);
        peepSight.ring.lookAt(cam.position);
        peepFlash.mesh.position.set(kX - 0.15, 1.25, -0.35);
        peepFlash.mesh.lookAt(cam.position);
        const fl = peepFlash.pulse(s.t, peep, { period: 1.9, burst: 2 });
        peepBox.mesh.position.set(-3.35, 1.32, 0.65);
        peepBox.mesh.lookAt(cam.position);
        peepBox.mat.opacity = peep * (0.72 + fl * 0.25);
        peepBox.mesh.visible = peepBox.mat.opacity > 0.02;

        s03Plate.focus(cool * (1 - dark * 0.65));
        filterGrp.rotation.y = Math.sin(s.t * 0.45) * 0.14;

        // Beat 2: Mascot silently rotates 180° toward mirror, steps forward & tilts head 15°
        mascot.group.rotation.y = 0.15 + dark * (Math.PI - 0.45);
        mascot.group.position.z = 0.95 - dark * 1.25;
        mascot.group.position.y = Math.abs(Math.sin(dark * Math.PI * 3)) * 0.03 * (dark < 0.98 ? 1 : 0);
        mascot.head.rotation.z = dark * 0.26;
        mascot.redDot.visible = dark > 0.35 && Math.sin(s.t * 4.5) > -0.35;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
