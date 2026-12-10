// 04 窄畫幅美學 — Route B 攝影與燈光情緒板（1.50:1 幽閉窄畫幅・FX3 + ZV-E1 雙機 S-Log3・300W vs PT4C 6500K）
import * as THREE from 'three';
import { E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, photoPlate, canvasTex, filmStrip, viewfinderFrame, PAL } from './lib/gallery.js';

const S = byId('frame');

// Sleek cinema technical spec plate for Dual-Cam FX3 + ZV-E1 & Lighting Color Contrast
function makeTechSlate() {
  const tex = canvasTex((g, w, h) => {
    g.fillStyle = '#0a0b10';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(82, 196, 230, 0.10)';
    g.lineWidth = 2;
    for (let x = 0; x <= w; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

    // Header
    g.fillStyle = '#52c4e6';
    g.fillRect(48, 44, 10, 44);
    g.fillStyle = '#e8c98a';
    g.font = '600 30px "JetBrainsMono", monospace';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('CAMERA & LIGHTING SPEC  ·  S-Log3 4K 24FPS', 74, 66);

    // Two side-by-side camera cards
    const cards = [
      { x: 52, title: 'A-CAM  SONY FX3', color: '#e0503c', lines: ['16-35 / 24-70 / 70-200 GM2', '常駐 Tiffen 1/8 黑柔焦', '4K 24fps S-Log3 · 1.50:1'] },
      { x: 620, title: 'B-CAM  SONY ZV-E1', color: '#52c4e6', lines: ['20-70mm F4 + Nisi VND', '同源 S-Log3 同步雙機直錄', '省一半轉機換鏡時間'] },
    ];
    for (const c of cards) {
      g.fillStyle = '#12131a';
      g.fillRect(c.x, 128, 528, 340);
      g.fillStyle = c.color;
      g.fillRect(c.x, 128, 528, 8);
      g.font = '700 38px "JetBrainsMono", monospace';
      g.fillText(c.title, c.x + 28, 182);
      g.fillStyle = '#ddd4ca';
      g.font = '500 32px "NotoSansTC", sans-serif';
      c.lines.forEach((ln, idx) => g.fillText('· ' + ln, c.x + 28, 256 + idx * 66));
    }

    // Bottom Kelvin contrast bar: 3200K / 5600K Key vs 6500K PT4C Cyan Edge
    g.fillStyle = '#12131a';
    g.fillRect(52, 504, 1096, 236);
    const barGrad = g.createLinearGradient(88, 0, 1112, 0);
    barGrad.addColorStop(0, '#ff9848');
    barGrad.addColorStop(0.45, '#f2e8dc');
    barGrad.addColorStop(1, '#48c8ee');
    g.fillStyle = barGrad;
    g.fillRect(88, 560, 1024, 18);

    g.fillStyle = '#ffb06a';
    g.font = '600 30px "NotoSansTC", sans-serif';
    g.fillText('300W 主光＋90cm 柔光箱（鎖骨汗珠順光）', 88, 636);
    g.fillStyle = '#68d8f8';
    g.textAlign = 'right';
    g.fillText('PT4C 6500K 冷青邊光（暗角生理壓迫）', 1112, 636);
    g.fillStyle = '#9e958e';
    g.textAlign = 'center';
    g.font = '500 28px "JetBrainsMono", monospace';
    g.fillText('NO CHEAP JUMP SCARES  ·  3–5s NEGATIVE SPACE LINGERING', w / 2, 704);
  }, 1200, 800);

  const grp = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(3.72, 2.52, 0.055),
    new THREE.MeshBasicMaterial({ color: '#111218' })
  );
  backing.position.z = -0.03;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({ map: tex }));
  const topLine = new THREE.Mesh(
    new THREE.BoxGeometry(3.72, 0.014, 0.01),
    new THREE.MeshBasicMaterial({ color: PAL.cyan })
  );
  topLine.position.set(0, 1.26, 0.005);
  grp.add(backing, face, topLine);
  return grp;
}

