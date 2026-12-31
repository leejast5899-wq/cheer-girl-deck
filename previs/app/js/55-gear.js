/* ===== 7. 器材：依「器材定案單 v11」的品項與數量，尺寸按原廠公開規格 1:1 ===== */
const CAMS = {
  fx3: { n: 'Sony FX3', src: '藍調', w: 35.6, h: 20.0, base: [800, 12800], size: [.1297, .0778, .0845], cage: 1 },
  a7s3: { n: 'Sony A7S3', src: '文大', w: 35.6, h: 20.0, base: [640, 16000], size: [.1289, .0969, .0808] },
  ax43: { n: 'Sony FDR-AX43', src: '文大', w: 36, h: 20.25, base: [100, 100], size: [.073, .0805, .1425], fixed: 'zeiss', noLog: 1 },
  zve1: { n: 'Sony ZV-E1', src: '自備（v11 沒列）', w: 35.6, h: 20.0, base: [800, 12800], size: [.121, .0719, .0543], own: 1 },
};
const LENSES = {
  gm: { n: '24-70 F2.8 GM II', src: '藍調', a: 24, b: 70, T: 2.8, mfd: [.21, .30], size: [.0878, .1199], fil: 82 },
  tam: { n: 'Tamron 70-180 F2.8', src: '文大', a: 70, b: 180, T: 2.8, mfd: [.85, .85], size: [.081, .149], fil: 67 },
  g20: { n: '20-70 F4 G', src: '自備（v11 沒列）', a: 20, b: 70, T: 4, mfd: [.30, .25], size: [.0787, .099], fil: 72, own: 1 },
  zeiss: { n: '內建變焦鏡（等效）', src: '文大', a: 26.8, b: 536, T: 2, T2: 3.8, mfd: [.01, .8], size: [.055, .05], fil: 55, equiv: 1 },
};
const RIGS = {
  mil: { n: 'miliboo MTT609B', src: '文大', lo: .53, hi: 1.706, tri: 1, up: .10 }, lib: { n: 'Libec TH950', src: '文大', lo: .75, hi: 1.55, tri: 1, up: .10 },
  hand: { n: '手持', lo: .25, hi: 1.95 }, low: { n: '放地上／墊砂袋', lo: .06, hi: .40 }, free: { n: '不限（只看畫面）', lo: .05, hi: 14 },
};
/* cd = 正中央 1 公尺處的 lux。k：0 聚光 1 面光 2 四面八方 3 燈管。use = 佔用哪些品項 */
const FX = {
  dome: { n: '300X＋Light Dome III', d: '直徑 89 公分柔光罩', k: 1, cd: { 3200: 1800, 4300: 2650, 5500: 2230 }, w: .88, h: .88, rd: 1, ct: [2700, 6500], use: ['x300', 'dome'], y: 2.1, len: .62, est: 1, watt: 350 },
  hyper: { n: '300X＋標準反光罩', d: '55 度硬光，打得遠', k: 0, b: 55, cd: { 3200: 11700, 4300: 18900, 5500: 15300 }, w: .16, h: .16, rd: 1, ct: [2700, 6500], use: ['x300'], y: 2.3, watt: 350 },
  bare: { n: '300X 裸燈', d: '105 度大面積硬光', k: 0, b: 105, cd: { 3200: 5100, 4300: 7500, 5500: 6300 }, w: .05, h: .05, rd: 1, ct: [2700, 6500], use: ['x300'], y: 2.3, watt: 350 },
  box: { n: '300X＋文大柔光罩', d: '尺寸未知，先用 60×90 公分', k: 1, cd: { 3200: 1500, 4300: 2200, 5500: 1850 }, w: .6, h: .9, ct: [2700, 6500], use: ['x300', 'boxw'], y: 2.1, len: .4, est: 1, watt: 350 },
  lantern: { n: '300X＋燈籠罩', d: '尺寸未知，先用 66 公分球', k: 2, cd: { 3200: 620, 4300: 910, 5500: 760 }, w: .62, h: .62, rd: 1, ct: [2700, 6500], use: ['x300', 'boxl'], y: 2.5, est: 1, watt: 350 },
  air: { n: '氣柱罩＋30X＋30C', d: '120×30 公分軟光柱', k: 3, cd: { 3200: 770, 5600: 835 }, w: .30, h: 1.2, ct: [2700, 7500], use: ['air', 't30x', 't30c'], y: 1.6, rgb: 1, est: 1, watt: 120 },
  t30x: { n: 'PavoTube II 30X', d: '114 公分全彩燈管', k: 3, cd: { 3200: 688, 5600: 746 }, w: .043, h: 1.143, ct: [2700, 12000], use: ['t30x'], y: 1.6, rgb: 1, watt: 60 },
  t30c: { n: 'PavoTube 30C', d: '120 公分全彩燈管', k: 3, cd: { 3200: 599, 5600: 647 }, w: .044, h: 1.17, ct: [2700, 7500], use: ['t30c'], y: 1.6, rgb: 1, watt: 60 },
  t15c: { n: 'PavoTube 15C', d: '61 公分小燈管＋燈管夾', k: 3, cd: { 3200: 391, 5600: 423 }, w: .048, h: .61, ct: [2700, 7500], use: ['t15c'], y: 1.6, rgb: 1, watt: 30 },
  mc: { n: 'Aputure MC', d: '名片大小，磁吸可藏', k: 1, cd: { 3200: 100, 5600: 100 }, w: .093, h: .061, ct: [3200, 6500], use: ['mc'], y: 1.2, rgb: 1, nostand: 1, watt: 5 },
  refl: { n: '五合一反光板', d: '尺寸單上沒寫，先用 110 公分', w: 1.1, h: 1.1, rd: 1, solid: 1, use: ['refl'], y: 1.2, est: 1 },
  boom: { n: 'NTG-2＋挑桿', d: '看麥克風會不會入鏡、有沒有影子', w: .05, h: .28, solid: 1, use: ['ntg'], y: 2.2, nostand: 1 },
  flag: { n: '旗板 75×90', d: '擋掉不要的光', w: .75, h: .90, solid: 1, use: ['flag'], y: 1.8 },
};
const STOCK = { x300: ['LS 300X', 2], dome: ['Light Dome III', 1], boxw: ['文大柔光罩', 1], boxl: ['文大燈籠罩', 1], air: ['TP-S4A 氣柱罩', 1], t30x: ['PavoTube II 30X', 1], t30c: ['PavoTube 30C', 1], t15c: ['PavoTube 15C', 1], mc: ['Aputure MC', 1], refl: ['五合一反光板', 1], flag: ['旗板', 1], ntg: ['RODE NTG-2', 1], stand: ['腳架（C-stand 3＋燈腳 2＋300X 附鋁腳 1）', 6], bag: ['砂袋', 3] };
const RFL = { white: ['白面', [.82, .82, .80]], silver: ['銀面', [.95, .95, .96]], gold: ['金面', [.95, .74, .40]], diff: ['柔光布', [.45, .45, .45]], black: ['黑面', [.03, .03, .03]] };
const cdAt = (F, k) => { const e = Object.entries(F.cd).map(([a, b]) => [+a, b]).sort((a, b) => a[0] - b[0]); if (k <= e[0][0]) return e[0][1]; for (let i = 1; i < e.length; i++) if (k <= e[i][0]) return mix(e[i - 1][1], e[i][1], (k - e[i - 1][0]) / (e[i][0] - e[i - 1][0])); return e[e.length - 1][1]; };
/* ---- 小模型：方塊、圓柱、旋轉體組成 ---- */
class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.o = [0, 0, 0]; }
  at(o, m) { this.o = o; this.m = m || M3.I(); return this; }
  v(p, n, c, r) { const q = add(M3.v(this.m, p), this.o), k = M3.v(this.m, n); this.p.push(...q); this.n.push(...k); this.c.push(...c); this.a.push(r); return this.p.length / 3 - 1; }
  quad(a, b, c, d, col, r = .5) { const n = unit(cross(sub(b, a), sub(d, a))), k = [a, b, c, d].map(q => this.v(q, n, col, r)); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); return this; }
  box(a, b, col, r = .5) { const [x, y, z] = a, [X, Y, Z] = b; this.quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], col, r); this.quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], col, r); this.quad([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], col, r); this.quad([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], col, r); this.quad([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z], col, r); return this.quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], col, r); }
  /* 沿 +z 的旋轉體：prof = [[z,半徑,顏色?],…] */
  turn(prof, col, r = .5, nu = 18) { for (let j = 0; j < prof.length - 1; j++) { const [z0, r0, c0] = prof[j], [z1, r1] = prof[j + 1], C = c0 || col, n = unit([z1 - z0, 0, r0 - r1]); const k = []; for (let i = 0; i <= nu; i++) { const t = i / nu * 2 * PI, x = Math.cos(t), y = Math.sin(t); k.push([this.v([x * r0, y * r0, z0], [x * n[0], y * n[0], n[2]], C, r), this.v([x * r1, y * r1, z1], [x * n[0], y * n[0], n[2]], C, r)]); } for (let i = 0; i < nu; i++) this.i.push(k[i][0], k[i + 1][0], k[i + 1][1], k[i][0], k[i + 1][1], k[i][1]); } return this; }
  rod(a, b, rd, col, r = .35, nu = 8) { const d = sub(b, a), L = len(d), o = this.o, m = this.m; this.o = add(M3.v(m, a), o); this.m = M3.mul(m, M3.from([0, 0, 1], unit(d))); this.turn([[0, 0], [0, rd], [L, rd], [L, 0]], col, r, nu); this.o = o; this.m = m; return this; }
  geo() { const T = THREE, g = new T.BufferGeometry(), n = this.p.length / 3, N = new Int8Array(n * 4), C = new Uint8Array(n * 4), A = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { N[i * 4 + k] = this.n[i * 3 + k] * 127; C[i * 4 + k] = Math.sqrt(clamp(this.c[i * 3 + k], 0, 1)) * 255; } A[i * 4 + 1] = this.a[i] * 255; } g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('aux', new T.BufferAttribute(A, 4, false)); g.setAttribute('tex', new T.BufferAttribute(new Float32Array(n * 2).fill(-1), 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(this.i), 1)); return g; }
}
const K_ = { blk: [.018, .018, .019], dk: [.035, .036, .038], gry: [.18, .18, .185], stl: [.55, .56, .58], wht: [.80, .80, .77], sil: [.72, .73, .75], red: [.5, .03, .02], glass: [.01, .012, .03], bag: [.05, .05, .055], fab: [.72, .72, .70], org: [.6, .16, .02] };
/* 攝影機：鏡頭朝 +z，原點在感光元件中心 */
function camGeo(cam, lens, mist) {
  const C = CAMS[cam], L = LENSES[C.fixed || lens], m = new Mesher(), [w, h, d] = C.size;
  if (cam === 'ax43') { m.box([-w / 2, -h / 2, -.09], [w / 2, h / 2 - .01, .035], K_.blk, .5); m.turn([[.035, .034], [.07, .032], [.07, .024], [.062, .022], [.062, 0, K_.glass]], K_.dk, .35); m.box([-w / 2 - .012, -.03, -.08], [-w / 2, .035, .02], K_.dk); return m.geo(); }
  m.box([-w / 2 + .02, -h / 2, -.03], [w / 2, h / 2 - .012, .018], C.cage ? K_.gry : K_.blk, .5); m.box([-w / 2 - .002, -h / 2, -.03], [-w / 2 + .036, h / 2 - .02, .038], K_.blk, .7); if (cam === 'a7s3') m.box([-.022, h / 2 - .014, -.028], [.03, h / 2 + .008, .012], K_.blk); m.box([-w / 2 + .03, -h / 2 + .01, -.034], [w / 2 - .02, h / 2 - .02, -.03], K_.glass, .15);
  const [D, len0] = L.size, r = D / 2, z = .018; m.turn([[z, r * .74], [z + .012, r * .80], [z + .02, r * .92], [z + len0 * .35, r * .92], [z + len0 * .36, r * .97], [z + len0 * .62, r * .97], [z + len0 * .63, r * .9], [z + len0 * .70, r], [z + len0, r], [z + len0, r * .84], [z + len0 - .012, r * .80], [z + len0 - .012, 0, K_.glass]], K_.blk, .42, 22);
  if (mist) m.turn([[z + len0, L.fil === 82 ? r * .98 : .044], [z + len0 + .006, .044], [z + len0 + .006, .040], [z + len0 + .004, 0, [.02, .02, .02]]], K_.dk, .2, 20);
  if (C.cage) { const g = K_.dk; m.box([w / 2 + .002, -h / 2 - .008, -.02], [w / 2 + .012, h / 2 + .006, .012], g); m.box([-w / 2 + .03, h / 2 - .008, -.02], [w / 2 + .012, h / 2 + .004, .008], g); m.box([-.02, h / 2 + .05, -.07], [.012, h / 2 + .072, .06], g); m.rod([-.004, h / 2, .03], [-.004, h / 2 + .055, .03], .007, g); m.box([-.07, h / 2 + .085, -.075], [.07, h / 2 + .165, -.05], K_.blk, .3); m.box([-.063, h / 2 + .092, -.0762], [.063, h / 2 + .158, -.075], K_.glass, .1); m.rod([-.004, h / 2 + .07, -.05], [-.004, h / 2 + .09, -.06], .006, g); }
  return m.geo();
}
function tripodGeo(h, up, spin) { const m = new Mesher(), t = Math.max(.12, h - up), sp = Math.min(.62, .18 + t * .28); for (let i = 0; i < 3; i++) { const a = spin + i * 2 * PI / 3 + PI / 6, x = Math.sin(a), z = Math.cos(a), f = [x * sp, .012, z * sp], q = [x * .045, t, z * .045], k = lerp3(q, f, .5); m.rod(q, k, .017, K_.blk, .4, 8); m.rod(k, f, .012, K_.gry, .35, 8); m.box([f[0] - .02, 0, f[2] - .02], [f[0] + .02, .02, f[2] + .02], K_.dk); } m.rod([0, t - .02, 0], [0, t + .02, 0], .055, K_.dk); m.at([0, 0, 0], M3.y(spin)).box([-.045, t + .02, -.05], [.045, t + up - .02, .05], K_.blk); m.rod([.04, t + .05, -.04], [.09, t - .02, -.40], .007, K_.gry); return m.geo(); }
function standGeo(h, kind) {
  const m = new Mesher(), S = K_.stl; if (kind === 'c') { for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + .4, x = Math.sin(a), z = Math.cos(a), y = .16 + i * .045; m.rod([0, y + .1, 0], [x * .07, y + .1, z * .07], .012, S); m.rod([x * .07, y + .1, z * .07], [x * .12, .03, z * .12], .012, S); m.rod([x * .12, .03, z * .12], [x * .48, .013, z * .48], .012, S); } const t = Math.min(h, 1.32); m.rod([0, .1, 0], [0, t * .98, 0], .0175, S, .25); if (h > 1.3) m.rod([0, 1.25, 0], [0, Math.min(h, 2.25), 0], .015, S, .25); if (h > 2.2) m.rod([0, 2.2, 0], [0, h, 0], .0125, S, .25); m.box([-.03, t - .05, -.03], [.05, t, .03], K_.gry); m.at([.17, .06, .1], M3.y(.5)).box([-.17, 0, -.09], [.17, .1, .09], K_.bag, .95); }
  else { for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + .9, x = Math.sin(a), z = Math.cos(a); m.rod([x * .02, .55, z * .02], [x * .46, .012, z * .46], .009, K_.dk); m.rod([0, .22, 0], [x * .23, .28, z * .23], .006, K_.dk); } m.rod([0, .15, 0], [0, h, 0], .013, K_.dk); }
  return m.geo();
}
/* 燈頭：光往 +z 射，原點在發光面中心。回傳 [外殼, 發光面] */
function headGeo(t, hz, rf) {
  const m = new Mesher(), g = new Mesher(), F = FX[t], cob = z => { m.box([-.107, -.09, z - .30], [.107, .09, z - .02], K_.blk, .45); m.box([-.108, -.02, z - .28], [.108, .02, z - .05], K_.gry); m.rod([-.12, 0, z - .16], [-.12, -.20, z - .16], .01, K_.dk); m.rod([.12, 0, z - .16], [.12, -.20, z - .16], .01, K_.dk); m.rod([-.12, -.20, z - .16], [.12, -.20, z - .16], .012, K_.dk); };
  if (t === 'dome') { m.turn([[-.60, .08], [-.45, .22], [-.24, .36], [-.03, .445], [0, .445], [0, .435]], K_.blk, .8, 32); g.turn([[-.004, .437], [-.004, 0]], [.8, .8, .8], .9, 32); cob(-.60); }
  else if (t === 'hyper') { m.turn([[-.17, .05], [-.12, .07], [0, .09], [0, .085]], K_.sil, .3, 24); g.turn([[-.10, .06], [-.10, 0]], [.8, .8, .5], .9, 20); cob(-.16); } else if (t === 'bare') { m.turn([[-.03, .075], [0, .075], [0, .03]], K_.dk, .5, 20); g.turn([[-.005, .03], [-.005, 0]], [.8, .8, .5], .9, 16); cob(-.02); }
  else if (t === 'box') { const q = (a, b, c, d) => m.quad(a, b, c, d, K_.blk, .8), A = [[-.3, -.45, 0], [.3, -.45, 0], [.3, .45, 0], [-.3, .45, 0]], B = A.map(v => [v[0] * .25, v[1] * .18, -.38]); for (let i = 0; i < 4; i++) q(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]); g.quad([-.295, -.445, -.004], [.295, -.445, -.004], [.295, .445, -.004], [-.295, .445, -.004], [.8, .8, .8], .9); cob(-.38); }
  else if (t === 'lantern') { const p = []; for (let i = 0; i <= 14; i++) { const a = PI * i / 14; p.push([-.31 * Math.cos(a), .31 * Math.sin(a)]); } g.at([0, 0, 0], M3.x(-PI / 2)).turn(p, [.8, .8, .8], .9, 24); m.at([0, 0, 0], M3.x(-PI / 2)); m.turn([[.29, .10], [.33, .10], [.33, 0]], K_.dk, .5, 16); m.at([0, .33, 0], M3.x(-PI / 2)).box([-.107, -.09, .02], [.107, .09, .30], K_.blk); }
  else if (F.k === 3) { const v = hz ? M3.mul(M3.z(PI / 2), M3.x(-PI / 2)) : M3.x(-PI / 2), L = F.h, r = F.w / 2; g.at([0, 0, 0], v).turn(t === 'air' ? [[-L / 2 + .03, r * .7], [-L / 2 + .10, r], [L / 2 - .10, r], [L / 2 - .03, r * .7]] : [[-L / 2 + .06, r], [L / 2 - .06, r]], [.8, .8, .8], .9, t === 'air' ? 20 : 12); m.at([0, 0, 0], v); for (const s of [-1, 1]) m.turn([[s * L / 2, 0], [s * L / 2, r * (t === 'air' ? .7 : 1.05)], [s * (L / 2 - (t === 'air' ? .035 : .065)), r * (t === 'air' ? .7 : 1.05)]], K_.dk, .5, 12); }
  else if (t === 'mc') { m.box([-.0465, -.0305, -.017], [.0465, .0305, -.001], K_.blk); g.quad([-.043, -.027, 0], [.043, -.027, 0], [.043, .027, 0], [-.043, .027, 0], [.8, .8, .8], .9); }
  else if (t === 'refl') { const c = RFL[rf || 'white'][1]; m.turn([[.004, .55], [.004, 0]], c, rf === 'silver' || rf === 'gold' ? .35 : .85, 36); m.turn([[-.004, 0], [-.004, .55], [.004, .55]], rf === 'black' ? K_.wht : K_.blk, .8, 36); } else if (t === 'boom') { m.turn([[-.02, 0], [-.02, .024], [.24, .028], [.27, .018], [.28, 0]], [.05, .05, .05], .95, 14); m.rod([0, .0, -.02], [0, .75, -2.4], .012, K_.dk); } else if (t === 'flag') { m.box([-.375, -.45, -.004], [.375, .45, .004], K_.blk, .95); m.rod([-.375, -.52, 0], [-.375, .45, 0], .006, K_.stl); }
  return [m.geo(), F.solid ? null : g.geo()];
}
/* 演員手上的東西 */
function propGeo(k) {
  const m = new Mesher(); if (k === 'camera') { m.box([-.068, -.05, -.04], [.068, .045, .02], K_.blk); m.box([-.02, .04, -.035], [.025, .062, .01], K_.blk); m.turn([[.02, .034], [.05, .038], [.055, .042], [.13, .042], [.135, .044], [.20, .044], [.205, .046], [.215, .046]], K_.wht, .4, 22); m.turn([[.215, .050], [.30, .054], [.30, .049], [.22, .042], [.22, 0, K_.glass]], K_.wht, .45, 22); m.box([-.012, -.075, .07], [.012, -.04, .15], K_.wht); m.turn([[.056, .0425], [.060, .0432], [.066, .0425]], K_.red, .4, 20); }
  else if (k === 'phone') { m.box([-.036, -.074, -.004], [.036, .074, .004], K_.blk, .25); m.box([-.033, -.070, .0041], [.033, .070, .0045], [.10, .13, .18], .1); } else if (k === 'paper') m.box([-.105, -.148, -.001], [.105, .148, .001], K_.wht, .9);
  else if (k === 'tote') { m.box([-.055, -.36, -.17], [.055, 0, .17], [.74, .69, .58], .92); for (const s of [-1, 1]) for (const e of [-1, 1]) m.rod([s * .05, -.01, e * .09], [.02, .47, e * .02], .009, [.72, .66, .55], .9, 6); m.turn([[0, 0], [0, .02], [.004, .02]], K_.sil, .15, 14); }
  return m.geo();
}
