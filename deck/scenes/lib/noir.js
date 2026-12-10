// Shared 3D props, noir cinema cutout standees & mipmapped 1024^2 CanvasTexture builders for 《樂天，女孩》 (Cheer, Girl).
import * as THREE from 'three';
import { NOISE } from '@engine/engine/glsl.js';
import { P3 } from './kit.js';
import { paperMat, PAPER_GLSL, assetTex, blob } from './paper.js';

// High-DPI mipmapped canvas texture painted cleanly onto 3D props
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

const STANDEE_VERT = `${P3}
in vec3 position,normal; in vec2 uv;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 vW,vN,vL; out vec2 vUv;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vL=position; vUv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;

// Noir cinema double-sided paper cutout standee: receives 3D lighting & fog, dark cut edge, dark-lit back side.
export function noirStandee(W, key, { h = 1.75, aspect = 0.5, yOffset = 0, trans = 0.14, backDark = 0.24, selfLit = 0.26, shadow = false } = {}) {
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
      vec3 base=pow(t.rgb,vec3(2.2));
      vec3 alb=${back ? 'base*uBackDark' : 'base'};
      alb*=1.+(fiber(vL.xy*.8)-.5)*.08;
      alb=mix(vec3(.12,.09,.10),alb,rim);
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
  if (shadow) G.add(blob(w * 0.52, 0.5));
  return { group: G, front, back, w, h };
}

// Reusable 2-meter black-windbreaker mascot cutout with independent tilting rigid grinning head
export function makeMascot(W, { scale = 1, glowRed = true } = {}) {
  const grp = new THREE.Group();

  // Heavy cement-pillar black windbreaker body cutout
  const bodyCard = noirStandee(W, 'cast_mascot_body', { h: 1.82, aspect: 840 / 1280, backDark: 0.22, selfLit: 0.24 });
  grp.add(bodyCard.group);

  // Articulated arm pivots (subtle shoulder-adjusting motion in frame.js)
  const leftArm = new THREE.Group(); leftArm.position.set(-0.46, 1.55, 0.02);
  const rightArm = new THREE.Group(); rightArm.position.set(0.46, 1.55, 0.02);
  const gloveM = paperMat(W, { color: '#0c0b0f', color2: '#1a1820', solid: true, rim: 0.35 });
  const rGlove = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), gloveM);
  rGlove.position.set(0.05, -0.52, 0.04);
  rGlove.visible = false; // stays hidden until arm animates
  rightArm.add(rGlove);
  grp.add(leftArm, rightArm);

  // Independent head pivot (can tilt 15° silently in arena / frame / pin / mirror)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 1.98, 0.04);
  const headCard = noirStandee(W, 'cast_mascot_head', { h: 0.86, aspect: 1.0, yOffset: -0.43, backDark: 0.16, selfLit: 0.28 });
  headGrp.add(headCard.group);

  // Subtle crimson lens/glasses pinpoint glow inside dark honeycomb mouth mesh
  const redDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 10, 10),
    new THREE.MeshBasicMaterial({ color: glowRed ? '#ff3628' : '#111111' })
  );
  redDot.position.set(0.006, -0.10, 0.025);
  headGrp.add(redDot);

  grp.add(headGrp);
  grp.scale.setScalar(scale);
  return { group: grp, head: headGrp, leftArm, rightArm, redDot };
}

// Reusable illustrated noir character standee (Coco / K 大 with 400mm cannon / K 大 stalking)
export function makeSilhouette(W, { color = '#1c1922', accent = '#d9542b', height = 1.65, kneeTape = false, telephoto = false, role = null } = {}) {
  let key = 'cast_kda';
  let aspect = 640 / 1280;
  if (role === 'coco' || kneeTape || (!telephoto && height < 1.68)) {
    key = 'cast_coco';
    aspect = 640 / 1280;
  } else if (role === 'kda_cam' || telephoto) {
    key = 'cast_kda_cam';
    aspect = 768 / 1280;
  }
  const card = noirStandee(W, key, { h: height, aspect, backDark: 0.22, selfLit: 0.28 });
  return card.group;
}

// Reusable coffee-stained handmade cheer doll cutout (missing #23 magnetic badge on chest)
export function makeDoll(W, { scale = 1 } = {}) {
  const card = noirStandee(W, 'prop_doll', { h: 0.42 * scale, aspect: 640 / 854, backDark: 0.35, selfLit: 0.30 });
  return card.group;
}

// Reusable cinema camera rig on tripod (FX3 / ZV-E1)
export function makeCinemaCam(W, { label = 'A 機 FX3', color = '#d64136', coneLen = 4.2 } = {}) {
  const grp = new THREE.Group();
  const darkM = paperMat(W, { color: '#1e1f24', color2: '#2d2f38', solid: true, rim: 0.4 });
  const metalM = paperMat(W, { color: '#585c68', solid: true });
  // Tripod legs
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
  // Translucent frustum light cone
  const coneGeo = new THREE.ConeGeometry(coneLen * 0.34, coneLen, 4, 1, true);
  coneGeo.rotateY(Math.PI / 4);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, coneLen * 0.5 + 0.42);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  head.add(body, lens, matte, tally, cone);

  // Label plate above camera
  const lt = signTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(12,10,14,0.84)';
    g.fillRect(30, 80, w - 60, h - 160);
    g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(30, 80, w - 60, h - 160);
    g.fillStyle = '#f5eee4'; g.font = '700 130px "NotoSansTC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, w / 2, h / 2);
  }, 1024, 384);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.27), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
  tag.position.set(0, 0.34, 0);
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
    // Rhinestone sparkle dots around rim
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
  const backPlate = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), paperMat(W, { color: '#38363c', solid: true }));
  backPlate.rotation.y = Math.PI; backPlate.position.z = -0.032;

  // White circular micro-tracker glued to the reverse!
  const tracker = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 28), paperMat(W, { color: '#f0ece4', color2: '#d8d2c6', solid: true }));
  tracker.rotation.x = Math.PI / 2; tracker.position.set(0, -0.04, -0.055);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: '#ff2b1f' }));
  led.position.set(0, 0.05, -0.085);

  grp.add(rim, face, backPlate, tracker, led);
  grp.scale.setScalar(scale);
  return { group: grp, led };
}