export const frame = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 34,
      top: '#03060c', mid: '#091420', bottom: '#141016',
      fog: '#070c12', fogDensity: 0.034,
      lamp: '#48c6e8', lampI: 2.8, lampP: [-2.0, 3.8, 1.8],
      dustColor: '#6ee0ff', dustColor2: '#ffd4a0', dustCount: 150,
    });

    // Center HERO plate: 2F Red-Door Corridor (DSC09191) graded in 6500K PT4C cold cyan with 1.50:1 viewfinder
    const pCorr = photoPlate(ctx, W, 'still_corridor', {
      w: 4.5, code: 'S14 · DSC09191', caption: '2F 紅門磨石子長廊・1.50:1 幽閉窄畫幅',
      accent: PAL.cyan, reticle: true,
    });
    pCorr.group.position.set(0, 2.15, -2.5);
    scene.add(pCorr.group);

    // Floating 1.50:1 golden viewfinder frame hovering in foreground depth
    const vf = viewfinderFrame(4.74, 3.16, PAL.amber);
    vf.position.set(0, 2.22, -1.75);
    scene.add(vf);

    // Left physical PT4C glowing 6500K tube light rod + right warm 300W amber accent bar
    const pt4c = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 2.6, 10),
      new THREE.MeshBasicMaterial({ color: '#6ee2ff' })
    );
    pt4c.position.set(-2.75, 2.15, -1.9);
    scene.add(pt4c);
    const keyBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 2.6, 10),
      new THREE.MeshBasicMaterial({ color: '#ffae66' })
    );
    keyBar.position.set(2.75, 2.15, -1.9);
    scene.add(keyBar);

    // Beat 1: Left editorial tech spec plate (FX3 + ZV-E1 & 300W vs PT4C)
    const techSlate = makeTechSlate();
    techSlate.position.set(-4.65, 2.05, -1.15);
    techSlate.rotation.y = 0.30;
    scene.add(techSlate);

    // Beat 2: Right negative-space darkroom still (3-second lingering dread & 15 deg shoulder adjustment)
    const pLinger = photoPlate(ctx, W, 'still_darkroom_a', {
      w: 3.6, code: 'S14-4 · 負空間三秒定格', caption: '捏肩微調 15 度對準頂光・水泥樁零彈跳',
      accent: PAL.crimson,
    });
    pLinger.group.position.set(4.55, 2.05, -1.15);
    pLinger.group.rotation.y = -0.30;
    scene.add(pLinger);

    // Deep background 35mm filmstrip accent
    const stripR = filmStrip(ctx, W, ['still_corridor', 'still_cctv_b', 'still_darkroom_b'], { w: 1.0 });
    stripR.position.set(7.5, 2.4, -5.2);
    stripR.rotation.y = -0.38;
    scene.add(stripR);

    const camRig = rig(cam, [
      // b0: straight push through 1.50:1 viewfinder onto 2F corridor DSC09191
      { p: [0.0, 2.18, 3.6], t: [0.0, 2.15, -2.5], fov: 33 },
      // b1 HERO: glide left to FX3 + ZV-E1 dual-cam & Kelvin contrast slate while keeping PT4C tube in frame
      { p: [-3.4, 2.10, 3.8], t: [-4.2, 2.05, -1.2], fov: 33, ease: 2.6 },
      // b2: slow ominous track right onto darkroom negative-space lingering plate
      { p: [3.2, 2.08, 3.6], t: [4.25, 2.05, -1.2], fov: 32, ease: 2.4 },
      // b3: wide pullback for phone recap slide
      { p: [0.0, 2.35, 8.0], t: [0.0, 2.0, -2.0], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.1; },
    });

    const sh = shell(ctx, st, 'frame', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b0 = s.k(0, 0.2, 4.5, E.io2);
        vf.position.z = -1.75 + b0 * 0.32;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
