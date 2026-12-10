// Shared Route A 3D props, paper-grain textures, dust particles & AI cut-paper standees for 《樂天，女孩》 (Cheer, Girl).
import * as THREE from 'three';
import { NOISE } from '@engine/engine/glsl.js';
import { makeParticles } from '@engine/world/world.js';
import { P3 } from './kit.js';
import { CAST } from './cast.js';
import { paperMat, PAPER_GLSL, assetTex, blob } from './paper.js';

// High-DPI mipmapped canvas texture painted cleanly onto 3D props & editorial slates
export function signTex(drawFn, w = 1024, h = 1024) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Subtle 35mm floating dust motes catching stadium spots & vanity bulbs
export function makeDust(scene, {
  count = 130,
  box = [16, 6.0, 12],
  center = [0, 2.6, -1.2],
  size = [0.02, 0.05],
  color = '#ffd2a2',
  color2 = '#5ecce8',
  intensity = 2.0,
  drift = [0.05, 0.03, 0.02],
} = {}) {
  const p = makeParticles({
    count, box, center, size, color, color2, intensity, drift,
    twinkle: 0.7, additive: true, seed: 23,
  });
  scene.add(p.mesh);
  return p;
}

// Taipei Gymnasium maple court floor texture with subtle warm-dark paper wood planks
export function mapleFloorTex() {
  return signTex((g, w, h) => {
    g.fillStyle = '#241711';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      const y = (i / 64) * h;
      g.fillStyle = i % 2 === 0 ? 'rgba(224, 132, 76, 0.045)' : 'rgba(8, 5, 4, 0.14)';
      g.fillRect(0, y, w, h / 64);
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.fillRect(0, y, w, 1.5);
    }
    const rg = g.createRadialGradient(w * 0.45, h * 0.56, 40, w * 0.45, h * 0.56, w * 0.48);
    rg.addColorStop(0, 'rgba(255, 165, 96, 0.14)');
    rg.addColorStop(0.55, 'rgba(180, 62, 34, 0.05)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(228, 102, 64, 0.48)';
    g.lineWidth = 8;
    g.strokeRect(72, 72, w - 144, h - 144);
    g.beginPath();
    g.arc(w / 2, h / 2, 185, 0, Math.PI * 2);
    g.stroke();
  }, 1024, 1024);
}

// Rain-slicked late-night arcade pavement texture with cold-cyan & sodium reflections
export function wetTileTex() {
  return signTex((g, w, h) => {
    g.fillStyle = '#101218';
    g.fillRect(0, 0, w, h);
    const cell = 64;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        const shade = ((x * 7 + y * 13) % 19) / 19;
        g.fillStyle = `rgba(38, 44, 58, ${0.12 + shade * 0.14})`;
        g.fillRect(x + 2, y + 2, cell - 4, cell - 4);
      }
    }
    const cyan = g.createRadialGradient(w * 0.25, h * 0.45, 20, w * 0.25, h * 0.45, w * 0.36);
    cyan.addColorStop(0, 'rgba(72, 198, 232, 0.24)');
    cyan.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = cyan; g.fillRect(0, 0, w, h);
    const warm = g.createRadialGradient(w * 0.72, h * 0.58, 15, w * 0.72, h * 0.58, w * 0.3);
    warm.addColorStop(0, 'rgba(255, 146, 72, 0.18)');
    warm.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = warm; g.fillRect(0, 0, w, h);
  }, 1024, 1024);
}

// Moody obsidian matte cardstock texture for darkroom & dressing room walls
export function darkWallTex() {
  return signTex((g, w, h) => {
    g.fillStyle = '#09080c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = (i * 197) % w;
      const y = (i * 313) % h;
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.22)';
      g.fillRect(x, y, 24, 2);
    }
    const vig = g.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.56);
    vig.addColorStop(0, 'rgba(255, 224, 178, 0.06)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    g.fillStyle = vig; g.fillRect(0, 0, w, h);
  }, 1024, 1024);
}

