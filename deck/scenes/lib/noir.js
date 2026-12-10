// Shared Route A 3D props, museum lightboxes, volumetric soft spots, dust motes & AI cut-paper standees for 《樂天，女孩》 (Cheer, Girl).
import * as THREE from 'three';
import { NOISE } from '@engine/engine/glsl.js';
import { makeParticles } from '@engine/world/world.js';
import { P3 } from './kit.js';
import { CAST } from './cast.js';
import { paperMat, PAPER_GLSL, assetTex, blob } from './paper.js';

// Smooth linear hex color interpolation for lighting transitions (eliminates hard pop)
const _cA = new THREE.Color(), _cB = new THREE.Color();
export function lerpHex(hexA, hexB, t) {
  _cA.set(hexA); _cB.set(hexB);
  _cA.lerp(_cB, Math.max(0, Math.min(1, t)));
  return '#' + _cA.getHexString();
}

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

// Soft-edge volumetric spotlight cone (smooth fresnel + vertical fade, zero hard trapezoid cut)
export function makeSoftSpot(W, { color = '#ff965a', opacity = 0.14, r = 3.2, h = 8.4, pos = [0, 4.2, 0] } = {}) {
  const u = { uC: { value: new THREE.Color(color) }, uA: { value: opacity }, uCam: W.U.uCam };
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: u,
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
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, 32, 1, true), mat);
  mesh.position.set(...pos);
  return { mesh, u };
}

// Refined beveled obsidian & brushed-gold museum gallery lightbox for Keynote reference photos & cast portraits
export function makeFrameCard(ctx, W, key, {
  h = null,
  w = null,
  title = '',
  sub = '',
  accent = '#d8b068',
  backColor = '#141118',
  glow = true,
  shadow = true,
  yCenter = true,
  tint = '#ffffff',
  vignette = 0.0,
} = {}) {
  const asp = CAST[key] || 1.5;
  let pw, ph;
  if (w != null && h != null) { pw = w; ph = h; }
  else if (h != null) { ph = h; pw = h * asp; }
  else if (w != null) { pw = w; ph = w / asp; }
  else { pw = 2.4; ph = pw / asp; }

  const grp = new THREE.Group();
  const inner = new THREE.Group();
  grp.add(inner);
  const pad = 0.08;
  const fw = pw + pad * 2;
  const fh = ph + pad * 2;
  const cy = yCenter ? 0 : fh / 2;

  const boxM = paperMat(W, { color: backColor, color2: '#1f1b24', solid: true, gold: 0.35, rim: 0.45 });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.055), boxM);
  backing.position.y = cy;
  inner.add(backing);

  // Subtle brushed-gold hairline rim around image
  let trimM = null;
  if (glow) {
    trimM = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.78 });
    const tW = fw + 0.02, tH = fh + 0.02, tB = 0.018;
    const top = new THREE.Mesh(new THREE.BoxGeometry(tW, tB, 0.062), trimM); top.position.set(0, cy + fh / 2, 0);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(tW, tB, 0.062), trimM); bot.position.set(0, cy - fh / 2, 0);
    const lft = new THREE.Mesh(new THREE.BoxGeometry(tB, tH, 0.062), trimM); lft.position.set(-fw / 2, cy, 0);
    const rgt = new THREE.Mesh(new THREE.BoxGeometry(tB, tH, 0.062), trimM); rgt.position.set(fw / 2, cy, 0);
    inner.add(top, bot, lft, rgt);
  }

  const baseTint = new THREE.Color(tint);
  const photoMat = new THREE.MeshBasicMaterial({ map: ctx.tex(key), color: baseTint.clone() });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), photoMat);
  photo.position.set(0, cy, 0.032);
  inner.add(photo);

  // Optional soft darkroom edge vignette so dark-scene cards blend into obsidian walls instead of glaring
  if (vignette > 0) {
    const vigTex = signTex((g, vw, vh) => {
      g.clearRect(0, 0, vw, vh);
      const rg = g.createRadialGradient(vw / 2, vh / 2, vw * 0.24, vw / 2, vh / 2, vw * 0.64);
      rg.addColorStop(0, 'rgba(0,0,0,0)');
      rg.addColorStop(1, `rgba(6,8,14,${Math.min(0.75, vignette)})`);
      g.fillStyle = rg; g.fillRect(0, 0, vw, vh);
    }, 256, 256);
    const vigMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshBasicMaterial({ map: vigTex, transparent: true, depthWrite: false })
    );
    vigMesh.position.set(0, cy, 0.034);
    inner.add(vigMesh);
  }

  let capMat = null;
  if (title || sub) {
    const capH = 0.36;
    const capTex = signTex((g, cw, ch) => {
      g.clearRect(0, 0, cw, ch);
      g.fillStyle = 'rgba(10, 9, 14, 0.90)';
      g.fillRect(0, 0, cw, ch);
      g.fillStyle = accent;
      g.fillRect(0, 0, 12, ch);
      if (title) {
        g.fillStyle = '#f5eee2';
        g.font = '700 64px "NotoSansTC", sans-serif';
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillText(title, 34, sub ? ch * 0.38 : ch * 0.5);
      }
      if (sub) {
        g.fillStyle = '#c4bab0';
        g.font = '400 42px "NotoSansTC", sans-serif';
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillText(sub, 34, title ? ch * 0.76 : ch * 0.5);
      }
    }, 1024, 192);
    capMat = new THREE.MeshBasicMaterial({ map: capTex, transparent: true, opacity: 1 });
    const capMesh = new THREE.Mesh(new THREE.PlaneGeometry(fw, capH), capMat);
    capMesh.position.set(0, cy - fh / 2 - capH * 0.56, 0.02);
    inner.add(capMesh);
  }

  if (shadow) {
    const sh = blob(fw * 0.45, 0.45);
    sh.position.y = yCenter ? -fh / 2 - 0.12 : 0.01;
    grp.add(sh);
  }

  // Spotlight Focus controller: k in [0, 1] floats the active card forward (+liftZ) and dims inactive cards
  const focus = (k, { liftZ = 0.24, dimMin = 0.54 } = {}) => {
    const c = Math.max(0, Math.min(1, k));
    inner.position.z = c * liftZ;
    const br = dimMin + (1 - dimMin) * c;
    photoMat.color.copy(baseTint).multiplyScalar(br);
    if (trimM) trimM.opacity = 0.25 + 0.75 * c;
    if (capMat) capMat.opacity = 0.52 + 0.48 * c;
  };

  return { group: grp, inner, photoMat, trimM, focus, w: fw, h: fh };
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

// Moody obsidian matte cardstock texture for darkroom & gallery floors/walls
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

// Route A double-sided paper-craft cutout standee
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

  const leftArm = new THREE.Group(); leftArm.position.set(-0.36, 1.38, 0.02);
  const rightArm = new THREE.Group(); rightArm.position.set(0.36, 1.38, 0.02);
  grp.add(leftArm, rightArm);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 1.56, 0.03);
  const headCard = noirStandee(W, 'cast_mascot_head', {
    h: 0.66, aspect: CAST.cast_mascot_head || 0.9457, yOffset: -0.06, backDark: 0.18, selfLit: 0.36,
  });
  headGrp.add(headCard.group);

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
  const c = noirStandee(W, key, { h: height, aspect, backDark: 0.22, selfLit: 0.36, shadow });
  return c.group;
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
