// 03 子母道具 — Route B 暗房物證情緒板（#23 定位胸章・S3 騎樓棄偶・S8/S9 單一頭套零漏洞閉環）
import * as THREE from 'three';
import { E } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { createDarkroom, photoPlate, canvasTex, filmStrip, PAL } from './lib/gallery.js';

const S = byId('pin');

// Minimalist A24 forensic evidence lightbox plate for the #23 magnetic pin & reverse micro-tracker
function makeEvidencePlate(ctx) {
  const tex = canvasTex((g, w, h) => {
    g.fillStyle = '#0b0a0f';
    g.fillRect(0, 0, w, h);
    // Subtle darkroom forensic measurement grid
    g.strokeStyle = 'rgba(232, 201, 138, 0.08)';
    g.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

    // Left diagram: Front of #23 rhinestone magnetic badge
    const lx = w * 0.30, cy = h * 0.46, r = 175;
    const grd = g.createRadialGradient(lx - 40, cy - 45, 20, lx, cy, r);
    grd.addColorStop(0, '#fff0cc');
    grd.addColorStop(0.45, '#d98f46');
    grd.addColorStop(0.85, '#9e361e');
    grd.addColorStop(1, '#3d100a');
    g.fillStyle = grd;
    g.beginPath(); g.arc(lx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f5e6c8'; g.lineWidth = 6; g.stroke();
    // Subtle rhinestone rim glints
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      g.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffe2a6';
      g.beginPath(); g.arc(lx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16), 5, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#120a09';
    g.font = '900 132px "NotoSerifTC", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('#23', lx, cy + 8);

    // Center forensic arrow
    g.strokeStyle = 'rgba(232, 201, 138, 0.55)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(w * 0.47, cy); g.lineTo(w * 0.53, cy); g.stroke();
    g.fillStyle = '#e8c98a';
    g.font = '500 26px "JetBrainsMono", monospace';
    g.fillText('REVERSE', w * 0.50, cy - 22);

    // Right diagram: Reverse side revealing hidden white 1.5cm micro-tracker & crimson signal rings
    const rx = w * 0.70;
    g.fillStyle = '#1b1a20';
    g.beginPath(); g.arc(rx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#4e4b56'; g.lineWidth = 6; g.stroke();
    // Signal rings
    for (const sr of [105, 138, 168]) {
      g.strokeStyle = 'rgba(232, 54, 42, 0.36)';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(rx, cy, sr, 0, Math.PI * 2); g.stroke();
    }
    // White micro-tracker disc glued to back
    g.fillStyle = '#ece6dc';
    g.beginPath(); g.arc(rx, cy, 78, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#bdb4a6'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#ff3224';
    g.beginPath(); g.arc(rx, cy, 12, 0, Math.PI * 2); g.fill();

    // Header & Footer editorial specs
    g.fillStyle = '#d94532';
    g.fillRect(48, 44, 10, 44);
    g.fillStyle = '#e8c98a';
    g.font = '600 32px "JetBrainsMono", monospace';
    g.textAlign = 'left';
    g.fillText('PROP EVIDENCE 01  ·  #23 MAGNETIC BADGE', 76, 68);

    g.fillStyle = '#cfc6bc';
    g.font = '500 32px "NotoSansTC", sans-serif';
    g.textAlign = 'center';
    g.fillText('正面：水鑽磁吸胸章（扣上托特包）', lx, h - 78);
    g.fillStyle = '#f28270';
    g.fillText('背面：1.5cm 白色微型定位器貼片', rx, h - 78);
  }, 1200, 800);

  const grp = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(3.84, 2.6, 0.055),
    new THREE.MeshBasicMaterial({ color: '#141218' })
  );
  backing.position.z = -0.03;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 2.48), new THREE.MeshBasicMaterial({ map: tex }));
  const topLine = new THREE.Mesh(
    new THREE.BoxGeometry(3.84, 0.015, 0.01),
    new THREE.MeshBasicMaterial({ color: PAL.crimson })
  );
  topLine.position.set(0, 1.3, 0.005);
  grp.add(backing, face, topLine);

  // Live pulsing crimson radar ring hovering just above the reverse tracker
  const radar = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.20, 48),
    new THREE.MeshBasicMaterial({ color: '#ff3426', transparent: true, opacity: 0.8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  );
  radar.position.set(0.74, 0.1, 0.018);
  grp.add(radar);

  return { group: grp, radar };
}

