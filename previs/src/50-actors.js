/* ===== 5. 演員：骨架、姿勢、走位 ===== */
/* 姿勢用「四肢指向哪裡」來描述；人面向 +z，左手邊是 +x。數字是方向，不必是單位長 */
const POSES = {
  stand: { n: '站著', La: [.22, -1, .02], Lf: [.10, -1, .16], Ra: [-.22, -1, .02], Rf: [-.10, -1, .16], Ll: [.07, -1, .03], Rl: [-.08, -1, -.02], sway: .02 },
  smile: { n: '甜笑站姿', smile: 1, La: [.30, -.9, .1], Lf: [-.55, -.35, .55], Ra: [-.35, -.9, -.05], Rf: [.42, -.42, .12], Ll: [.03, -1, .10], Lk: [-.02, -1, -.02], Rl: [-.09, -1, -.02], hip: [0, 0, 5], sp: [0, 0, -5], head: [-2, 8, 6] },
  danceA: { n: '熱舞・舉手', smile: 1, La: [.62, .80, .15], Lf: [-.18, 1, .12], Ra: [-.92, -.10, .22], Rf: [.55, -.55, .40], Ll: [.34, -1, .10], Lk: [.10, -1, -.18], Rl: [-.30, -1, .06], Rk: [-.12, -1, -.14], hip: [0, -10, 7], sp: [0, 14, -10], head: [-6, -6, -6] },
  danceB: { n: '熱舞・比愛心', smile: 1, La: [.72, .10, .62], Lf: [-.86, .30, .36], Ra: [-.72, .10, .62], Rf: [.86, .30, .36], Ll: [.12, -1, .18], Lk: [.02, -1, -.18], Rl: [-.12, -1, -.03], hip: [0, 6, -6], sp: [0, 0, 6], head: [0, 0, 12] },
  danceC: { n: '熱舞・轉身甩髮', smile: 1, La: [.90, .25, -.30], Lf: [.60, .60, .10], Ra: [-.80, -.35, .30], Rf: [-.10, .30, .85], Ll: [.24, -1, -.22], Lk: [.05, -1, -.50], Rl: [-.12, -1, .12], hip: [0, 24, 4], sp: [0, 26, -4], head: [-4, -46, -8] },
  heart: { n: '眨眼比愛心', smile: 1, La: [.55, -.60, .50], Lf: [-.60, .75, .55], Ra: [-.55, -.60, .50], Rf: [.60, .75, .55], Ll: [.05, -1, .08], Rl: [-.08, -1, 0], hip: [0, 0, 5], sp: [0, -10, -4], head: [2, -14, -14] },
  five: { n: '擊掌', smile: 1, La: [.30, -1, -.05], Lf: [.10, -1, .30], Ra: [-.45, .62, .75], Rf: [-.05, 1, .35], Ll: [.10, -1, .16], Rl: [-.10, -1, -.18], sp: [-4, 6, 0], head: [-8, 0, 0] },
  bounce: { n: '扭屁股彈跳', La: [.85, .10, .35], Lf: [.45, 1, .15], Ra: [-.85, .10, .35], Rf: [-.45, 1, .15], Ll: [.30, -1, .42], Lk: [.05, -1, -.50], Rl: [-.30, -1, .42], Rk: [-.05, -1, -.50], hip: [0, 0, 12], sp: [4, 0, -14], head: [0, 0, 10], up: .06 },
  shield: { n: '張臂擋住', La: [1, -.02, .22], Lf: [1, .02, .30], Ra: [-1, -.02, .22], Rf: [-1, .02, .30], Ll: [.24, -1, .04], Rl: [-.24, -1, .04] },
  hold: { n: '雙手搭對方肩', La: [.24, -.42, .85], Lf: [-.06, .16, 1], Ra: [-.24, -.42, .85], Rf: [.06, .16, 1], Ll: [.13, -1, .03], Rl: [-.13, -1, -.03], head: [6, 0, 15] },
  tilt: { n: '歪頭定格', La: [.26, -1, .02], Lf: [.16, -1, .10], Ra: [-.26, -1, .02], Rf: [-.16, -1, .10], Ll: [.14, -1, 0], Rl: [-.14, -1, 0], head: [4, 0, 15] },
  shootS: { n: '坐著拿大砲', sit: 1, cam: 1, sp: [7, 0, 0], head: [2, 0, 0] },
  shoot: { n: '站著拍照', cam: 1, Ll: [.12, -1, .14], Rl: [-.12, -1, -.10], sp: [4, 0, 0] },
  sit: { n: '坐著', sit: 1, La: [.24, -.95, .22], Lf: [-.14, -.25, .95], Ra: [-.24, -.95, .22], Rf: [.14, -.25, .95], sp: [-3, 0, 0] },
  look: { n: '放下相機盯著看', sit: 1, cam: 2, sp: [4, 0, 0], head: [-3, 0, 0] },
  phone: { n: '低頭滑手機', La: [.18, -1, .10], Lf: [.05, -.9, .45], Ra: [-.22, -.95, .20], Rf: [.18, .35, .90], Ll: [.05, -1, .10], Rl: [-.08, -1, -.02], head: [26, 0, 0], sp: [6, 0, 0], prop: 'phone' },
  show: { n: '舉手機給對方看', La: [.20, -1, 0], Lf: [.10, -1, .15], Ra: [-.12, -.10, 1], Rf: [.05, .12, 1], Ll: [.12, -1, .06], Rl: [-.12, -1, -.05], prop: 'phone' },
  scared: { n: '按胸喘氣', La: [.45, -.80, .30], Lf: [-.85, .45, .35], Ra: [-.25, -1, .05], Rf: [-.05, -1, .22], Ll: [.06, -1, .05], Rl: [-.09, -1, -.03], sp: [6, 0, 0], head: [-14, 0, 0] },
  shrink: { n: '倒退抓緊包帶', La: [.42, -.85, .25], Lf: [-.62, .55, .55], Ra: [-.42, -.85, .25], Rf: [.52, .30, .70], Ll: [.08, -1, .22], Rl: [-.10, -1, -.30], Rk: [-.05, -1, -.45], sp: [-9, 0, 0], head: [8, 0, 0] },
  give: { n: '雙手遞東西', La: [.18, -.62, .75], Lf: [-.12, .02, 1], Ra: [-.18, -.62, .75], Rf: [.12, .02, 1], Ll: [.09, -1, .02], Rl: [-.09, -1, 0], sp: [8, 0, 0], head: [8, 0, 0] },
  grab: { n: '扣住手腕', La: [.30, -1, -.05], Lf: [.12, -1, .22], Ra: [-.10, -.30, 1], Rf: [.10, .02, 1], Ll: [.16, -1, .38], Lk: [.05, -1, -.12], Rl: [-.16, -1, -.36], sp: [10, 8, 0] },
  pulled: { n: '被扯住掙扎', La: [.35, .10, -.90], Lf: [.10, .25, -1], Ra: [-.75, .10, .60], Rf: [-.30, .80, .50], Ll: [.14, -1, .42], Lk: [.05, -1, -.35], Rl: [-.12, -1, -.25], sp: [8, -16, 0], head: [-6, 30, 0] },
  retch: { n: '扶牆乾嘔', La: [.60, -.10, .80], Lf: [.15, .50, .85], Ra: [-.10, -.90, .45], Rf: [.70, .30, .55], Ll: [.14, -1, .30], Lk: [.05, -1, -.30], Rl: [-.14, -1, -.05], hip: [22, 0, 0], sp: [26, 0, 0], head: [22, 0, 0] },
  cross: { n: '雙手抱胸', La: [.42, -.90, .30], Lf: [-.95, .10, .42], Ra: [-.42, -.90, .30], Rf: [.95, .22, .30], Ll: [.06, -1, .10], Rl: [-.09, -1, -.03], sp: [-2, 0, 0], head: [-3, 0, 0] },
  block: { n: '伸手攔人', La: [.95, -.08, .30], Lf: [1, .06, .22], Ra: [-.25, -.80, .45], Rf: [.10, .55, .80], Ll: [.18, -1, .10], Rl: [-.18, -1, -.10], prop: 'paper' },
  run: { n: '狂奔', La: [.25, -.80, -.70], Lf: [.05, -.20, .95], Ra: [-.25, -.75, .75], Rf: [.20, .85, .50], Ll: [.06, -.75, .75], Lk: [0, -1, -.45], Rl: [-.06, -1, -.45], Rk: [0, -.40, -1], sp: [16, 0, 0], head: [-10, 0, 0] },
  fallen: { n: '跌坐在地往後退', floor: .16, La: [.40, -.72, -.70], Lf: [.12, -1, -.18], Ra: [-.40, -.72, -.70], Rf: [-.12, -1, -.18], Ll: [.22, .42, 1], Lk: [.05, -1, .62], Rl: [-.24, .02, 1], Rk: [-.05, -.30, 1], hip: [-26, 0, 0], sp: [4, 0, 0], head: [16, 0, 0] },
  pinned: { n: '被壓制趴地', prone: 1, floor: .15, La: [.25, -.70, -.55], Lf: [-.75, -.10, -.40], Ra: [-.25, -.70, -.55], Rf: [.75, -.10, -.40], Ll: [.14, -1, 0], Rl: [-.16, -1, .03], head: [-14, 38, 0] },
  bend: { n: '彎腰扶人', La: [.22, -.95, .45], Lf: [.02, -.80, .65], Ra: [-.22, -.95, .45], Rf: [-.02, -.80, .65], Ll: [.16, -1, .30], Lk: [.05, -1, -.32], Rl: [-.16, -1, .06], hip: [30, 0, 0], sp: [22, 0, 0], head: [-8, 0, 0] },
  listen: { n: '舉手機錄影', La: [.20, -.75, .60], Lf: [-.05, .55, .85], Ra: [-.20, -.75, .60], Rf: [.05, .55, .85], Ll: [.10, -1, .04], Rl: [-.10, -1, -.03], prop: 'phone' },
  cheer: { n: '加油舉手', smile: 1, La: [.50, 1, .10], Lf: [.15, 1, .05], Ra: [-.50, 1, .10], Rf: [-.15, 1, .05], Ll: [.16, -1, .04], Rl: [-.16, -1, .04], head: [-8, 0, 0] },
};
/* 每個角色能用的姿勢（其餘也能選，排後面） */
const CASTINFO = {
  coco: { n: '可可', full: '林可芯・24 歲', d: '亮橘短版啦啦隊服，右膝膚色貼布', c: '#ff7a2f', prop: 'tote', first: ['smile', 'danceA', 'danceB', 'danceC', 'heart', 'five', 'scared', 'shrink', 'pulled', 'fallen', 'phone', 'stand'] },
  girl: { n: '啦啦隊員', full: '同隊隊員', d: '亮橘隊服，長髮', c: '#ffa25e', first: ['danceA', 'danceB', 'danceC', 'cheer', 'smile', 'stand'] },
  kda: { n: 'K大', full: '陳冠廷・32 歲', d: '細框眼鏡、深色外套、白色大砲', c: '#6db3ff', first: ['shootS', 'look', 'sit', 'shoot', 'stand', 'show', 'grab', 'give', 'tilt'] },
  mascot: { n: '吉祥物', full: '裂嘴笑頭套＋黑風衣', d: '前段是工讀生，後段頭套裡是 K大', c: '#e9e2d2', first: ['bounce', 'five', 'shield', 'hold', 'tilt', 'bend', 'stand'] },
  kda_nohead: { n: 'K大（摘頭套）', full: '穿黑工作風衣', d: 'S17 摘下頭套之後', c: '#8d9bb0', first: ['tilt', 'stand', 'hold'] },
  otaku: { n: '阿宅', full: '25 歲', d: '23 號球衣，微胖', c: '#f3d35b', first: ['sit', 'cheer', 'stand', 'listen', 'pinned'] },
  hood: { n: '灰連帽男', full: '其實是阿宅', d: '灰色連帽外套、黑口罩', c: '#a6abb2', first: ['shoot', 'run', 'pinned', 'stand'] },
  boss: { n: '張姐', full: '38 歲・經紀人', d: '黑西裝白襯衫', c: '#d98ab0', first: ['cross', 'stand', 'phone'] },
  guard: { n: '駐衛警', full: '甲／乙', d: '深藍制服', c: '#7f93c8', first: ['block', 'bend', 'run', 'stand'] },
};
let CAST = null; const BI = {};
async function loadCast(base) {
  const [j, b] = await Promise.all([fetch(base + 'cast.json').then(r => r.json()), getBin(base + 'cast-bin.json')]); j.bones.forEach((n, i) => BI[n] = i); CAST = { par: j.par, bones: j.bones, m: {} };
  for (const k in j.cast) {
    const e = j.cast[k], A = (T, n) => new T(b, e[n][0], e[n][1]), m = { n: e.n, h: e.h, eye: e.eye, J: e.J, p: A(Int16Array, 'p'), w: A(Uint8Array, 'w'), b: A(Uint8Array, 'b'), c: A(Uint8Array, 'c'), u: A(Uint8Array, 'u'), i: A(Uint16Array, 'i'), mi: A(Uint16Array, 'mi'), md: A(Int8Array, 'md') };
    /* 同位置的點共用法線，接縫才不會有稜線 */
    const map = new Map(), g = m.g = new Uint16Array(m.n); let q = 0; for (let i = 0; i < m.n; i++) { const s = m.p[i * 3] + ',' + m.p[i * 3 + 1] + ',' + m.p[i * 3 + 2]; let v = map.get(s); if (v === undefined) map.set(s, v = q++); g[i] = v; } m.ng = q; CAST.m[k] = m;
  }
  return CAST;
}
/* 兩段骨頭伸到目標點：回傳上段與下段方向 */
function reach(S, T, l1, l2, pole) { let d = sub(T, S), L = clamp(len(d), Math.abs(l1 - l2) + .01, l1 + l2 - .004); d = unit(d); const a = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)); let u = sub(pole, mul(d, dot(pole, d))); u = unit(u); const E = add(add(S, mul(d, a)), mul(u, h)); return [unit(sub(E, S)), unit(sub(add(S, mul(d, L)), E))]; }
/* 算出每根骨頭的旋轉與位置。walk：{t 週期, k 步幅}；seat：椅面高度（相對腳底） */
function solve(kind, a, walk) {
  const m = CAST.m[kind], J = m.J, P = { ...(POSES[a.pose] || POSES.stand) }, R = [], T = [], E = (x, y, z) => M3.mul(M3.y(rad(y)), M3.mul(M3.x(rad(x)), M3.z(rad(-z)))), hd = a.head || [0, 0];
  if (walk) { const s = Math.sin(walk.t), c = Math.cos(walk.t), k = walk.k; P.Ll = [.05, -1, .42 * k * s]; P.Lk = [.02, -1, .42 * k * s - .55 * k * Math.max(0, c) - .06]; P.Rl = [-.05, -1, -.42 * k * s]; P.Rk = [-.02, -1, -.42 * k * s - .55 * k * Math.max(0, -c) - .06]; if (!P.cam && !['shield', 'hold', 'block', 'phone', 'listen', 'show'].includes(a.pose)) { P.La = [.20, -1, -.34 * k * s]; P.Lf = [.08, -1, -.34 * k * s + .28]; P.Ra = [-.20, -1, .34 * k * s]; P.Rf = [-.08, -1, .34 * k * s + .28]; } P.sit = 0; P.floor = 0; P.hip = [k > 1.1 ? 8 : 0, 0, 2.5 * s]; P.sp = [k > 1.1 ? 8 : 2, 5 * s, -2.5 * s]; }
  if (P.sit) { P.Ll = [.16, -.12, 1]; P.Lk = [.03, -1, .06]; P.Rl = [-.16, -.12, 1]; P.Rk = [-.03, -1, .06]; }
  const hip = P.hip || [0, 0, 0], sp = P.sp || [0, 0, 0], he = P.head || [0, 0, 0], set = (n, r) => { const i = BI[n]; R[i] = r; }, pr = i => CAST.par[i];
  let root = E(...hip); if (P.prone) root = M3.x(rad(88)); set('root', root); const s3 = E(sp[0] / 3, sp[1] / 3, sp[2] / 3); set('sp1', M3.mul(root, s3)); set('sp2', M3.mul(R[BI.sp1], s3)); set('sp3', M3.mul(R[BI.sp2], s3));
  const face = M3.mul(P.prone ? root : M3.y(rad(hip[1] + sp[1] * .5)), E(he[0] - hd[1], he[1] + hd[0], he[2])); set('neck', M3.mul(R[BI.sp3], M3.I())); if (!P.prone) { const n = M3.v(R[BI.sp3], [0, 1, 0]); set('neck', M3.mul(M3.y(rad((hip[1] + sp[1] + he[1] + hd[0]) * .5)), M3.from([0, 1, 0], unit([n[0] * .5, 1, n[2] * .5])))); } set('head', face);
  /* 先算軀幹位置 */
  const pos = n => { const i = BI[n], q = pr(i); if (T[i]) return T[i]; if (q < 0) return T[i] = J[0].slice(); const b = pos(CAST.bones[q]); return T[i] = add(b, M3.v(R[q], sub(J[i], J[q]))); };
  for (const s of 'LR') set('clav.' + s, M3.mul(R[BI.sp3], M3.z(0)));
  const body = P.prone ? root : M3.y(rad(hip[1] + sp[1] * .7)), rest = (a, b) => sub(J[BI[b]], J[BI[a]]);
  const eye = () => add(pos('head'), M3.v(R[BI.head], sub(m.eye, J[BI.head])));
  let prop = P.prop ? { k: P.prop } : null;
  for (const s of 'LR') {
    let ua, la; const S = pos('uarm.' + s), l1 = len(rest('uarm.' + s, 'larm.' + s)), l2 = len(rest('larm.' + s, 'hand.' + s)), sg = s === 'L' ? 1 : -1;
    if (P.cam) { /* 右手握機身、左手托鏡頭 */
      const e = P.cam === 1 ? add(eye(), M3.v(face, [0, -.035, .085])) : add(pos('sp1'), M3.v(body, [0, .16, .34])), f = P.cam === 1 ? face : M3.mul(body, M3.x(rad(22))); prop = { k: 'camera', p: e, r: f };
      [ua, la] = reach(S, add(e, M3.v(f, s === 'R' ? [-.105, -.03, -.045] : [.02, -.095, .15])), l1, l2, s === 'R' ? [-.55, -1, -.1] : [.25, -1, .1]);
    } else { ua = M3.v(body, P[s + 'a'] || [sg * .22, -1, 0]); la = M3.v(body, P[s + 'f'] || [sg * .12, -1, .15]); }
    const r1 = M3.mul(M3.from(M3.v(R[BI['clav.' + s]], rest('uarm.' + s, 'larm.' + s)), ua), R[BI['clav.' + s]]); set('uarm.' + s, r1); const r2 = M3.mul(M3.from(M3.v(r1, rest('larm.' + s, 'hand.' + s)), la), r1); set('larm.' + s, r2); set('hand.' + s, r2);
    const ul = M3.v(P.prone ? root : M3.y(rad(hip[1])), P[s + 'l'] || [sg * .08, -1, 0]), ll = M3.v(P.prone ? root : M3.y(rad(hip[1])), P[s + 'k'] || P[s + 'l'] || [sg * .08, -1, 0]), base = P.prone ? root : M3.y(rad(hip[1]));
    const q1 = M3.mul(M3.from(M3.v(base, rest('uleg.' + s, 'lleg.' + s)), ul), base); set('uleg.' + s, q1); const q2 = M3.mul(M3.from(M3.v(q1, rest('lleg.' + s, 'foot.' + s)), ll), q1); set('lleg.' + s, q2);
    set('foot.' + s, P.prone ? M3.mul(root, M3.x(rad(55))) : P.floor ? M3.mul(q2, M3.x(rad(-12))) : walk ? M3.mul(M3.x(rad(clamp(deg(Math.atan2(-ll[2], -ll[1])) * -.55, -25, 40))), base) : base);
  }
  for (const n of CAST.bones) pos(n);
  /* 落地 */
  let y = 1e9; const sole = J[BI['foot.L']][1]; for (const s of 'LR') { const f = BI['foot.' + s], t = add(T[f], M3.v(R[f], [0, -sole, .10])), h = add(T[f], M3.v(R[f], [0, -sole, -.05])); y = Math.min(y, t[1], h[1]); }
  let dy = P.floor ? P.floor - T[0][1] + (P.prone ? 0 : 0) : -y; if (P.sit) dy = (a.seat || .44) + .095 - T[0][1]; if (P.up) dy += P.up; for (const t of T) t[1] += dy; if (prop && prop.p) prop.p = [prop.p[0], prop.p[1] + dy, prop.p[2]];
  return { R, T, prop, eye: [0, 1, 2].map(k => (add(T[BI.head], M3.v(R[BI.head], sub(m.eye, J[BI.head]))))[k]), smile: a.smile !== undefined ? a.smile : P.smile || 0, sit: !!P.sit };
}
/* 把網格依骨架變形；輸出位置與法線（local） */
function skinMesh(kind, S, P, N) {
  const m = CAST.m[kind], J = m.J, nb = CAST.bones.length, A = new Float32Array(nb * 12), n = m.n; for (let b = 0; b < nb; b++) { const r = S.R[b], o = sub(S.T[b], M3.v(r, J[b])); for (let i = 0; i < 3; i++) { A[b * 12 + i * 4] = r[i * 3]; A[b * 12 + i * 4 + 1] = r[i * 3 + 1]; A[b * 12 + i * 4 + 2] = r[i * 3 + 2]; A[b * 12 + i * 4 + 3] = o[i]; } }
  let src = m.p; if (S.smile) { src = m._s || (m._s = new Float32Array(n * 3)); src.set(m.p); for (let i = 0; i < m.mi.length; i++) for (let k = 0; k < 3; k++) src[m.mi[i] * 3 + k] += m.md[i * 3 + k] * S.smile; }
  for (let i = 0; i < n; i++) { const x = src[i * 3] * 1e-4, y = src[i * 3 + 1] * 1e-4, z = src[i * 3 + 2] * 1e-4; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const w = m.w[i * 4 + k] / 255; if (!w) break; const q = m.b[i * 4 + k] * 12; a += w * (A[q] * x + A[q + 1] * y + A[q + 2] * z + A[q + 3]); b += w * (A[q + 4] * x + A[q + 5] * y + A[q + 6] * z + A[q + 7]); c += w * (A[q + 8] * x + A[q + 9] * y + A[q + 10] * z + A[q + 11]); } P[i * 3] = a; P[i * 3 + 1] = b; P[i * 3 + 2] = c; }
  const G = m._n || (m._n = new Float32Array(m.ng * 3)); G.fill(0); const I = m.i, g = m.g; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const v of [I[i], I[i + 1], I[i + 2]]) { const q = g[v] * 3; G[q] += x; G[q + 1] += y; G[q + 2] += z; } }
  for (let i = 0; i < n; i++) { const q = g[i] * 3, l = Math.hypot(G[q], G[q + 1], G[q + 2]) || 1; N[i * 4] = G[q] / l * 32767; N[i * 4 + 1] = G[q + 1] / l * 32767; N[i * 4 + 2] = G[q + 2] / l * 32767; }
}
