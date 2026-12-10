// 05 零特效實拍 — Route B 兩日拆場實勘牆與零特效實作情緒板（10+7 場・監視器牆・網孔實拍・674 字對白）
import * as THREE from 'three';
import { E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, photoPlate, canvasTex, PAL } from './lib/gallery.js';

const S = byId('practical');

// Editorial production KPI board: 674 字對白 / 0 VFX / 0 臨演 / NT$30,000
function makeBudgetBoard() {
  const tex = canvasTex((g, w, h) => {
    g.fillStyle = '#0c0b10';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(232, 201, 138, 0.08)';
    g.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }

    g.fillStyle = '#e8b97c';
    g.fillRect(48, 44, 10, 44);
    g.font = '600 30px "JetBrainsMono", monospace';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('PRODUCTION PACK v9  ·  ZERO-VFX CONTROL', 74, 66);

    const kpis = [
      { big: '674 字', sub: '對白瘦身 -46.2%（原 1,252 字）', col: '#f5eee4', y: 205 },
      { big: '0 VFX', sub: '全實拍：預裂罩・預錄螢幕・碎膜機・網孔印照', col: '#52c4e6', y: 390 },
      { big: 'NT$30,000', sub: '2 日殺青（Day 1 紅館 10 場 / Day 2 室內夜 7 場）', col: '#e0503c', y: 575 },
    ];
    for (const k of kpis) {
      g.fillStyle = '#141219';
      g.fillRect(52, k.y - 68, w - 104, 148);
      g.fillStyle = k.col;
      g.fillRect(52, k.y - 68, 10, 148);
      g.font = '900 76px "JetBrainsMono", monospace';
      g.textAlign = 'left';
      g.fillText(k.big, 92, k.y - 6);
      g.fillStyle = '#cfc6bc';
      g.font = '500 32px "NotoSansTC", sans-serif';
      g.fillText(k.sub, 92, k.y + 46);
    }

    g.fillStyle = '#9e958e';
    g.font = '500 26px "NotoSansTC", sans-serif';
    g.textAlign = 'center';
    g.fillText('文大器材室免費借腳架／燈腳／延長線／ZOOM H8　·　Day 2 退租對講機省 NT$850', w / 2, 738);
  }, 1200, 800);

  const grp = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(3.84, 2.6, 0.055),
    new THREE.MeshBasicMaterial({ color: '#121017' })
  );
  backing.position.z = -0.03;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 2.48), new THREE.MeshBasicMaterial({ map: tex }));
  const topLine = new THREE.Mesh(
    new THREE.BoxGeometry(3.84, 0.015, 0.01),
    new THREE.MeshBasicMaterial({ color: PAL.amber })
  );
  topLine.position.set(0, 1.3, 0.005);
  grp.add(backing, face, topLine);
  return grp;
}

export const practical = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 34,
      top: '#05060b', mid: '#0d121c', bottom: '#181014',
      fog: '#08090e', fogDensity: 0.034,
      lamp: '#e88a48', lampI: 2.5, lampP: [-1.2, 4.0, 2.0],
      dustColor: '#ffd4a6', dustColor2: '#58c8e8', dustCount: 140,
    });

    // Beat 0 (Left): Balanced 2-Day Location Scouting Pair (Day 1 Taipei Gym + Day 2 Fangjingmu Studio)
    const pDay1 = photoPlate(ctx, W, 'still_arena_wide', {
      w: 3.15, code: 'DAY 1 · 紅館 10 場', caption: '08:00–18:45 專場殺青',
      accent: PAL.crimson,
    });
    pDay1.group.position.set(-5.3, 2.25, -1.65);
    pDay1.group.rotation.y = 0.34;
    scene.add(pDay1.group);

    const pDay2 = photoPlate(ctx, W, 'still_studio_warm', {
      w: 3.15, code: 'DAY 2 · 方景木＋夜戲 7 場', caption: '棚景・文大會議室・騎樓',
      accent: PAL.cyan,
    });
    pDay2.group.position.set(-2.35, 1.85, -0.55);
    pDay2.group.rotation.y = 0.16;
    scene.add(pDay2.group);

    // Beat 1 HERO (Center): Real Taipei Gym CCTV Monitor Wall (DSC09187 VIDEO LOSS) + Floating Real 4x6 Honeycomb Print
    const pCctv = photoPlate(ctx, W, 'still_cctv_a', {
      w: 4.35, code: 'S13 · DSC09187 實拍', caption: '零特效監視器牆・CH06–08 VIDEO LOSS',
      accent: PAL.cyan, reticle: true,
    });
    pCctv.group.position.set(1.2, 2.18, -2.55);
    scene.add(pCctv.group);

    const pPrint = photoPlate(ctx, W, 'still_honeycomb', {
      w: 1.95, code: '4x6 頭套網孔沖印', caption: '免合成實拍道具',
      accent: PAL.crimson, reflect: false,
    });
    pPrint.group.position.set(2.85, 1.28, -1.35);
    pPrint.group.rotation.set(-0.06, -0.18, -0.04);
    scene.add(pPrint.group);

    // Beat 2 (Right): 674 字對白 / 0 VFX / NT$30,000 Editorial Production Control Board
    const budgetBoard = makeBudgetBoard();
    budgetBoard.position.set(5.45, 2.08, -1.2);
    budgetBoard.rotation.y = -0.32;
    scene.add(budgetBoard);

    const camRig = rig(cam, [
      // b0: Day 1 Arena & Day 2 Studio location pair
      { p: [-3.4, 2.15, 4.4], t: [-3.6, 2.02, -1.1], fov: 35 },
      // b1 HERO: Push into real DSC09187 CCTV wall & foreground 4x6 honeycomb stealth print
      { p: [1.55, 2.08, 3.25], t: [1.55, 1.96, -2.2], fov: 32, ease: 2.6 },
      // b2: Track right onto 674-word / 0-VFX / NT$30,000 KPI production control slate
      { p: [4.1, 2.10, 3.8], t: [5.15, 2.08, -1.2], fov: 32, ease: 2.3 },
      // b3: Wide pullback over entire production darkroom
      { p: [0.4, 2.45, 8.8], t: [0.4, 2.0, -1.6], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.24) * 0.1; },
    });

    const sh = shell(ctx, st, 'practical', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 2.2, E.io2);
        pPrint.group.position.y = 1.28 + Math.sin(s.t * 1.0) * 0.03 + b1 * 0.08;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
