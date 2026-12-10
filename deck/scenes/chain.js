// 02 四個單字 — Route B 暗房角色檔案情緒板（張姐「壓」➔ 可可「算」➔ K 大「塑」／阿宅「迷」的資本食物鏈）
import * as THREE from 'three';
import { E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, dossierPlate, filmStrip, PAL } from './lib/gallery.js';

const S = byId('chain');

export const chain = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 34,
      top: '#040407', mid: '#0e0a12', bottom: '#180c12',
      fog: '#07060a', fogDensity: 0.034,
      lamp: '#d94532', lampI: 2.3, lampP: [-1.0, 4.0, 2.2],
      dustColor: '#f0c4a0', dustColor2: '#58c4e8', dustCount: 130,
    });

    // 4 architectural photo-dossier plates arranged in a stepped power hierarchy
    const specs = [
      {
        tex: 'still_cctv_a', glyph: '壓', kicker: '01 · GATEKEEPER', name: '張姐',
        role: '百萬代言 / 三百萬違約金封口', accent: '#e04838',
        pos: [-3.55, 2.45, -2.0], rotY: 0.24,
      },
      {
        tex: 'still_arena_wide', glyph: '算', kicker: '02 · PREDATOR', name: '可可',
        role: '精算曖昧 / 私辦現金聚餐', accent: '#e8a854',
        pos: [-1.18, 1.98, -1.0], rotY: 0.08,
      },
      {
        tex: 'still_arena_bleacher', glyph: '塑', kicker: '03 · CREATOR', name: 'K 大',
        role: '造物主執念 / 頂替偶裝回收', accent: '#52c4e6',
        pos: [1.18, 2.18, -1.15], rotY: -0.08,
      },
      {
        tex: 'still_entrance', glyph: '迷', kicker: '04 · DECOY', name: '阿宅',
        role: '課金榜首 / 吸引保全替死鬼', accent: '#987ee8',
        pos: [3.55, 1.75, -0.4], rotY: -0.24,
      },
    ];

    const cards = specs.map((sp) => {
      const card = dossierPlate(ctx, W, sp.tex, {
        w: 2.05, h: 2.95,
        glyph: sp.glyph, kicker: sp.kicker, name: sp.name, role: sp.role, accent: sp.accent,
      });
      card.group.position.set(...sp.pos);
      card.group.rotation.y = sp.rotY;
      scene.add(card.group);
      return { card, baseY: sp.pos[1] };
    });

    // Ultra-fine darkroom red/cyan forensic sightlines connecting the complicity web
    const links = [
      [[-3.55, 3.85, -2.0], [-1.18, 3.38, -1.0], '#e04838'], // 壓 -> 算
      [[-1.18, 3.38, -1.0], [3.55, 3.15, -0.4], '#e8a854'],  // 算 -> 迷
      [[1.18, 3.58, -1.15], [-1.18, 3.38, -1.0], '#52c4e6'], // 塑 -> 算
      [[1.18, 3.58, -1.15], [3.55, 3.15, -0.4], '#52c4e6'],  // 塑 -> 迷
      [[-3.55, 3.85, -2.0], [1.18, 3.58, -1.15], '#e04838'], // 壓 <-> 塑 (黑函封口)
    ];
    const threads = links.map(([a, b, col]) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const len = va.distanceTo(vb);
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, len, 6),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending })
      );
      m.position.copy(va).add(vb).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      scene.add(m);
      return m;
    });

    // Subtle closed crimson floor arc locking the 4 dossiers together on beat 2
    const lockRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.65, 0.016, 8, 96),
      new THREE.MeshBasicMaterial({ color: PAL.crimson, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    lockRing.rotation.x = Math.PI / 2;
    lockRing.position.set(0, 0.04, -1.2);
    scene.add(lockRing);

    // Subtle deep-background contact strips
    const bgStrip = filmStrip(ctx, W, ['still_cctv_b', 'still_backstage', 'still_night_alley'], { w: 1.0 });
    bgStrip.position.set(-6.8, 2.3, -5.2);
    bgStrip.rotation.y = 0.35;
    scene.add(bgStrip);

    const camRig = rig(cam, [
      // b0: focus on left power axis 張姐「壓」+ 可可「算」
      { p: [-2.6, 2.25, 4.9], t: [-2.1, 2.15, -1.5], fov: 33 },
      // b1 HERO: glide right across K 大「塑」and 阿宅「迷」as counter-hunt activates
      { p: [2.2, 2.12, 4.8], t: [1.8, 2.02, -0.9], fov: 33, ease: 2.6 },
      // b2: elevated symmetrical master shot showing the closed complicity ring
      { p: [0.0, 3.25, 8.2], t: [0.0, 1.95, -1.2], fov: 36, ease: 2.3 },
      // b3: calm wide view into phone recap
      { p: [0.0, 2.35, 8.6], t: [0.0, 2.0, -1.2], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.12; },
    });

    const sh = shell(ctx, st, 'chain', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.0, E.io2);
        const b2 = s.k(2, 0, 1.8, E.io2);
        // K 大「塑」rises subtly to dominate the frame on Beat 1
        cards[2].card.group.position.y = cards[2].baseY + b1 * 0.24;
        threads.forEach((th, idx) => {
          const pulse = 0.65 + 0.35 * Math.sin(s.t * 2.6 + idx * 1.3);
          th.material.opacity = (idx < 2 ? 0.55 : 0.15 + 0.65 * b1) * pulse;
        });
        lockRing.material.opacity = 0.62 * b2 * (0.78 + 0.22 * Math.sin(s.t * 3.5));
        lockRing.scale.setScalar(1.05 - 0.05 * b2);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