const STANDEE_VERT = `${P3}
in vec3 position,normal; in vec2 uv;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 vW,vN,vL; out vec2 vUv;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vL=position; vUv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;

// Route A double-sided paper-craft cutout standee: linearised sRGB texture + subtle paper fibre + dark cut edge
export function noirStandee(W, key, { h = 1.75, aspect = 0.5, yOffset = 0, trans = 0.14, backDark = 0.24, selfLit = 0.34, shadow = false } = {}) {
  const w = h * aspect;
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(0, h / 2 + yOffset, 0);
  const tex = assetTex(key);
  const u = { ...W.U, uTex: { value: tex }, uTrans: { value: trans }, uBackDark: { value: backDark }, uSelfLit: { value: selfLit } };
  const frag = (back) => `${P3} in vec3 vW,vN,vL; in vec2 vUv; out vec4 o; ${NOISE} ${PAPER_GLSL}
    uniform sampler2D uTex; uniform float uTrans,uBackDark,uSelfLit;
    void main(){
      vec2 uv=vec2(${back ? '1.-vUv.x' : 'vUv.x'}, vUv.y);
      vec4 t=texture(uTex,uv);
      if(t.a<.42) discard;
      float rim=smoothstep(.42,.9,t.a);
      vec3 base=t.rgb;
      vec3 alb=${back ? 'base*uBackDark' : 'base'};
      alb*=1.+(fiber(vL.xy*.8)-.5)*.08;
      alb=mix(vec3(.09,.07,.08),alb,rim);
      vec3 c=paperShade(alb,normalize(vN),vW,uTrans)+alb*uSelfLit;
      o=vec4(fogit(c,vW),1.);
    }`;
  const mk = (back) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, side: back ? THREE.BackSide : THREE.FrontSide,
    vertexShader: STANDEE_VERT, fragmentShader: frag(back),
  });
  const G = new THREE.Group();
  const front = new THREE.Mesh(geo, mk(false));
  const back = new THREE.Mesh(geo, mk(true));
  G.add(front, back);
  if (shadow) G.add(blob(w * 0.56, 0.52));
  return { group: G, front, back, w, h };
}

// Reusable 2-meter black-windbreaker mascot cutout with independent 15°-tilting vintage baseball head
export function makeMascot(W, { scale = 1, glowRed = true, shadow = false } = {}) {
  const grp = new THREE.Group();

  const bodyCard = noirStandee(W, 'cast_mascot_body', {
    h: 1.62, aspect: CAST.cast_mascot_body || 0.5033, backDark: 0.22, selfLit: 0.32, shadow,
  });
  grp.add(bodyCard.group);

  // Arm pivot placeholders for subtle choreographed movement
  const leftArm = new THREE.Group(); leftArm.position.set(-0.36, 1.38, 0.02);
  const rightArm = new THREE.Group(); rightArm.position.set(0.36, 1.38, 0.02);
  grp.add(leftArm, rightArm);

  // Independent head pivot right on the black turtleneck collar
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 1.56, 0.03);
  const headCard = noirStandee(W, 'cast_mascot_head', {
    h: 0.66, aspect: CAST.cast_mascot_head || 0.9457, yOffset: -0.06, backDark: 0.18, selfLit: 0.36,
  });
  headGrp.add(headCard.group);

  // Subtle pulsing crimson lens pinpoint inside honeycomb mouth mesh
  const redDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 10),
    new THREE.MeshBasicMaterial({ color: glowRed ? '#ff3628' : '#111111' })
  );
  redDot.position.set(0.055, 0.17, 0.025);
  headGrp.add(redDot);

  grp.add(headGrp);
  grp.scale.setScalar(scale);
  return { group: grp, head: headGrp, leftArm, rightArm, redDot };
}

// Reusable Route A character standee (Coco / K 大 with 400mm cannon / K 大 stalking)
export function makeSilhouette(W, { height = 1.65, kneeTape = false, telephoto = false, role = null, shadow = true } = {}) {
  let key = 'cast_kda';
  let aspect = CAST.cast_kda || 0.3389;
  if (role === 'coco' || kneeTape || (!telephoto && height < 1.68 && role !== 'kda')) {
    key = 'cast_coco';
    aspect = CAST.cast_coco || 0.3144;
  } else if (role === 'kda_cam' || telephoto) {
    key = 'cast_kda_cam';
    aspect = CAST.cast_kda_cam || 0.4167;
  }
  const card = noirStandee(W, key, { h: height, aspect, backDark: 0.22, selfLit: 0.36, shadow });
  return card.group;
}

// Reusable coffee-stained handmade cheer doll cutout (missing #23 magnetic badge on chest)
export function makeDoll(W, { scale = 1 } = {}) {
  const card = noirStandee(W, 'prop_doll', {
    h: 0.42 * scale, aspect: CAST.prop_doll || 0.5118, backDark: 0.35, selfLit: 0.38,
  });
  return card.group;
}

// Reusable cinema camera rig on tripod (FX3 / ZV-E1)
export function makeCinemaCam(W, { label = 'A 機 FX3', color = '#d64136', coneLen = 4.2 } = {}) {
  const grp = new THREE.Group();
  const darkM = paperMat(W, { color: '#1b1c22', color2: '#2a2c35', solid: true, rim: 0.4 });
  const metalM = paperMat(W, { color: '#555966', solid: true });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 1.25, 6), metalM);
    leg.position.set(Math.cos(a) * 0.24, 0.58, Math.sin(a) * 0.24);
    leg.rotation.z = -Math.cos(a) * 0.32;
    leg.rotation.x = Math.sin(a) * 0.32;
    grp.add(leg);
  }
  const head = new THREE.Group(); head.position.set(0, 1.22, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), darkM);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.28, 14), darkM);
  lens.rotation.x = Math.PI / 2; lens.position.set(0, 0, 0.24);
  const matte = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.06), darkM);
  matte.position.set(0, 0, 0.4);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color }));
  tally.position.set(0.07, 0.09, 0.08);
  const coneGeo = new THREE.ConeGeometry(coneLen * 0.34, coneLen, 4, 1, true);
  coneGeo.rotateY(Math.PI / 4);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, coneLen * 0.5 + 0.42);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  head.add(body, lens, matte, tally, cone);

  const lt = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(10,9,13,0.88)';
    g.fillRect(30, 80, w - 60, h - 160);
    g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(30, 80, w - 60, h - 160);
    g.fillStyle = '#f5eee4'; g.font = '700 120px "NotoSansTC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, w / 2, h / 2);
  }, 1024, 384);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.28), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
  tag.position.set(0, 0.35, 0);
  head.add(tag);

  grp.add(head);
  return { group: grp, head, cone };
}

// Reusable #23 rhinestone magnetic badge + reverse micro-tracker disc
export function makePin23(W, { scale = 1 } = {}) {
  const grp = new THREE.Group();
  const frontTex = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const grd = g.createRadialGradient(cx - 80, cy - 80, 40, cx, cy, 460);
    grd.addColorStop(0, '#fff2cf');
    grd.addColorStop(0.4, '#e69d52');
    grd.addColorStop(0.85, '#b84226');
    grd.addColorStop(1, '#58160d');
    g.fillStyle = grd;
    g.beginPath(); g.arc(cx, cy, 460, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff5dc'; g.lineWidth = 22; g.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.fillStyle = i % 2 === 0 ? '#ffffff' : '#ffe3a8';
      g.beginPath(); g.arc(cx + Math.cos(a) * 412, cy + Math.sin(a) * 412, 16, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#140b0a';
    g.font = '900 320px "NotoSerifTC", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('#23', cx, cy + 16);
  }, 1024, 1024);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 36), paperMat(W, { color: '#d8b068', gold: 0.8, solid: true }));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), new THREE.MeshBasicMaterial({ map: frontTex, transparent: true }));
  face.position.z = 0.032;
  const backPlate = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), paperMat(W, { color: '#2b2930', solid: true }));
  backPlate.rotation.y = Math.PI; backPlate.position.z = -0.032;

  const tracker = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 28), paperMat(W, { color: '#f0ece4', color2: '#d8d2c6', solid: true }));
  tracker.rotation.x = Math.PI / 2; tracker.position.set(0, -0.04, -0.055);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), new THREE.MeshBasicMaterial({ color: '#ff2b1f' }));
  led.position.set(0, 0.05, -0.085);

  grp.add(rim, face, backPlate, tracker, led);
  grp.scale.setScalar(scale);
  return { group: grp, led };
}
