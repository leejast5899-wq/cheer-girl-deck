// 08 美術提案 — K 大房間：應援暖色燈串、紅線搖曳拍立得牆、幽藍螢幕掃描與逐顆熄燈凝視 (P.18)
import * as THREE from 'three';
import { stage, E, clamp, lerp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig } from './lib/kit.js';
import { paperWorld, paperMat, backdrop } from './lib/paper.js';
import {
  makeFrameCard, makeSilhouette, makeDust, darkWallTex, signTex,
  makeFairyLights, makePolaroid, lerpHex,
} from './lib/noir.js';

const S = byId('art');

export const art = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 34, near: 0.04, far: 250,
      look: { exposure: 0.96, bloom: 0.80, threshold: 0.84, knee: 0.58, contrast: 1.2, saturation: 1.06, vignette: 0.64, grain: 0.048, halation: 0.48 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#66c6e8', keyDir: [0.15, 0.45, 0.85], keyI: 1.35,
      sky: '#0c1c2c', ground: '#050508', hemiI: 0.2,
      fog: '#060810', density: 0.042,
      lamp: '#48c6e8', lampI: 3.4, lampR: 5.5, lampP: [0, 1.4, -0.5],
    });
    scene.add(backdrop(W, { top: '#020306', mid: '#060b14', bottom: '#0c0d16', horizon: 0.1 }));

    const wallTex = darkWallTex();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshBasicMaterial({ map: wallTex }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const wallM = paperMat(W, { color: '#101218', color2: '#090a0e', solid: true, mottle: 2.2 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 0.1), wallM);
    backWall.position.set(0, 2.4, -2.5);
    scene.add(backWall);

    // K 大's bedroom desk + glowing eerie cyan PC monitor casting 《藍色恐懼》 illumination
    const deskM = paperMat(W, { color: '#1b1a20', color2: '#111015', solid: true, gold: 0.18 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.78, 0.95), deskM);
    desk.position.set(0, 0.39, -1.75);
    scene.add(desk);

    const monTex = signTex((g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#0f3a58'); gr.addColorStop(0.5, '#3cc4eb'); gr.addColorStop(1, '#123e5c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 48px "JetBrainsMono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('COCO ARCHIVE · 應援收藏庫', w / 2, h / 2);
    }, 512, 320);
    const monitor = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), new THREE.MeshBasicMaterial({ map: monTex }));
    monitor.position.set(0, 1.22, -1.92);
    scene.add(monitor);
    const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.68, 0.04), deskM);
    monFrame.position.set(0, 1.22, -1.95);
    scene.add(monFrame);

    // Animated eerie cyan CRT scanline bar + soft monitor projection glow cone
    const monScanMat = new THREE.MeshBasicMaterial({
      color: '#9eeeff', transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const monScan = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.055), monScanMat);
    monScan.position.set(0, 1.22, -1.90);
    scene.add(monScan);

    // Draped warm idol shrine fairy lights across the upper back wall (click off bulb-by-bulb on Beat 2!)
    const fairyTop = makeFairyLights(
      [[-4.8, 4.15, -2.36], [-2.4, 3.72, -2.36], [0, 3.98, -2.36], [2.4, 3.72, -2.36], [4.8, 4.15, -2.36]],
      { color: '#ffd48a' }
    );
    const fairySide = makeFairyLights(
      [[-4.7, 3.3, -2.32], [-3.8, 2.95, -2.32], [-2.5, 3.18, -2.32]],
      { color: '#ffae66' }
    );
    scene.add(fairyTop.group, fairySide.group);

    // Red obsession cord strung across the wall holding 5 gently swaying stealth Polaroids of Coco
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.4, 1.98, -2.34),
      new THREE.Vector3(-2.1, 1.72, -2.34),
      new THREE.Vector3(0.0, 1.84, -2.34),
      new THREE.Vector3(2.1, 1.72, -2.34),
      new THREE.Vector3(4.4, 1.98, -2.34),
    ]);
    const redCord = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 40, 0.007, 5, false),
      new THREE.MeshBasicMaterial({ color: '#d9382a' })
    );
    scene.add(redCord);

    const wallSnaps = [
      { key: 'kn_cast_coco_0', u: 0.14, lbl: '舞台 01' },
      { key: 'kn_cast_coco_1', u: 0.30, lbl: '近拍 02' },
      { key: 'kn_fitting_0', u: 0.50, lbl: '#23 應援' },
      { key: 'kn_makeup_1', u: 0.70, lbl: '笑容 04' },
      { key: 'kn_art_1', u: 0.86, lbl: '私藏 05' },
    ].map((item, i) => {
      const p = makePolaroid(ctx, item.key, { w: 0.44, label: item.lbl });
      const pt = cordCurve.getPoint(item.u);
      p.group.position.set(pt.x, pt.y - 0.24, pt.z + 0.03);
      scene.add(p.group);
      return { p, phase: i * 1.15 };
    });

    // Hanging cheerleading towels on left wall + shelf of collectibles
    const towelM1 = paperMat(W, { color: '#d95432', color2: '#b0381e', solid: true, gold: 0.4 });
    const towelM2 = paperMat(W, { color: '#e8b97c', color2: '#c48d4a', solid: true, gold: 0.4 });
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.03), towelM1); t1.position.set(-3.4, 2.75, -2.42);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.03), towelM2); t2.position.set(-3.4, 2.15, -2.42);
    scene.add(t1, t2);

    // Slide 18 Real Keynote Art-Direction References mounted on the room walls (darkroom cyan-tinted & cleanly spaced)
    const a2 = makeFrameCard(ctx, W, 'kn_art_2', {
      h: 1.65, title: '美術空間：週邊滿牆包圍', sub: '海報、應援毛巾與燈串佈置', accent: '#58c0e6',
      tint: '#d4e6f4', vignette: 0.38,
    });
    a2.group.position.set(0, 2.98, -2.35);
    scene.add(a2.group);

    const a0 = makeFrameCard(ctx, W, 'kn_art_0', {
      h: 1.65, title: '收藏小物：應援抱枕', sub: '「花錢支持」具象化成房間陳設', accent: '#ff9852',
      tint: '#dce6ee', vignette: 0.36,
    });
    a0.group.position.set(-3.1, 1.52, -1.35);
    a0.group.rotation.y = 0.34;
    scene.add(a0.group);

    const a1 = makeFrameCard(ctx, W, 'kn_art_1', {
      h: 1.65, title: '收藏物件：寫真小卡與海報', sub: '甜美笑容在幽藍暗室中凝視', accent: '#e8b97c',
      tint: '#d6e6f2', vignette: 0.36,
    });
    a1.group.position.set(3.1, 1.62, -1.35);
    a1.group.rotation.y = -0.34;
    scene.add(a1.group);

    // K 大 (no camera) standing in the eerie cyan glow beside his shrine desk — slowly turns toward viewer as lights go out!
    const kDa = makeSilhouette(W, { role: 'kda', height: 1.66, shadow: true });
    kDa.position.set(1.25, 0, -0.75);
    kDa.rotation.y = -0.68;
    scene.add(kDa);

    // Subtle crimson breathing recording LED on the PC desk tower as room plunges into darkness
    const deskLedMat = new THREE.MeshBasicMaterial({ color: '#ff3426', transparent: true, opacity: 0.3 });
    const deskLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), deskLedMat);
    deskLed.position.set(0.95, 0.84, -1.55);
    scene.add(deskLed);

    const dust = makeDust(scene, { color: '#58c0e6', color2: '#ffd2a2', count: 120, box: [10, 4.5, 7] });

    const camRig = rig(cam, [
      { p: [0.0, 1.85, 4.2], t: [0.0, 1.8, -1.9], fov: 35 },
      { p: [-1.8, 1.75, 2.8], t: [-1.2, 1.75, -1.8], fov: 34, ease: 2.4 },
      { p: [1.5, 1.65, 2.35], t: [0.65, 1.42, -1.2], fov: 31, ease: 2.3 },
      { p: [0.0, 2.0, 5.2], t: [0.0, 1.75, -1.8], fov: 36, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.26) * 0.08; },
    });

    const sh = shell(ctx, st, 'art', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b1 = s.k(1, 0, 1.8, E.io2);
        const b2 = s.k(2, 0, 2.4, E.io2);
        const b3 = s.k(3, 0, 0.8, E.out2);
        const darkOut = b2 * (1 - b3);

        a2.focus(Math.max(1 - b1, 0.45 * (1 - darkOut * 0.4)), { dimMin: 0.38 });
        a0.focus(b1 * (1 - b2 * 0.55), { dimMin: 0.38 });
        a1.focus(b2, { dimMin: 0.38 });

        // Beat 0-1: Warm fairy lights twinkle over the merch shrine; Beat 2: click off bulb-by-bulb into cyan darkness!
        const litRatio = 1 - darkOut * 1.05;
        fairyTop.update(s.t, litRatio);
        fairySide.update(s.t + 1.2, litRatio);

        // Swaying Polaroids hung along the red obsession cord
        wallSnaps.forEach((ws) => {
          ws.p.group.rotation.z = Math.sin(s.t * 1.35 + ws.phase) * 0.065;
          ws.p.setOpacity(1 - darkOut * 0.45);
        });

        // CRT cyan monitor scanline sweeps vertically & pulses eerie cold light across the dark room
        monScan.position.y = 0.94 + ((s.t * 0.72) % 1) * 0.56;
        monScanMat.opacity = (0.35 + 0.35 * darkOut) * (0.8 + 0.2 * Math.sin(s.t * 11.0));
        deskLedMat.opacity = 0.25 + 0.75 * darkOut * (0.5 + 0.5 * Math.sin(s.t * 5.5));

        // Room light smoothly plunges from warm shrine lights -> cold cyan CRT glow only
        W.set({
          key: lerpHex('#8cc8e6', '#2886b4', darkOut),
          keyI: lerp(1.45, 0.42, darkOut),
          lamp: lerpHex('#66c6e8', '#2cbcf0', darkOut),
          lampI: lerp(3.4, 2.2, darkOut) + Math.sin(s.t * 6.5) * (0.14 + darkOut * 0.2),
        });

        // Beat 2: K 大 slowly steps forward and turns his head/body toward the viewer in the eerie blue glow
        kDa.rotation.y = lerp(-0.68, -0.08, darkOut);
        kDa.position.set(lerp(1.25, 1.02, darkOut), 0, lerp(-0.75, -0.32, darkOut));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
