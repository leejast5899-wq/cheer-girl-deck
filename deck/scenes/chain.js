// 02 四個單字 — 資本食物鏈・四位角色 夜 (張姐「壓」➔ 可可「算」➔ K 大「塑」/ 阿宅「迷」)
import * as THREE from 'three';
import { stage, E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, blob } from './lib/paper.js';
import { signTex } from './lib/noir.js';

const S = byId('chain');

function makePillar(W, { char, name, role, color, h, w = 1.05 }) {
  const grp = new THREE.Group();
  const bodyM = paperMat(W, { color: '#17141b', color2: '#241e29', solid: true, mottle: 3, rim: 0.45 });
  const col = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bodyM);
  col.position.y = h / 2;
  grp.add(col);

  // Glowing top crown rim
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.05, 0.08, w + 0.05),
    new THREE.MeshBasicMaterial({ color })
  );
  crown.position.y = h + 0.04;
  grp.add(crown);

  // High-DPI character & role nameplate on front face
  const plateTex = signTex((g, cw, ch) => {
    g.fillStyle = '#110e15';
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = color;
    g.lineWidth = 14;
    g.strokeRect(20, 20, cw - 40, ch - 40);
    g.fillStyle = color;
    g.font = '900 380px "NotoSerifTC", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(char, cw / 2, ch * 0.41);
    g.fillStyle = '#f2eadc';
    g.font = '700 84px "NotoSansTC", sans-serif';
    g.fillText(name, cw / 2, ch * 0.72);
    g.fillStyle = '#b4a8a0';
    g.font = '500 50px "NotoSansTC", sans-serif';
    g.fillText(role, cw / 2, ch * 0.85);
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
      sky: null, fov: 35, near: 0.05, far: 400,
      look: { exposure: 0.96, bloom: 0.82, threshold: 0.85, knee: 0.6, contrast: 1.2, saturation: 1.08, vignette: 0.58, grain: 0.045, halation: 0.5 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#d87e6c', keyDir: [0.4, 0.7, 0.4], keyI: 1.4,
      sky: '#181c2e', ground: '#0a080c', hemiI: 0.22,
      fog: '#0c0a10', density: 0.032,
      lamp: '#d94436', lampI: 2.5, lampR: 8, lampP: [0, 3.6, 1.5],
    });
    scene.add(backdrop(W, { top: '#050508', mid: '#120e18', bottom: '#1e1015', horizon: 0.1 }));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      paperMat(W, { color: '#100e14', color2: '#17131d', solid: true, mottle: 1.8 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // 4 stepped food-chain pillars: 張姐「壓」 -> 可可「算」 -> K 大「塑」 / 阿宅「迷」
    const specs = [
      { char: '壓', name: '張姐', role: '百萬代言 / 三百萬違約金', color: '#e04838', h: 4.1, pos: [-2.85, 0, -1.6] },
      { char: '算', name: '可可', role: '兜售曖昧 / 私辦現金聚餐', color: '#f2a44c', h: 3.15, pos: [-0.95, 0, -0.4] },
      { char: '塑', name: 'K 大', role: '造物執念 / 黑函頂替偶裝', color: '#68b8e8', h: 3.55, pos: [1.05, 0, -0.6] },
      { char: '迷', name: '阿宅', role: '課金榜首 / 吸引保全誘餌', color: '#8c6fe8', h: 2.25, pos: [2.85, 0, 0.5] },
    ];
    const pillars = specs.map((sp) => {
      const p = makePillar(W, sp);
      p.position.set(...sp.pos);
      scene.add(p);
      const sh = blob(1.05, 0.65); sh.position.set(sp.pos[0], 0.01, sp.pos[2]); scene.add(sh);
      return p;
    });

    // Dynamic capital-control & entrapment laser beams linking the 4 pillars
    const beams = [];
    const pairs = [
      [[-2.85, 3.7, -1.6], [-0.95, 2.8, -0.4], '#e04838'],
      [[-0.95, 2.8, -0.4], [2.85, 2.0, 0.5], '#f2a44c'],
      [[1.05, 3.25, -0.6], [-0.95, 2.8, -0.4], '#68b8e8'],
      [[1.05, 3.25, -0.6], [2.85, 2.0, 0.5], '#68b8e8'],
      [[-2.85, 3.7, -1.6], [1.05, 3.25, -0.6], '#e04838'],
    ];
    for (const [a, b, col] of pairs) {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const len = va.distanceTo(vb);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, len, 8),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending })
      );
      cyl.position.copy(va).add(vb).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      scene.add(cyl);
      beams.push(cyl);
    }

    // Closed entrapment ring around the entire cast (visible on beat 2)
    const lockRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.035, 10, 64),
      new THREE.MeshBasicMaterial({ color: '#e04838', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending })
    );
    lockRing.rotation.x = Math.PI / 2;
    lockRing.position.set(0, 0.25, -0.5);
    scene.add(lockRing);

    const camRig = rig(cam, [
      { p: [-1.4, 2.8, 7.6], t: [-0.9, 2.4, -0.8], fov: 35 },
      { p: [2.2, 2.7, 7.2], t: [0.6, 2.3, -0.5], fov: 34, ease: 2.5 },
      { p: [0.0, 5.4, 8.8], t: [0.0, 1.8, -0.6], fov: 38, ease: 2.2 },
      { p: [0.0, 3.2, 9.2], t: [0.0, 2.2, -0.5], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.12; },
    });

    const sh = shell(ctx, st, 'chain', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 1.6, E.io2);
        beams.forEach((bm, idx) => {
          const pulse = 0.5 + 0.5 * Math.sin(s.t * 3.0 + idx * 1.1);
          bm.material.opacity = (idx < 2 ? 0.55 : 0.25 + 0.6 * b1) * (0.65 + 0.35 * pulse);
        });
        lockRing.material.opacity = 0.65 * b2 * (0.75 + 0.25 * Math.sin(s.t * 4.0));
        lockRing.scale.setScalar(1.06 - 0.06 * b2);
        pillars[2].position.y = b1 * 0.28; // K 大 rises to reclaim authorship
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
