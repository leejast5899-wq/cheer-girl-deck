/* ===== 6. 繪圖引擎：互動時先給快速畫面，停手後逐格累積出柔和陰影、景深與反鋸齒 ===== */
function cct(T, tint = 0) {
  T = clamp(T, 1700, 20000); let x, y; const t = 1e3 / T;
  if (T < 4000) { x = -.2661239 * t ** 3 - .2343589 * t * t + .8776956 * t + .17991; y = T < 2222 ? -1.1063814 * x ** 3 - 1.3481102 * x * x + 2.18555832 * x - .20219683 : -.9549476 * x ** 3 - 1.37418593 * x * x + 2.09137015 * x - .16748867; }
  else { x = T <= 7000 ? -4.607 * t ** 3 + 2.9678 * t * t + .09911 * t + .244063 : -2.0064 * t ** 3 + 1.9018 * t * t + .24748 * t + .23704; y = -3 * x * x + 2.87 * x - .275; }
  y += tint * .02; const X = x / y, Z = (1 - x - y) / y, c = [3.2406 * X - 1.5372 - .4986 * Z, -.9689 * X + 1.8758 + .0415 * Z, .0557 * X - .204 + 1.057 * Z].map(v => Math.max(v, .004)), l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  return c.map(v => v / l);
}
const hsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const V4 = () => new THREE.Vector4(), arrOf = (n, f) => Array.from({ length: n }, f);
class Engine {
  constructor(canvas, G, bin, imgs, small) {
    this.small = small; this.G = G; this.bin = bin; THREE.ColorManagement.enabled = false;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); if (!r.capabilities.isWebGL2) throw Error('webgl2');
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setClearColor(0, 1); r.info.autoReset = true;
    this.n = 0; this.N = small ? 64 : 96; this.qual = 1; this.oy = 0; this.exp = 1; this.out = 1; this.mist = 0; this.vig = 0; this.dirty = { fold: true, shadow: true, view: true }; this.lights = []; this.gain = arrOf(8, () => [0, 0, 0]); this.em = arrOf(12, () => [0, 0, 0]); this.dof = null; this.fr = [.5, .5, 1, 1]; this.mirror = true; this.rot = 0; this.actors = [];
    this.makeTargets(imgs); this.makeMats(); this.makeGeo();
  }
  arr(T, [o, n]) { return new T(this.bin, o, n); }
  makeTargets(imgs) {
    const T = THREE, depth = (w, h) => { const d = new T.DepthTexture(w, h, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; return new T.WebGLRenderTarget(w, h, { depthTexture: d, format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); };
    this.tile = this.small ? 1024 : 1664; this.sRT = depth(this.tile * 4, this.tile * 2); this.r.setRenderTarget(this.sRT); this.r.clear();
    this.tex = imgs.map(im => { const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; });
    const [W, H] = this.G.atlas; this.lm = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }); this.one = new T.WebGLRenderTarget(1, 1);
    const P = this.G.pg, mk = () => { const t = new T.Data3DTexture(new Uint16Array(P[0] * P[1] * P[2] * 4), ...P); t.format = T.RGBAFormat; t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; this.pA = [mk(), mk()]; this.pF = [mk(), mk()];
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.font = '900 215px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 26; x.lineJoin = 'round'; x.strokeStyle = '#999'; x.strokeText('23', 128, 138, 236); x.fillStyle = '#fff'; x.fillText('23', 128, 138, 236); this.dig = new T.CanvasTexture(c); this.dig.colorSpace = T.NoColorSpace; this.dig.flipY = true;
  }
  makeMats() {
    const T = THREE, Z = this.G.zones, nz = Z.length, U = this.U = {
      uExp: { value: 1 }, uWB: { value: new T.Vector3(1, 1, 1) }, uOut: { value: 0 }, uEye: { value: new T.Vector3() }, uCut: { value: new T.Vector4(99, -99, 1, 0) }, uEm: { value: arrOf(12, () => new T.Vector3()) }, uLM: { value: this.lm.texture }, uGlow: { value: new T.Vector3() }, uDig: { value: this.dig }, uTint: { value: new T.Vector3(1, 1, 1) },
      uA0: { value: this.pA[0] }, uA1: { value: this.pA[1] }, uF0: { value: this.pF[0] }, uF1: { value: this.pF[1] }, uZs: { value: new T.Vector3(...this.G.pg) }, uFon: { value: 0 }, uZa: { value: Z.map(z => new T.Vector4(...z.a, 0)) }, uZb: { value: Z.map(z => new T.Vector4(z.b[0] - z.a[0], z.b[1] - z.a[1], z.b[2] - z.a[2], 0)) }, uZc: { value: Z.map(z => new T.Vector4(z.i, z.n[0], z.n[1], z.n[2])) },
      uLn: { value: 0 }, uLp: { value: arrOf(MAXL, V4) }, uLd: { value: arrOf(MAXL, V4) }, uLc: { value: arrOf(MAXL, V4) }, uLr: { value: arrOf(MAXL, V4) }, uLm: { value: arrOf(MAXL, () => new T.Matrix4()) }, uLk: { value: arrOf(MAXL, () => new T.Vector2(.01, 0)) }, uSh: { value: this.sRT.depthTexture }, uRot: { value: 0 },
      uRt: { value: null }, uRm: { value: new T.Matrix4() }, uRp: { value: new T.Vector3() }, uAc: { value: arrOf(MAXA, V4) }, uAn: { value: 0 },
    };
    const D = (o, lite) => G_HEAD + `#define NZ ${nz}\n#define TAPS 5\n#define ${o} 1\n${lite ? '#define LITE 1\n' : ''}`, mk = (o, lite, own) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: D(o, lite) + (o === 'INST' ? G_SH0 : '') + VS_MAIN.replace('PROBE_SRC', ''), fragmentShader: D(o, lite) + G_VIEW + G_PROBE + G_LIGHT + G_PATTERN + FS_MAIN, uniforms: own ? { ...U, ...own } : U, side: o === 'DYN' ? T.DoubleSide : T.FrontSide });
    this.mk = mk; this.mLM = mk('LMAP'); this.mDT = mk('VLIT'); this.mDT.side = T.DoubleSide; this.mLMl = mk('LMAP', 1); this.mDTl = mk('VLIT', 1); this.mDTl.side = T.DoubleSide;
    this.mGlass = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS_GLASS, fragmentShader: FS_GLASS(nz), uniforms: { ...U, uAmb: this.uAmb = { value: new T.Vector3() } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    const dp = I => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vsDepth(I), fragmentShader: FS_DEPTH, side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.8, polygonOffsetUnits: 4 }); this.dS = dp(false); this.dI = dp(true);
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const fs = (f, u, x = {}) => { const s = new T.Scene(), m = new T.Mesh(tri, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS_FS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, ...x })); m.frustumCulled = false; s.add(m); s.matrixWorldAutoUpdate = false; return s; };
    this.uFold = { u0: { value: this.tex[0] }, u1: { value: this.tex[1] }, u2: { value: this.tex[2] }, u3: { value: this.tex[3] }, uG: { value: arrOf(8, () => new T.Vector3()) }, uM: { value: this.G.max } }; this.sFold = fs(FS_FOLD, this.uFold); this.uAdd = { uT: { value: null }, uD: { value: null }, uP: { value: new T.Matrix4() }, uPi: { value: new T.Matrix4() }, uJ: { value: 0 }, uExp: U.uExp, uAo: { value: new T.Vector2(.92, .34) } }; this.sAdd = fs(FS_ADD, this.uAdd, { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor });
    this.uDown = { uT: { value: null }, uPx: { value: new T.Vector2() } }; this.sDown = fs(FS_DOWN, this.uDown); this.uShow = { uT: { value: null }, uB1: { value: null }, uB2: { value: null }, uB3: { value: null }, uK: { value: 1 }, uMist: { value: 0 }, uVig: { value: 0 }, uSharp: { value: 0 }, uPx: { value: new T.Vector2() }, uFr: { value: V4() }, uExp: U.uExp, uWB: U.uWB, uOut: U.uOut }; this.sShow = fs(FS_SHOW, this.uShow);
    const C = () => { const c = new T.Camera(); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; return c; }; this.cam = C(); this.lc = C(); this.rc = C();
  }
  makeGeo() {
    const T = THREE, G = this.G, B = (A, n, norm) => new T.BufferAttribute(A, n, norm), set = new T.Scene(), glass = new T.Scene(), sh = new T.Scene(), rf = new T.Scene(); for (const s of [set, glass, sh, rf]) s.matrixWorldAutoUpdate = false;
    const pos = a => { const s = this.arr(Int16Array, a), o = new Float32Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s[i] * .001; return B(o, 3); }, add = (s, g, m) => { const x = new T.Mesh(g, m); x.frustumCulled = false; s.add(x); return x; };
    const geo = (M, lm) => { const g = new T.BufferGeometry(); g.setIndex(B(this.arr(Uint32Array, M.i), 1)); g.setAttribute('position', pos(M.p)); g.setAttribute('normal', B(this.arr(Int8Array, M.n), 4, true)); if (M.c) { g.setAttribute('color', B(this.arr(Uint8Array, M.c), 4, true)); g.setAttribute('aux', B(this.arr(Uint8Array, M.a), 4, false)); } if (lm) g.setAttribute('lmuv', B(this.arr(Uint16Array, M.uv), 2, true)); return g; };
    const g1 = this.gLM = geo(G.st, true), g2 = this.gDT = geo(G.dt); this.ve = B(new Float32Array(G.dt.p[1]), 3); this.ve.setUsage(T.DynamicDrawUsage); g2.setAttribute('ve', this.ve); this.vL = this.arr(Uint8Array, G.dt.l); this.vK = this.arr(Uint8Array, G.dt.k);
    this.xLM = add(set, g1, this.mLM); this.xDT = add(set, g2, this.mDT); add(glass, geo(G.gl), this.mGlass); add(sh, g1, this.dS); add(sh, g2, this.dS); add(rf, g1, this.mLMl); add(rf, g2, this.mDTl);
    /* 座椅：同一種椅子共用模型，逐張放位置 */
    this.seats = G.seats.map(s => { const mk = M => { const g = new T.InstancedBufferGeometry(), q = geo(M); g.index = q.index; for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setAttribute('ip', ip); g.setAttribute('ia', ia); g.setAttribute('id', id); g.instanceCount = s.n; return g; }, I = this.arr(Float32Array, s.at), ip = new T.InstancedBufferAttribute(I.slice(), 4), ia = new T.InstancedBufferAttribute(new Float32Array(s.n * 3), 3), id = new T.InstancedBufferAttribute(new Float32Array(s.n * 3), 3); const c = { value: new T.Vector3(...s.col.map(v => v)) }; const hi = mk(s.hi), lo = mk(s.lo); const o = { ...s, I, ip, ia, id }; o.x = add(set, hi, this.mk('INST', 0, { uTint: c })); add(sh, lo, this.dI); add(rf, lo, this.mk('INST', 1, { uTint: c })); o.L = this.arr(Float32Array, s.sh); return o; });
    this.set = set; this.glass = glass; this.sh = sh; this.rf = rf; this.dyn = new T.Scene(); this.dynS = new T.Scene(); this.dynR = new T.Scene(); this.giz = new T.Scene(); this.PL = this.arr(Float32Array, G.pr);
  }
  /* 椅子收起／放下（坐人的那張要放下） */
  /* ---- 固定燈開關、調光：把八組光合成 ---- */
  fold() {
    const T = THREE, U = this.uFold, g = this.gain, r = this.r; for (let i = 0; i < 8; i++) U.uG.value[i].set(...g[i]); r.setRenderTarget(this.lm); r.render(this.sFold, this.cam); r.setRenderTarget(null);
    const n = this.ve.count, o = this.ve.array, L = this.vL, K = this.vK, M = this.G.max, lut = []; for (let i = 0; i < 8; i++) { const t = new Float32Array(256); for (let v = 0; v < 256; v++) t[v] = (v / 255) ** 3 * M[i]; lut.push(t); }
    for (let i = 0; i < n; i++) { let a = 0, b = 0, c = 0; for (let k = 0; k < 8; k++) { const v = L[i * 8 + k]; if (!v) continue; const e = lut[k][v], q = g[k]; a += e * q[0]; b += e * q[1]; c += e * q[2]; } const x = K[i * 4], y = K[i * 4 + 1], z = K[i * 4 + 2], l = Math.max(1, .2126 * x + .7152 * y + .0722 * z); o[i * 3] = a * x / l; o[i * 3 + 1] = b * y / l; o[i * 3 + 2] = c * z / l; } this.ve.needsUpdate = true;
    const sh = (S, i, A, D, j, st) => { let a = 0, b = 0, c = 0, x = 0, y = 0, z = 0; for (let k = 0; k < 8; k++) { const q = g[k], s = i * 48 + k * 6, l = .2126 * q[0] + .7152 * q[1] + .0722 * q[2]; if (!l) continue; a += S[s] * q[0]; b += S[s + 1] * q[1]; c += S[s + 2] * q[2]; x += S[s + 3] * l; y += S[s + 4] * l; z += S[s + 5] * l; } const f = st ? T.DataUtils.toHalfFloat : v => v; A[j] = f(Math.min(a, 6e4)); A[j + 1] = f(Math.min(b, 6e4)); A[j + 2] = f(Math.min(c, 6e4)); D[j] = f(clamp(x, -6e4, 6e4)); D[j + 1] = f(clamp(y, -6e4, 6e4)); D[j + 2] = f(clamp(z, -6e4, 6e4)); };
    for (const s of this.seats) { for (let i = 0; i < s.n; i++) sh(s.L, i, s.ia.array, s.id.array, i * 3); s.ia.needsUpdate = s.id.needsUpdate = true; } const A = this.pA[0].image.data, D = this.pA[1].image.data; for (let i = 0; i < A.length / 4; i++) sh(this.PL, i, A, D, i * 4, true); this.pA[0].needsUpdate = this.pA[1].needsUpdate = true;
    for (let i = 0; i < 12; i++) this.U.uEm.value[i].set(...this.em[i]); const s = this.PL, q = this.G.mid * 48; let l = 0; for (let k = 0; k < 8; k++) l += s[q + k * 6 + 1] * g[k][1]; this.uAmb.value.set(l, l, l);
  }
  setFilm(d) { const h = THREE.DataUtils.toHalfFloat, a = this.pF[0].image.data, b = this.pF[1].image.data; if (d) for (let i = 0, j = 0; i < d.length; i += 6, j += 4) for (let k = 0; k < 3; k++) { a[j + k] = h(clamp(d[i + k], 0, 6e4)); b[j + k] = h(clamp(d[i + 3 + k], -6e4, 6e4)); } this.pF[0].needsUpdate = this.pF[1].needsUpdate = true; this.U.uFon.value = d ? 1 : 0; this.dirty.view = true; }
  /* ---- 會動的東西：演員、燈具、器材 ---- */
  dynMesh(geo, o = {}) { const T = THREE, own = { uTint: { value: new T.Vector3(...(o.tint || [1, 1, 1])) }, uGlow: { value: new T.Vector3(...(o.glow || [0, 0, 0])) } }, g = new T.Group(), a = new T.Mesh(geo, this.mk('DYN', 0, own)), b = new T.Mesh(geo, this.dS), c = new T.Mesh(geo, this.mk('DYN', 1, own)); for (const x of [a, b, c]) { x.frustumCulled = false; x.matrixAutoUpdate = false; } this.dyn.add(a); if (!o.noShadow) this.dynS.add(b); if (!o.noMirror) this.dynR.add(c); return { a, b, c, own, show: v => { a.visible = b.visible = c.visible = v; }, at: m => { for (const x of [a, b, c]) { x.matrix.copy(m); x.matrixWorld.copy(m); } }, kill: () => { this.dyn.remove(a); this.dynS.remove(b); this.dynR.remove(c); a.material.dispose(); c.material.dispose(); } }; }
  /* ---- 矩陣 ---- */
  look(c, p, n, up, proj) { const z = unit(mul(n, -1)), x = unit(cross(up, z)), y = cross(z, x); c.matrixWorld.set(x[0], y[0], z[0], p[0], x[1], y[1], z[1], p[1], x[2], y[2], z[2], p[2], 0, 0, 0, 1); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.projectionMatrix.copy(proj); c.projectionMatrixInverse.copy(proj).invert(); }
  persp(fov, near, far) { const t = near * Math.tan(fov / 2); return new THREE.Matrix4().makePerspective(-t, t, t, -t, near, far); }
  toTile(m, c) { m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); }
  /* 陰影：only 指定時只重畫那一盞；jit 時在發光面上換位置 */
  drawLights(jit, only = -1) {
    const U = this.U, L = this.lights, t = this.tile, r = this.r, rt = this.sRT; U.uLn.value = Math.min(MAXL, L.length); const it = this.n;
    for (let i = 0; i < U.uLn.value; i++) {
      const l = L[i]; if (only >= 0 && i !== only) continue; let p = l.p; if (jit && (l.w || l.h)) { const s = it + 1 + i * 17, a = halton(s, 2) - .5, b = halton(s, 3) - .5; if (l.round) { const R = Math.sqrt(a + .5) / 2, h = (b + .5) * 2 * PI; p = add(p, add(mul(l.x, Math.cos(h) * R * l.w), mul(l.y, Math.sin(h) * R * l.h))); } else p = add(p, add(mul(l.x, a * l.w), mul(l.y, b * l.h))); }
      const d = l.sd || l.d, near = l.near || .08; this.look(this.lc, p, d, l.sy || l.y, this.persp(l.fov, near, 45)); const x = (i % 4) * t, y = (i >> 2) * t; rt.viewport.set(x, y, t, t); rt.scissor.set(x, y, t, t); rt.scissorTest = true; r.setRenderTarget(rt); r.clear(false, true, false); r.render(this.sh, this.lc); r.render(this.dynS, this.lc); this.toTile(U.uLm.value[i], this.lc);
      U.uLr.value[i].set((i % 4) / 4, (i >> 2) / 2, .25, .5); U.uLp.value[i].set(p[0], p[1], p[2], l.t); U.uLd.value[i].set(...l.d, l.co || 0); U.uLc.value[i].set(...l.c, l.ci || 0); U.uLk.value[i].set(jit ? 1.3 / t : Math.max(1.6 / t, l.soft || 0), Math.max(l.w || 0, l.h || 0) * .5);
    }
  }
  aim(v, jx = 0, jy = 0, lens) {
    const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), f = [sy * cp, sp, -cy * cp], r0 = [cy, 0, sy], u0 = cross(r0, f), cr = Math.cos(v.roll || 0), sr = Math.sin(v.roll || 0), r = add(mul(r0, cr), mul(u0, sr)), u = add(mul(u0, cr), mul(r0, -sr));
    const n = v.near || .06, t = n * Math.tan(v.fov / 2), w = t * v.asp; let p = v.p, ox = jx * 2 * w, oy = jy * 2 * t - (v.oy || 0) * t; if (lens) { p = add(p, add(mul(r, lens[0]), mul(u, lens[1]))); ox -= lens[0] * n / lens[2]; oy -= lens[1] * n / lens[2]; }
    const m = new THREE.Matrix4().makePerspective(-w + ox, w + ox, t + oy, -t + oy, n, 140); this.look(this.cam, p, f, u, m); this.U.uEye.value.set(...p); this.basis = { f, r, u };
  }
  /* 兩種解析度：停下來用全解析度慢慢累積；移動時用 fast 這張，跟不上就自動再縮小 */
  size(w, h, dpr) {
    const k = Math.min(dpr, this.small ? 3 : 2.5, Math.sqrt((this.small ? 3.0e6 : 6.0e6) / (w * h))), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); if (W === this.w && H === this.h) return this.fastSize(); this.w = W; this.h = H; this.r.setPixelRatio(1); this.r.setSize(W, H, false);
    for (const k of ['hdr', 'acc', 'ref', 'b1', 'b2', 'b3']) this[k] && this[k].dispose(); const T = THREE, o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }, mk = (a, b, x) => new T.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { ...o, depthBuffer: false, ...x }), dt = new T.DepthTexture(W, H, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter;
    this.hdr = mk(W, H, { depthBuffer: true, depthTexture: dt }); this.acc = mk(W, H, { type: this.r.extensions.has('EXT_color_buffer_float') && this.r.extensions.has('EXT_float_blend') && this.r.extensions.has('OES_texture_float_linear') ? T.FloatType : T.HalfFloatType });
    this.ref = mk(W / 2, H / 2, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.b1 = mk(W / 8, H / 8); this.b2 = mk(W / 24, H / 24); this.b3 = mk(W / 64, H / 64); this.fw = 0; this.fastSize(); this.dirty.view = true;
  }
  fastSize() { const k = Math.min(1, Math.sqrt((this.small ? 1.2e6 : 3.6e6) / (this.w * this.h))) * this.qual, a = Math.max(2, Math.round(this.w * k)), b = Math.max(2, Math.round(this.h * k)); if (a === this.fw && b === this.fh) return; this.fw = a; this.fh = b; if (this.fast) this.fast.dispose(); const T = THREE; this.fast = new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: true, samples: this.small ? 2 : 4 }); this.dirty.view = true; }
  /* 地板鏡射：依攝影機高度挑哪一層地板 */
  plane(y) { let b = null; for (const f of this.G.floors) if (y > f.y + .02 && (!b || f.y > b.y) && (!f.box || this.inBox(f.box))) b = f; return b; }
  inBox(b) { const e = this.U.uEye.value; return e.x > b[0] && e.x < b[2] && e.z > b[1] && e.z < b[3]; }
  drawMirror() {
    const U = this.U, r = this.r, e = U.uEye.value, f = this.mirror && this.plane(e.y); if (!f) { U.uRp.value.set(0, 0, 0); return; }
    const c = this.cam, m = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * f.y, 0), k = this.rc; k.matrixWorldInverse.multiplyMatrices(c.matrixWorldInverse, m); k.matrixWorld.copy(k.matrixWorldInverse).invert(); k.projectionMatrix.copy(c.projectionMatrix); k.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    U.uRp.value.set(f.y, 0, 0); const o = U.uOut.value, x = U.uExp.value, eye = e.clone(), cut = U.uCut.value.clone(); U.uOut.value = 0; U.uExp.value = 1; e.y = 2 * f.y - e.y; U.uCut.value.set(99, f.y + .004, 1, 0); U.uRt.value = null; const gl = r.getContext(); r.setRenderTarget(this.ref); r.clear();
    /* 鏡射後三角形正反面會顛倒 */
    const all = [this.mLMl, ...this.seats.map((s, i) => this.rf.children[2 + i].material)]; for (const q of all) q.side = THREE.BackSide; this.r.render(this.rf, k); r.render(this.dynR, k); r.setRenderTarget(null); U.uRt.value = this.ref.texture; U.uRp.value.set(f.y, 1, 0); U.uOut.value = o; U.uExp.value = x; e.copy(eye); U.uCut.value.copy(cut); this.toTile(U.uRm.value, this.cam);
  }
  scene(rt, giz) { const r = this.r; if (this.U.uOut.value < 3) this.drawMirror(); r.setRenderTarget(rt); r.clear(); r.render(this.set, this.cam); r.render(this.dyn, this.cam); if (this.U.uOut.value < 3) r.render(this.glass, this.cam); if (giz && this.giz.children.length) r.render(this.giz, this.cam); }
  show(src, k, rt = null) {
    const r = this.r, U = this.U, u = this.uShow; const down = (t, o) => { this.uDown.uT.value = t.texture || t; this.uDown.uPx.value.set(.5 / o.width * 1.6, .5 / o.height * 1.6); r.setRenderTarget(o); r.render(this.sDown, this.cam); }; if (this.mist > 0 && this.out !== 2) { down(src, this.b1); down(this.b1, this.b2); down(this.b2, this.b3); }
    U.uOut.value = this.out; u.uT.value = src.texture; u.uB1.value = this.b1.texture; u.uB2.value = this.b2.texture; u.uB3.value = this.b3.texture; u.uK.value = k; u.uMist.value = this.out === 2 ? 0 : this.mist; u.uVig.value = this.vig; const src2 = src.width || this.w; u.uSharp.value = this.out === 2 ? 0 : src === this.fast ? .45 : .30; u.uPx.value.set(1 / src2, 1 / (src.height || this.h)); u.uFr.value.set(...this.fr); r.setRenderTarget(rt); r.render(this.sShow, this.cam); r.setRenderTarget(null);
  }
  frame(v, free) {
    const d = this.dirty, U = this.U; if (d.fold) { this.fold(); d.fold = false; d.view = true; } if (d.shadow) { this.n = 0; this.drawLights(false); d.shadow = false; d.view = true; this.jit = false; } U.uExp.value = this.exp;
    if (d.view) { if (this.jit) { this.n = 0; this.drawLights(false); this.jit = false; } this.n = 0; d.view = false; U.uOut.value = 0; U.uRot.value = 0; this.aim(v); this.scene(this.fast, free); this.show(this.fast, 1); return true; }
    const N = free ? this.N >> 1 : this.N; if (this.n >= N) return false; const r = this.r; if (this.n === 0) { r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(true, false, false); r.setClearColor(0, 1); }
    const i = this.n + 1; let lens = null; if (this.dof) { const a = halton(i, 5) * 2 * PI, q = Math.sqrt(halton(i, 7)) * this.dof.r; lens = [Math.cos(a) * q, Math.sin(a) * q, this.dof.d]; } if (this.lights.length) { if (!this.jit) this.drawLights(true); else this.drawLights(true, this.n % Math.min(MAXL, this.lights.length)); this.jit = true; }
    U.uOut.value = 0; U.uRot.value = halton(i, 11); this.aim(v, (halton(i, 2) - .5) / this.w, (halton(i, 3) - .5) / this.h, lens); this.scene(this.hdr, free); const A = this.uAdd; A.uT.value = this.hdr.texture; A.uD.value = this.hdr.depthTexture; A.uP.value.copy(this.cam.projectionMatrix); A.uPi.value.copy(this.cam.projectionMatrixInverse); A.uJ.value = halton(i, 13); r.setRenderTarget(this.acc); r.render(this.sAdd, this.cam); this.n++; if (this.n >= (this.dof ? 12 : 8) && (this.n % 4 === 0 || this.n >= N)) this.show(this.acc, 1 / this.n); this.aim(v); return this.n < N;
  }
  grab() {
    const r = this.r, w = this.w, h = this.h, t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), b = new Uint8Array(w * h * 4), d = new ImageData(w, h), row = w * 4; this.show(this.n > 7 ? this.acc : this.fast, this.n > 7 ? 1 / this.n : 1, t); r.readRenderTargetPixels(t, 0, 0, w, h, b); r.setRenderTarget(null); t.dispose(); for (let y = 0; y < h; y++) d.data.set(b.subarray((h - 1 - y) * row, (h - y) * row), y * row); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255;
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(d, 0, 0); return c;
  }
  probeMat(m, w, h, f) { const r = this.r, U = this.U, o = U.uOut.value; U.uOut.value = m; this.aim(this.lastV); f(this.cam.projectionMatrix); const t = w === 1 ? this.one : (this.avg = this.avg || new THREE.WebGLRenderTarget(w, h)); r.setRenderTarget(t); r.clear(); r.render(this.set, this.cam); r.render(this.dyn, this.cam); const b = new Uint8Array(w * h * 4); r.readRenderTargetPixels(t, 0, 0, w, h, b); U.uOut.value = o; r.setRenderTarget(null); this.aim(this.lastV); return b; }
  /* 量一點：3 = 照度 lux、4 = 距離公尺 */
  meter(v, sx, sy, mode = 3) { this.lastV = v; const b = this.probeMat(mode, 1, 1, P => P.premultiply(new THREE.Matrix4().set(this.w, 0, 0, -sx * this.w, 0, this.h, 0, -sy * this.h, 0, 0, 1, 0, 0, 0, 0, 1))); return b[2] ? 2 ** ((b[0] * 256 + b[1]) / 65535 * 30 - 10) : null; }
  measure(v, box, cy = 0) {
    this.lastV = v; const b = this.probeMat(5, 32, 18, P => P.premultiply(new THREE.Matrix4().set(1 / box[0], 0, 0, 0, 0, 1 / box[1], 0, -cy / box[1], 0, 0, 1, 0, 0, 0, 0, 1))), A = []; for (let i = 0; i < 576; i++) if (b[i * 4 + 2] > 99) A.push([(b[i * 4] * 256 + b[i * 4 + 1]) / 65535 * 30 - 10, 1.25 - .5 * Math.hypot((i % 32) / 15.5 - 1, (i / 32 | 0) / 8.5 - 1)]);
    if (!A.length) return 1; const Q = A.map(q => q[0]).sort((p, q) => p - q), mid = Q[A.length >> 1], hi = 2 ** Q[Math.floor(A.length * .9)]; let s = 0, w = 0; for (const [l, k] of A) { s += k * clamp(l, mid - 4, mid + 1.6); w += k; } return Math.max(2 ** (s / w), hi * .30); /* 亮部（多半是臉）不要衝到死白 */
  }
  ray(v, sx, sy) { const { f, r, u } = this.basis, t = Math.tan(v.fov / 2); return unit(add(f, add(mul(r, sx * t * v.asp), mul(u, (sy - (v.oy || 0)) * t)))); }
  project(q) { const p = new THREE.Vector3(...q).applyMatrix4(this.cam.matrixWorldInverse); if (p.z > -.05) return null; p.applyMatrix4(this.cam.projectionMatrix); return [p.x, p.y]; }
}
