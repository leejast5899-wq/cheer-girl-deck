/* ===== 10d. 在畫面上直接抓人：拖著搬、拖圈上的點轉身、旁邊四顆鍵 ===== */
let RING = null, ABUSY = false, barFor = '';
function hitActor(p) { let b = null, bd = 60; const [o] = rayAt(p), tf = 2 * Math.tan(viewNow().fov / 2); for (const [id, g] of walkers) { const w = g.pos; if (!w) continue; for (const y of [.25, .7, 1.15, g.so && g.so.sit ? 1.25 : 1.6]) { const q = [w.x, w.y + y, w.z], s = px2(q); if (!s) continue; const d = Math.hypot(s[0] - p[0], s[1] - p[1]), lim = Math.max(18, .3 / len(sub(q, o)) / tf * VH); if (d < Math.min(bd, lim)) { bd = d; b = id; } } } return b; }
/* 放到椅子上就坐下，離開椅子就站起來 */
function seatSnap(it, [x, y, z]) { const o = { ...it, x, y, z, seat: null }, s = nearSeat(x, y, z, .34), sit = (POSES[it.pose] || {}).sit; if (s != null && !items('actor').some(q => q.id !== it.id && !q.off && q.seat === s)) { o.seat = s; if (!sit) { o.ps = it.pose; o.pose = CASTINFO[it.who].first.find(k => POSES[k].sit) || 'sit'; } } else if (sit) o.pose = it.ps && POSES[it.ps] && !POSES[it.ps].sit ? it.ps : 'stand'; return o; }
/* 面向某個點；坐著的人只轉頭 */
function faceTo(it, p, live) { const w = actorBase(it), a = Math.atan2(p[0] - w.x, p[2] - w.z); if (it.seat != null && (POSES[it.pose] || {}).sit && SEATS[it.seat]) { const d = a - SEATS[it.seat].ry; eA(it.id, o => o.hy = Math.round(clamp(deg(Math.atan2(Math.sin(d), Math.cos(d))), -80, 80)), live); } else eA(it.id, o => o.ry = a, live); wake(); }
function grabStart(g, p) {
  if (luxOn || S.play || S.follow || g.b) return; const a = sel('actor'); if (a && RING && RING.id === a.id && RING.h && Math.hypot(RING.h[0] - p[0], RING.h[1] - p[1]) < (COARSE ? 26 : 16)) { g.grab = { id: a.id, kind: 'turn', now: true }; return; }
  const id = hitActor(p); if (!id) return; const w = actorBase(item(id)), f = px2([w.x, w.y, w.z]) || p, gb = g.grab = { id, kind: 'move', off: [f[0] - p[0], clamp(f[1] - p[1], -40, 200)], now: !!a && a.id === id };
  /* 還沒選到的人要按住一下才抓得起來，才不會一轉鏡頭就把人拖走 */
  if (!gb.now) gb.T = setTimeout(() => { if (g.grab === gb && g.mv < 14) { gb.now = gb.held = true; select(id); if (navigator.vibrate) navigator.vibrate(12); } }, 240);
}
function actorDrag(gb, p) {
  const it = item(gb.id); if (!it) return; touch(); if (!gb.moved) { gb.moved = true; ABUSY = true; $('abar').hidden = true; }
  if (gb.kind === 'turn') { const w = actorBase(it), [o, d] = rayAt(p), t = (w.y - o[1]) / d[1]; if (t > 0 && t < 80) faceTo(it, [o[0] + d[0] * t, 0, o[2] + d[2] * t], true); return; }
  const hit = floorHit([p[0] + gb.off[0], p[1] + gb.off[1]]); if (!hit || hit.t > 70) return; Store.drag(S.scene, it.id, { ...seatSnap(it, [clamp(hit.p[0], G0.lim[0], G0.lim[2]), hit.p[1], clamp(hit.p[2], G0.lim[1], G0.lim[3])]), id: undefined }); syncActors(); syncLights(false); tags(); wake();
}
function grabEnd(g) { const gb = g && g.grab; if (!gb) return false; clearTimeout(gb.T); g.grab = null; ABUSY = false; if (gb.moved) { commit(gb.id); syncLights(); ringDraw(); return true; } ringDraw(); return !!gb.held; }
/* 腳下的圈、轉身的小圓點、旁邊的四顆鍵 */
function ringDraw() {
  const sv = $('ring'), bar = $('abar'), a = !S.play && !S.follow && sel('actor'), g = a && walkers.get(a.id), w = g && g.pos; if (!w) { if (sv.firstChild) sv.replaceChildren(); bar.hidden = true; RING = null; barFor = ''; return; }
  const seated = a.seat != null && g.so && g.so.sit, ry = w.ry + (seated ? rad(a.hy || 0) : 0), col = seated ? '#f2c21a' : '#f4f2ea', P = []; for (let i = 0; i < 30; i++) { const t = i / 30 * 6.2832, s = px2([w.x + Math.cos(t) * .5, w.y + .04, w.z + Math.sin(t) * .5]); if (!s) { P.length = 0; break; } P.push(s[0].toFixed(1) + ' ' + s[1].toFixed(1)); }
  const hp = px2([w.x + Math.sin(ry) * .85, w.y + .04, w.z + Math.cos(ry) * .85]), e0 = px2([w.x + Math.sin(ry) * .5, w.y + .04, w.z + Math.cos(ry) * .5]); RING = { id: a.id, h: P.length ? hp : null };
  sv.innerHTML = P.length ? `<path d="M${P.join('L')}Z" fill="${seated ? 'rgba(242,194,26,.2)' : 'rgba(244,242,234,.14)'}" stroke="${col}" stroke-width="2.5"/>` + (hp && e0 ? `<path d="M${e0[0].toFixed(1)} ${e0[1].toFixed(1)}L${hp[0].toFixed(1)} ${hp[1].toFixed(1)}" stroke="${col}" stroke-width="2.5"/><circle cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="9" fill="#151617" stroke="${col}" stroke-width="3"/>` : '') : '';
  if (barFor !== a.id) { barFor = a.id; const b = (k, t, f) => h('button', { type: 'button', on: { click: () => { touch(); f(item(barFor)); } } }, ic(k, 22), t); bar.replaceChildren(b('rr', '轉身', q => eA(q.id, o => { if (o.seat != null && (POSES[o.pose] || {}).sit) o.hy = (((o.hy || 0) + 80 + 40) % 200) - 80; else o.ry = (o.ry || 0) - PI / 4; })), b('man', '姿勢', () => { setTab('cast'); sheet(true); const e = $('poses'); if (e) scrTo(e); }), b('eye', '看鏡頭', q => { const c = curCam(); if (c) faceTo(q, c.p); }), b('trash', '拿掉', q => { Store.put(S.scene, q.id, null); S.sel = null; refresh(); say('拿掉了，按復原可以放回來'); })); }
  const hd = px2([w.x, w.y + (g.so && g.so.sit ? 1.3 : 1.8), w.z]), ft = px2([w.x, w.y, w.z]); if (ABUSY || !hd || !ft) { bar.hidden = true; return; } bar.hidden = false;
  /* 放在人的旁邊，不要蓋到頭、腳和轉身的小圓點 */
  const bw = bar.offsetWidth || 116, bh = bar.offsetHeight || 106, gap = Math.max(40, Math.abs(ft[1] - hd[1]) * .24), right = hd[0] + gap + bw < VW - 6 || hd[0] - gap - bw < 6; bar.style.transform = `translate(${clamp(right ? hd[0] + gap : hd[0] - gap - bw, 6, Math.max(6, VW - bw - 6)).toFixed(0)}px,${clamp((hd[1] + ft[1]) / 2 - bh / 2, 54, Math.max(54, VH - bh - 6)).toFixed(0)}px)`;
}
/* ---- 姿勢小圖：用骨架畫火柴人 ---- */
const thumbs = new Map(), STANDK = new Set(['stand', 'smile', 'tilt', 'shoot', 'phone', 'show', 'scared', 'shrink', 'give', 'cross', 'listen', 'hold']), POSE_G = [['站著', k => !POSES[k].sit && STANDK.has(k)], ['坐著', k => POSES[k].sit], ['動作', k => !POSES[k].sit && !STANDK.has(k)]];
function poseThumb(who, pose) {
  const key = who + '.' + pose; if (thumbs.has(key)) return thumbs.get(key); let url = '';
  try { const so = solve(who, { pose, head: [0, 0], seat: SEATH }, null), T = so.T, par = CAST.par, W = 108, H = 120, c = document.createElement('canvas'), x = c.getContext('2d'), cs = Math.cos(.5), sn = Math.sin(.5), pj = p => [-(p[0] * cs - p[2] * sn), p[1]], Q = T.map(p => p && pj(p)), e = pj(so.eye); c.width = W; c.height = H;
    let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const q of [...Q, [e[0], e[1] + .16], [e[0], e[1] - .1]]) if (q) { a0 = Math.min(a0, q[0]); a1 = Math.max(a1, q[0]); b0 = Math.min(b0, q[1]); b1 = Math.max(b1, q[1]); }
    const k = Math.min(58, (W - 26) / Math.max(.3, a1 - a0), (H - 22) / Math.max(.3, b1 - b0)), X = v => W / 2 + (v - (a0 + a1) / 2) * k, Y = v => H - 11 - (v - b0) * k; x.strokeStyle = x.fillStyle = '#f4f2ea'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round';
    x.beginPath(); for (let i = 0; i < Q.length; i++) { const q = par[i]; if (q >= 0 && Q[i] && Q[q]) { x.moveTo(X(Q[q][0]), Y(Q[q][1])); x.lineTo(X(Q[i][0]), Y(Q[i][1])); } } x.stroke(); x.beginPath(); x.arc(X(e[0]), Y(e[1] + .03), Math.max(9, .115 * k), 0, 7); x.fill(); url = c.toDataURL(); } catch (err) { url = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; }
  thumbs.set(key, url); return url;
}
function poseGrid(a) { const C = CASTINFO[a.who], ord = [...C.first, ...Object.keys(POSES).filter(k => !C.first.includes(k))]; return h('div', { id: 'poses' }, POSE_G.map(([t, f]) => { const L = ord.filter(f); return L.length ? [h('h3', { text: t }), h('div', { cls: 'pg' }, L.map(k => h('button', { type: 'button', cls: 'po', 'aria-pressed': String(k === a.pose), on: { click: () => setPose(a, k) } }, h('img', { src: poseThumb(a.who, k), alt: '', width: 54, height: 60 }), h('span', { text: POSES[k].n }))))] : null; })); }
function lookRow(a) { const O = items('actor').filter(q => !q.off && q.id !== a.id && faceOf(q.id)), c = curCam(); return [h('h3', { text: '看向誰' }), chips([...(c ? [['cam', '鏡頭']] : []), ...O.map(q => [q.id, actorName(q).replace(/（.*/, '')])], null, v => { const it = item(a.id); if (it) faceTo(it, v === 'cam' ? curCam().p : faceOf(v)); })]; }
