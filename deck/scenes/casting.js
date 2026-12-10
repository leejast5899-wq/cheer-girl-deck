// 05 演員定案 — 五位定案角色 (P.9–P.13：洪紫緹 可可、陸子刊 K 大、王為心 經紀人、陳羿岑 舞者、賴伊柔 舞者)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, backdrop } from './lib/paper.js';
import { makeFrameCard, makeSoftSpot, makeDust, darkWallTex } from './lib/noir.js';

const S = byId('casting');

export const casting = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.04, far: 300,
      look: { exposure: 1.04, bloom: 0.65, threshold: 0.90, knee: 0.56, contrast: 1.14, saturation: 1.04, vignette: 0.52, grain: 0.04, halation: 0.42 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffe2be', keyDir: [0.3, 0.75, 0.5], keyI: 1.85,
      sky: '#222b3e', ground: '#0b090d', hemiI: 0.28,
      fog: '#09080d', density: 0.026,
      lamp: '#e8b97c', lampI: 2.8, lampR: 9.0, lampP: [0, 4.2, 2.2],
    });
    scene.add(backdrop(W, { top: '#050508', mid: '#0e0c14', bottom: '#1b1116', horizon: 0.12 }));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(38, 24), new THREE.MeshBasicMaterial({ map: darkWallTex() }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // 5 Confirmed Cast Lightboxes arranged in a theatrical semicircular arc
    const cCoco = makeFrameCard(ctx, W, 'kn_cast_coco_1', {
      h: 2.05, title: '可可（主演）· 洪紫緹', sub: '163 / 47 / 21', accent: '#e05832',
    });
    cCoco.group.position.set(-4.3, 2.22, -1.2);
    cCoco.group.rotation.y = 0.28;
    scene.add(cCoco.group);

    const cCocoField = makeFrameCard(ctx, W, 'kn_cast_coco_0', {
      h: 1.35, title: '球場應援形象照', sub: '洪紫緹 · 實拍氣質參考', accent: '#e05832',
    });
    cCocoField.group.position.set(-6.1, 1.85, 0.2);
    cCocoField.group.rotation.y = 0.46;
    scene.add(cCocoField.group);

    const cKda = makeFrameCard(ctx, W, 'kn_cast_kda', {
      h: 1.85, title: 'K 大（主演）· 陸子刊', sub: '172 / 65 / 30', accent: '#58c0e6',
    });
    cKda.group.position.set(-1.75, 2.22, -2.15);
    cKda.group.rotation.y = 0.1;
    scene.add(cKda.group);

    const cMgr = makeFrameCard(ctx, W, 'kn_cast_mgr', {
      h: 1.72, title: '經紀人 · 王為心', sub: '170 / 50 / 32', accent: '#d8b068',
    });
    cMgr.group.position.set(1.55, 2.22, -2.15);
    cMgr.group.rotation.y = -0.1;
    scene.add(cMgr.group);

    const cD1 = makeFrameCard(ctx, W, 'kn_cast_dancer1', {
      h: 2.05, title: '舞者（伴舞）· 陳羿岑', sub: '165 / 52 / 26 · 舞蹈學系畢', accent: '#e8b97c',
    });
    cD1.group.position.set(4.15, 2.22, -1.35);
    cD1.group.rotation.y = -0.26;
    scene.add(cD1.group);

    const cD2 = makeFrameCard(ctx, W, 'kn_cast_dancer2_0', {
      h: 2.05, title: '舞者 · 賴伊柔', sub: '157 / 45 / 21', accent: '#e8b97c',
    });
    cD2.group.position.set(5.95, 2.22, -0.35);
    cD2.group.rotation.y = -0.38;
    scene.add(cD2.group);

    const cD2Alt = makeFrameCard(ctx, W, 'kn_cast_dancer2_1', {
      h: 1.42, title: '舞者側拍形象', sub: '賴伊柔 · 活潑舞台神態', accent: '#e8b97c',
    });
    cD2Alt.group.position.set(7.45, 1.88, 0.85);
    cD2Alt.group.rotation.y = -0.52;
    scene.add(cD2Alt.group);

    // Twin soft theatrical overhead spots (pure live-action portrait gallery — no clashing paper cutouts in front)
    scene.add(makeSoftSpot(W, { color: '#ffd9a8', opacity: 0.12, r: 2.6, h: 6.5, pos: [-2.8, 3.2, -0.5] }).mesh);
    scene.add(makeSoftSpot(W, { color: '#9ee0f6', opacity: 0.10, r: 2.8, h: 6.5, pos: [3.6, 3.2, -0.5] }).mesh);

    const dust = makeDust(scene, { color: '#ffd8b0', color2: '#68d4f4', count: 140 });

    const camRig = rig(cam, [
      { p: [-2.8, 1.9, 5.2], t: [-2.85, 1.9, -1.4], fov: 35 },
      { p: [3.8, 1.95, 5.4], t: [3.85, 1.9, -1.1], fov: 35, ease: 2.6 },
      { p: [0.3, 2.25, 9.2], t: [0.4, 1.85, -1.4], fov: 38, ease: 2.3 },
      { p: [0.3, 2.4, 9.8], t: [0.4, 1.85, -1.4], fov: 39, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.14; },
    });

    const sh = shell(ctx, st, 'casting', { scrimStrength: 0.54 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 1.6, E.io2);
        const leadF = Math.max(1 - b1, b2 * 0.9);
        const supF = Math.max(b1 * (1 - b2 * 0.1), b2 * 0.9);
        cCoco.focus(leadF); cCocoField.focus(leadF * 0.92); cKda.focus(leadF);
        cMgr.focus(Math.max(0.75, b2));
        cD1.focus(supF); cD2.focus(supF); cD2Alt.focus(supF * 0.92);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
