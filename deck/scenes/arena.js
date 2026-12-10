// 01 舞台與暗角 — 臺北體育館・紅館 日 (Route A 暗黑紙藝立體舞台：單張分格橘紅看台、柔邊聚光燈錐、400mm 重砲 K 大、可可與兩公尺棒球偶裝)
import * as THREE from 'three';
import { stage, E, clamp } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { rig, P3 } from './lib/kit.js';
import { paperWorld, paperMat, backdrop, card, scatter } from './lib/paper.js';
import { makeSilhouette, makeMascot, makeDust, mapleFloorTex } from './lib/noir.js';

const S = byId('arena');

export const arena = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, {
      sky: null, fov: 35, near: 0.05, far: 300,
      look: { exposure: 1.04, bloom: 0.65, threshold: 0.90, knee: 0.55, contrast: 1.16, saturation: 1.06, vignette: 0.54, grain: 0.042, halation: 0.42, warm: 0.06 },
    });
    const { scene, cam } = st;
    const W = paperWorld(scene, {
      key: '#ffd6a8', keyDir: [0.35, 0.72, 0.48], keyI: 2.1,
      sky: '#202638', ground: '#120a09', hemiI: 0.28,
      fog: '#11090c', density: 0.024,
      lamp: '#e05832', lampI: 3.0, lampR: 8.5, lampP: [0, 5.4, 2.0],
    });
    scene.add(backdrop(W, { top: '#050508', mid: '#140c10', bottom: '#231012', horizon: 0.14 }));

    // Textured paper-grain Taipei Gymnasium maple court floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 20),
      new THREE.MeshBasicMaterial({ map: mapleFloorTex() })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 2);
    scene.add(floor);

    // Dark stepped bleacher risers + instanced individual cut-paper orange-red seat backs (matching keyart)
    const riserA = paperMat(W, { color: '#1b1518', color2: '#120d10', solid: true, mottle: 2.2, rim: 0.25 });
    const riserB = paperMat(W, { color: '#141013', color2: '#0c090c', solid: true, mottle: 2.0 });
    const seatM = paperMat(W, { color: '#c44628', color2: '#9a2e18', trans: 0.08, inst: true, ic: true, mottle: 3.2, rim: 0.25 });
    const railM = paperMat(W, { color: '#1b161a', solid: true, gold: 0.35 });
    const goldRailM = paperMat(W, { color: '#c8a05a', gold: 0.85, solid: true });

    const seatCoords = [];
    for (let r = 0; r < 9; r++) {
      const y = 0.6 + r * 0.62;
      const z = -2.2 - r * 1.18;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(28, 0.58, 1.15), r % 2 === 0 ? riserA : riserB);
      deck.position.set(0, y - 0.29, z);
      scene.add(deck);
      for (let x = -11.5; x <= 11.5; x += 0.88) {
        if (Math.abs(x) > 1.3 && Math.abs(x) < 2.2) continue; // twin vertical aisle stairs
        if (r === 4 && Math.abs(x) < 0.7) continue; // leave central seat clear for K 大
        seatCoords.push({ x, y: y + 0.24, z: z - 0.34, r });
      }
    }

    const seats = scatter(
      new THREE.BoxGeometry(0.62, 0.44, 0.06),
      seatM,
      seatCoords.length,
      (i, R) => {
        const s = seatCoords[i];
        return {
          p: [s.x, s.y, s.z],
          r: [-0.08, (R() - 0.5) * 0.03, 0],
          s: [1, 0.96 + R() * 0.08, 1],
          c: i % 3 === 0 ? '#d25232' : i % 3 === 1 ? '#b83e22' : '#9c2d17',
        };
      },
      19
    );
    scene.add(seats);

    // Thin gold-trimmed aisle handrails
    for (const ax of [-1.75, 1.75]) {
      const hr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 10.8), goldRailM);
      hr.position.set(ax, 3.65, -6.9);
      hr.rotation.x = -0.48;
      scene.add(hr);
    }

    // Lowered dark court barrier with thin gold top rail
    const barrier = new THREE.Mesh(card([[-14, 0], [14, 0], [14, 0.72], [-14, 0.72]], 0.08), railM);
    barrier.position.set(0, 0, -1.55);
    scene.add(barrier);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(28, 0.04, 0.1), goldRailM);
    barTop.position.set(0, 0.74, -1.55);
    scene.add(barTop);

    // Overhead gymnasium cold-cyan strip beams
    const beamMat = new THREE.MeshBasicMaterial({ color: '#8ad8f0', transparent: true, opacity: 0.72 });
    for (const sx of [-6.8, -2.2, 2.2, 6.8]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.18), beamMat);
      b.position.set(sx, 8.2, -2.5);
      scene.add(b);
    }

    // K 大 seated dead-center in empty orange-red Section D negative space with 400mm telephoto cannon
    const kDa = makeSilhouette(W, { role: 'kda_cam', height: 1.78, telephoto: true, shadow: true });
    kDa.position.set(0, 3.08, -6.92);
    scene.add(kDa);

    // Coco on the sunlit foreground stage (Route A cut-paper standee)
    const coco = makeSilhouette(W, { role: 'coco', height: 1.66, kneeTape: true, shadow: true });
    coco.position.set(-1.35, 0, 2.25);
    coco.rotation.y = 0.22;
    scene.add(coco);

    // 2m rigid-smiling vintage-baseball mascot looming on the sideline (emerges on beat 2)
    const mascot = makeMascot(W, { scale: 1.0, glowRed: true, shadow: true });
    mascot.group.position.set(2.95, 0, 1.6);
    mascot.group.rotation.y = -0.58;
    scene.add(mascot.group);

    // Soft-edge volumetric spotlight cone (smooth fresnel + vertical fade, no hard trapezoid cut)
    const spotU = { uC: { value: new THREE.Color('#ff965a') }, uA: { value: 0.14 }, uCam: W.U.uCam };
    const spotMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: spotU,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `${P3}
        in vec3 position,normal; in vec2 uv;
        uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
        out vec3 vW,vN; out vec2 vUv;
        void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vUv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `${P3}
        in vec3 vW,vN; in vec2 vUv; out vec4 o;
        uniform vec3 uC,uCam; uniform float uA;
        void main(){
          vec3 V=normalize(uCam - vW);
          float edge=pow(abs(dot(normalize(vN), V)), 2.2);
          float vfade=smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.62, vUv.y);
          o=vec4(uC, edge * vfade * uA);
        }`,
    });
    const spot = new THREE.Mesh(new THREE.ConeGeometry(3.4, 8.6, 32, 1, true), spotMat);
    spot.position.set(-1.35, 4.3, 2.25);
    scene.add(spot);

    const dust = makeDust(scene, { color: '#ffd4a6', color2: '#e85b3a', count: 140 });

    const camRig = rig(cam, [
      { p: [-0.2, 2.15, 9.4], t: [-0.4, 1.65, -2.2], fov: 35 },
      { p: [0.22, 3.65, 1.6], t: [0.0, 3.95, -6.92], fov: 27, ease: 2.6 },
      { p: [4.0, 1.75, 5.4], t: [1.0, 1.45, 1.7], fov: 32, ease: 2.2 },
      { p: [0.0, 2.6, 8.6], t: [0.0, 2.2, -2.4], fov: 37, ease: 1.8 },
    ], {
      drift(s, P) { P.x += Math.sin(s.t * 0.22) * 0.13; P.y += Math.cos(s.t * 0.18) * 0.04; },
    });

    const sh = shell(ctx, st, 'arena', { scrimStrength: 0.58 });
    return {
      update(s) {
        W.tick(s, cam);
        if (dust.U) dust.U.uT.value = s.t;
        camRig(s);
        const b2 = s.k(2, 0, 2.0, E.io2);
        coco.rotation.y = 0.22 + Math.sin(s.t * 1.4) * 0.05 * (1 - b2 * 0.5);
        mascot.group.position.x = 2.95 - b2 * 1.05;
        mascot.head.rotation.z = -b2 * 0.16;
        mascot.redDot.visible = Math.sin(s.t * 3.5) > -0.3 || b2 > 0.2;
        spotU.uA.value = 0.14 * (1 - clamp(s.exit * 1.5));
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