export const pin = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const { st, scene, cam, W, dust } = createDarkroom(ctx, {
      fov: 34,
      top: '#04060b', mid: '#0a121c', bottom: '#151015',
      fog: '#070a10', fogDensity: 0.034,
      lamp: '#48b8d8', lampI: 2.5, lampP: [-1.5, 3.8, 2.2],
      dustColor: '#78d8f8', dustColor2: '#f2a458', dustCount: 140,
    });

    // Beat 0: Left forensic diagram plate for the #23 magnetic tracker badge
    const evPin = makeEvidencePlate(ctx);
    evPin.group.position.set(-4.15, 2.05, -1.2);
    evPin.group.rotation.y = 0.26;
    scene.add(evPin.group);

    // Beat 1 HERO: Center real-photo night alley / convenience store arcade plate (S3 騎樓棄偶 + 暗柱目睹)
    const pAlley = photoPlate(ctx, W, 'still_night_alley', {
      w: 4.35, code: 'S3 · 超商騎樓', caption: '冰美式浸染娃娃丟棄・20 公尺暗柱目睹全程',
      accent: PAL.amber, reticle: true,
    });
    pAlley.group.position.set(0.0, 2.15, -2.4);
    scene.add(pAlley.group);

    // Floating physical 4x6 honeycomb print hovering off lower-right corner of center plate as foreshadowing
    const pPrint = photoPlate(ctx, W, 'still_honeycomb', {
      w: 1.55, code: '', caption: '', accent: PAL.crimson, reflect: false, frame: false,
    });
    pPrint.group.position.set(1.75, 1.05, -1.55);
    pPrint.group.rotation.set(-0.08, -0.22, -0.06);
    scene.add(pPrint.group);

    // Beat 2: Right backstage corridor + single-mascot-head loop plates (S8 貨運鐵架 / S9 單一頭套閉環)
    const pBack = photoPlate(ctx, W, 'still_backstage', {
      w: 3.45, code: 'S8 · 貨運鐵架通道', caption: '免貼照臨時證扔籃・單一頭套零漏洞閉環',
      accent: PAL.cyan,
    });
    pBack.group.position.set(4.1, 2.15, -1.25);
    pBack.group.rotation.y = -0.26;
    scene.add(pBack.group);

    const pDark = photoPlate(ctx, W, 'still_darkroom_b', {
      w: 2.15, code: 'S9 · 頂替完成', caption: '白毛巾與消毒噴霧',
      accent: PAL.crimson, reflect: false,
    });
    pDark.group.position.set(5.45, 1.35, -0.15);
    pDark.group.rotation.y = -0.42;
    scene.add(pDark.group);

    // Background 35mm filmstrip accent
    const stripL = filmStrip(ctx, W, ['still_entrance', 'still_night_alley', 'still_backstage'], { w: 0.95 });
    stripL.position.set(-7.2, 2.3, -4.8);
    stripL.rotation.y = 0.4;
    scene.add(stripL);

    const camRig = rig(cam, [
      // b0: close inspection of #23 forensic evidence diagram
      { p: [-3.2, 2.08, 3.8], t: [-3.9, 2.05, -1.2], fov: 33 },
      // b1 HERO: dolly across to S3 night alley + honeycomb foreshadowing print
      { p: [0.1, 2.12, 3.2], t: [0.05, 2.05, -2.35], fov: 32, ease: 2.6 },
      // b2: glide right to S8/S9 backstage single-mascot closed loop
      { p: [3.2, 2.02, 3.8], t: [4.25, 1.92, -1.0], fov: 33, ease: 2.3 },
      // b3: pull back over entire evidence arc
      { p: [0.0, 2.35, 7.8], t: [0.0, 1.95, -1.8], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.25) * 0.1; },
    });

    const sh = shell(ctx, st, 'pin', { scrimStrength: 0.56 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        // Live expanding crimson radar pulse over the #23 reverse tracker
        const ph = (s.t * 0.75) % 1;
        evPin.radar.scale.setScalar(0.6 + ph * 2.1);
        evPin.radar.material.opacity = (1 - ph) * 0.85;
        // Subtle float on the 4x6 honeycomb preview card
        pPrint.group.position.y = 1.05 + Math.sin(s.t * 1.1) * 0.035;
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
