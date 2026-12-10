// 02 四個單字 — 資本食物鏈・四位角色 夜 (Route A 暗黑紙藝建築光柱：張姐「壓」➔ 可可「算」➔ K 大「塑」➔ 阿宅「迷」＋ 偶裝封鎖環)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { signTex, makeSilhouette, makeMascot, makeDust, darkWallTex } from './lib/noir.js';

const S = byId('chain');

function makePillar(W, { char, name, role, color, h, w = 1.08 }) {
  const grp = new THREE.Group();
  const bodyM = paperMat(W, { color: '#151219', color2: '#231d28', solid: true, mottle: 2.8, gold: 0.22, rim: 0.45 });
  const col = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bodyM);
  col.position.y = h / 2;
  grp.add(col);

  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.05, 0.07, w + 0.05),
    new THREE.MeshBasicMaterial({ color })
  );
  crown.position.y = h + 0.035;
  grp.add(crown);

  const plateTex = signTex((g, cw, ch) => {
    g.fillStyle = '#0e0b12';
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = color;
    g.lineWidth = 14;
    g.strokeRect(20, 20, cw - 40, ch - 40);
    g.fillStyle = color;
    g.font = '900 360px "NotoSerifTC", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(char, cw / 2, ch * 0.40);
    g.fillStyle = '#f2eadc';
    g.font = '700 78px "NotoSansTC", sans-serif';
    g.fillText(name, cw / 2, ch * 0.71);
    g.fillStyle = '#b4a8a0';
    g.font = '500 44px "NotoSansTC", sans-serif';
    g.fillText(role, cw / 2, ch * 0.84);
  }, 512, 768);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, w * 1.35),
    new THREE.MeshBasicMaterial({ map: plateTex })
  );
  face.position.set(0, h - w * 0.82, w / 2 + 0.015);
  grp.add(face);
  return grp;
}

export const chain = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.05, far: 300,
      look: { exposure: 0.98, bloom: 0.78, threshold: 0.86, knee: 0.58, contrast: 1.18, saturation: 1.06, vignette: 0.56, grain: 0.044, halation: 0.48 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#e88b70', keyDir: [0.35, 0.7, 0.45], keyI: 1.6,
      sky: '#182436', ground: '#09070b', hemiI: 0.25,
      fog: '#09080d', density: 0.032,
      lamp: '#d94436', lampI: 2.6, lampR: 8.5, lampP: [0, 3.8, 1.5],
    });
    scene.add(backdrop(W, { top: '#040407', mid: '#100c16', bottom: '#1b0f14', horizon: 0.1 }));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 36),
      new THREE.MeshBasicMaterial({ map: darkWallTex() })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const specs = [
      { char: '壓', name: '張姐', role: '百萬代言 / 三百萬違約金', color: '#e04838', h: 3.85, pos: [-2.95, 0, -1.5] },
      { char: '算', name: '可可', role: '兜售曖昧 / 私辦現金聚餐', color: '#f2a44c', h: 2.75, pos: [-0.95, 0, -0.35] },
      { char: '塑', name: 'K 大', role: '造物執念 / 黑函頂替偶裝', color: '#58c0e6', h: 3.15, pos: [1.05, 0, -0.55] },
      { char: '迷', name: '阿宅', role: '課金榜首 / 吸引保全誘餌', color: '#c45b42', h: 2.05, pos: [2.95, 0, 0.55] },
    ];
    const pillars = specs.map((sp) => {
      const p = makePillar(W, sp);
      p.position.set(...sp.pos);
      scene.add(p);
      const sh = blob(1.05, 0.65); sh.position.set(sp.pos[0], 0.01, sp.pos[2]); scene.add(sh);
      return p;
    });

    // Place Route A paper standees atop their respective tiers
    const cocoTop = makeSilhouette(W, { role: 'coco', height: 1.32, kneeTape: true, shadow: false });
    cocoTop.position.set(-0.95, 2.78, -0.35);
    cocoTop.rotation.y = 0.25;
    scene.add(cocoTop);

    const kDaTop = makeSilhouette(W, { role: 'kda_cam', height: 1.42, telephoto: true, shadow: false });
    kDaTop.position.set(1.05, 3.18, -0.55);
    kDaTop.rotation.y = -0.25;
    scene.add(kDaTop);

    // Mascot shadow looming behind the food-chain pyramid on beat 2
    const mascot = makeMascot(W, { scale: 1.15, glowRed: true, shadow: true });
    mascot.group.position.set(0.0, 0, -3.4);
    scene.add(mascot.group);

    // Glowing capital-control beams linking pillars
    const beams = [];
    const pairs = [
      [[-2.95, 3.6, -1.5], [-0.95, 2.6, -0.35], '#e04838'],
      [[-0.95, 2.6, -0.35], [2.95, 1.9, 0.55], '#f2a44c'],
      [[1.05, 3.0, -0.55], [-0.95, 2.6, -0.35], '#58c0e6'],
      [[1.05, 3.0, -0.55], [2.95, 1.9, 0.55], '#58c0e6'],
      [[-2.95, 3.6, -1.5], [1.05, 3.0, -0.55], '#e04838'],
    ];
    for (const [a, b, col] of pairs) {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, va.distanceTo(vb), 8),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      cyl.position.copy(va).add(vb).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      scene.add(cyl);
      beams.push(cyl);
    }

    const lockRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.036, 10, 64),
      new THREE.MeshBasicMaterial({ color: '#e04838', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending })
    );
    lockRing.rotation.x = Math.PI / 2;
    lockRing.position.set(0, 0.25, -0.5);
    scene.add(lockRing);

    const dust = makeDust(scene, { color: '#ffbb88', color2: '#58c0e6', count: 130 });

    const camRig = rig(cam, [
      { p: [-1.4, 2.9, 7.8], t: [-0.9, 2.5, -0.8], fov: 35 },
      { p: [2.2, 3.0, 7.4], t: [0.4, 2.7, -0.6], fov: 34, ease: 2.5 },
      { p: [0.0, 4.9, 8.9], t: [0.0, 2.0, -1.2], fov: 38, ease: 2.2 },
      { p: [0.0, 3.4, 9.4], t: [0.0, 2.3, -0.6], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.12; },
    });

    const sh = shell(ctx, st, 'chain', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 1.6, E.io2);
        beams.forEach((bm, idx) => {
          const pulse = 0.5 + 0.5 * Math.sin(s.t * 3.0 + idx * 1.1);
          bm.material.opacity = (idx < 2 ? 0.55 : 0.25 + 0.6 * b1) * (0.65 + 0.35 * pulse);
        });
        lockRing.material.opacity = 0.68 * b2 * (0.75 + 0.25 * Math.sin(s.t * 4.0));
        lockRing.scale.setScalar(1.06 - 0.06 * b2);
        pillars[2].position.y = b1 * 0.28;
        kDaTop.position.y = 3.18 + b1 * 0.28;
        mascot.head.rotation.z = b2 * 0.18;
        mascot.group.position.z = -3.4 + b2 * 1.4;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
