/* ===== 10b. 手機版面 =====
   直拿（P）：畫面在上、平面圖佔滿下面，設定是抽屜，預設收著；右上角可以把畫面放大，平面圖縮到角落。
   橫拿（L）：畫面佔滿，平面圖縮在角落，點一下兩個互換；分頁在右邊，點了才滑出設定。
   電腦和平板橫放（D）：維持左右兩欄。 */
const MQP = matchMedia('(max-width:899.98px) and (orientation:portrait),(max-width:639.98px)'), MQL = matchMedia('(orientation:landscape) and (min-width:640px) and (max-height:520px)');
const UI = { f: 'D', m: { P: lget('pm') === 'deck' ? 'deck' : 'split', L: 'big', D: '' }, sh: false, keep: null, at: null, back: 'split' };
const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { } };
const phone = () => UI.f !== 'D', planMini = () => phone() && (UI.m[UI.f] === 'big' || UI.m[UI.f] === 'deck'), scr = () => phone() ? $('pane') : $('body');
function scrTo(e) { const s = scr(); s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - (phone() ? 58 : 8); }
function formSync() {
  const f = MQL.matches ? 'L' : MQP.matches ? 'P' : 'D', a = $('app'), ch = f !== UI.f; UI.f = f; if (ch) UI.sh = false;
  a.dataset.f = f; a.dataset.m = UI.m[f]; a.dataset.sh = UI.sh && f !== 'D' ? '1' : '0'; if (f !== 'D') PL.open = true;
  const b = $('bigB'), big = UI.m.P === 'big', t = big ? '畫面縮回去，平面圖放大' : '畫面放大，平面圖縮到角落'; b.replaceChildren(ic(big ? 'unfull' : 'full', 20)); b.setAttribute('aria-pressed', String(big)); b.setAttribute('aria-label', t); b.title = t;
  $('pswap').setAttribute('aria-label', f === 'L' ? '平面圖放大，畫面縮到角落' : '平面圖放大');
  $('joy').hidden = !started;
  if (started) { planChrome(); if (ch) dock(); pane(); }
}
function setMode(m) { if (!phone()) return; if (UI.f === 'P') { if (m === 'big' && UI.m.P !== 'big') UI.back = UI.m.P; if (m !== 'big') lset('pm', m); } UI.m[UI.f] = m; if (UI.f === 'P' && m === 'big') UI.sh = false; planMenuOff(); formSync(); touch(); buzz(6); }
function sheet(on) { if (!phone()) return; UI.sh = !!on; if (!on) UI.at = null; if (on && UI.f === 'P' && UI.m.P === 'big') UI.m.P = UI.back; planMenuOff(); formSync(); if (on) $('pane').scrollTop = 0; }
/* 直拿時加完燈、人、機位就把抽屜收起來，馬上能在平面圖上拖 */
const shutP = () => { if (UI.f === 'P' && UI.sh) sheet(false); };
function tabTap(k) { if (!phone()) { setTab(k); return; } const shut = UI.sh && S.tab === k; setTab(k); sheet(!shut); }
const sheetHead = () => { let y0 = null; return h('div', { cls: 'shd', on: { pointerdown: e => { y0 = e.clientY; }, pointermove: e => { if (y0 != null && e.clientY - y0 > 46) { y0 = null; sheet(false); } }, pointerup: () => { y0 = null; }, pointercancel: () => { y0 = null; } } }, h('b', { text: (TABS.find(t => t[0] === S.tab) || [0, ''])[1] }), h('button', { type: 'button', on: { click: () => sheet(false) } }, '收起', ic('down', 18))); };
/* 平面圖變大變小時重新對齊；縮在角落時固定看整層，放大回來還原原本的位置 */
function planSized() {
  const c = $('plan'), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
  if (planMini()) { if (!UI.keep) UI.keep = { cx: PL.cx, cz: PL.cz, k: PL.k, user: PL.user }; planFit(); return; }
  if (UI.keep) { const q = UI.keep; UI.keep = null; if (q.user) { PL.cx = q.cx; PL.cz = q.cz; PL.k = q.k; PL.user = true; planSoon(); } else { planFit(); if (started && S.sel) planFocus(S.sel); } return; }
  if (!PL.user && (Math.abs(W - PL.W) > 24 || Math.abs(H - PL.H) > 24)) { planFit(); if (started && S.sel) planFocus(S.sel); } else planSoon();
}
/* 直拿時平面圖下面那一列：選到誰就放誰最常調的幾顆鍵，不用打開抽屜 */
function quick() {
  const q = $('quick'); if (UI.f !== 'P' || !started) { if (q.firstChild) q.replaceChildren(); return; } if (UI.sh) return;
  const B = (lab, f, k, txt) => h('button', { type: 'button', 'aria-label': lab, title: lab, on: { click: () => { f(); quick(); } } }, k ? ic(k, 22) : txt || lab),
    N = (name, sub, col, tab) => h('button', { type: 'button', cls: 'qn', 'aria-label': name + '，打開設定', css: col ? `--c:${col}` : '', on: { click: () => { if (tab) setTab(tab); sheet(true); } } }, h('i'), h('b', { text: name }), h('small', { text: sub }), ic('up', 18));
  const it = objNow(), c = curCam();
  if (it && it.k === 'actor') q.replaceChildren(N(actorName(it).replace(/（.*/, ''), (POSES[it.pose] || {}).n || '', CASTINFO[it.who].c, 'cast'), B('往左轉', () => turnObj(-Math.PI / 12), 'rl'), B('往右轉', () => turnObj(Math.PI / 12), 'rr'), B('換姿勢', () => nextPose(1), 0, '姿勢'), c && B('看鏡頭', () => { const a = objNow(); if (a) faceTo(a, c.p); }, 'eye'));
  else if (it) { const F = FX[it.t], on = it.on !== false, no = items('light').findIndex(x => x.id === it.id) + 1;
    q.replaceChildren(N(`${no}　${F.n}`, F.solid ? it.nt || '' : on ? `${it.ct || 5600}K` : '關著', F.solid ? '#9a9a97' : cssOf(it), 'light'), ...(F.solid ? [B('往左轉', () => turnObj(-Math.PI / 12), 'rl'), B('往右轉', () => turnObj(Math.PI / 12), 'rr')] : [B('調暗', () => lumObj(-10), 'minus'), h('span', { cls: 'qv', text: Math.round(it.i ?? 100) + '%' }), B('調亮', () => lumObj(10), 'plus'), B(on ? '關燈' : '開燈', () => eL(it.id, o => o.on = !on), 0, on ? '關' : '開')])); }
  else if (c && mayEdit('cam')) { const n = items('cam').filter(x => !x.off).length;
    q.replaceChildren(N(`機位 ${c.no || ''}`, lensOf(c).n, '', 'cam'), B('拉廣', () => zoomCam(-.07), 'minus'), h('span', { cls: 'qv', text: Math.round(c.f) + 'mm' }), B('推近', () => zoomCam(.07), 'plus'), n > 1 && B('上一個機位', () => stepShot(-1), 'left'), n > 1 && B('下一個機位', () => stepShot(1), 'right')); }
  else q.replaceChildren(N('點平面圖上的燈或人', '選到就能在這裡調', '', null));
  for (const e of [...q.childNodes]) if (e.nodeType === 3) e.remove();
}
/* ===== 搖桿和飛行 =====
   鏡頭畫面：推著這台攝影機走，會被牆擋住，高度受腳架限制。
   自由視角：像創造模式那樣飛，穿牆、上下都可以；飛過之後拖畫面是原地轉頭，再按一次「自由」回到繞場館看。 */
const JOY = { x: 0, y: 0, v: 0, lx: 0, ly: 0, sx: 0, sy: 0, sv: 0, slx: 0, sly: 0, said: 0 };
const orbDir = () => { const ce = Math.cos(orb.el); return [Math.sin(orb.az) * ce, Math.sin(orb.el), Math.cos(orb.az) * ce]; }, orbEye = () => add(orb.t, mul(orbDir(), orb.r));
function flyLook(dx, dy) { const e = orbEye(); orb.az -= dx * .0052; orb.el = clamp(orb.el + dy * .0052, -1.3, 1.54); orb.t = sub(e, mul(orbDir(), orb.r)); E.dirty.view = true; wake(); }
/* 開始飛的時候，眼睛要先站在館內看得到的地方：從球場上空往眼睛連一條線，中途撞到牆就停在牆前面 */
function flyIn() { if (S.fly) return; S.fly = true; const L = G0.lim, o = orbEye(); let e = [clamp(o[0], L[0], L[2]), clamp(o[1], .4, 11.7), clamp(o[2], L[1], L[3])]; const c = [0, 6, 0], d = sub(e, c), n = len(d); if (n > .01) { const u = unit(d), h = rayScene(c, u, n + .3); if (h) e = add(c, mul(u, Math.max(0, h.t - .6))); } orb.t = add(orb.t, sub(e, o)); }
/* 飛：會被牆、地板、看台擋住，貼著滑過去；要進房間就從門飛進去 */
function flyMove(x, y, v, dt) { flyIn(); const a = orb.az, F = [-Math.sin(a), 0, -Math.cos(a)], R = [Math.cos(a), 0, -Math.sin(a)], e = orbEye(), sp = 6.5 * dt, L = G0.lim; let o = [(R[0] * x + F[0] * y) * sp, v * 3.6 * dt, (R[2] * x + F[2] * y) * sp];
  for (let k = 0; k < 3; k++) { const n = len(o); if (n < 1e-5) break; const h = rayScene(e, unit(o), n + .3); if (!h) break; const s = dot(o, h.n); o = sub(o, mul(h.n, s)); if (k === 2) o = [0, 0, 0]; }
  const q = [clamp(e[0] + o[0], L[0], L[2]), clamp(e[1] + o[1], .25, 11.7), clamp(e[2] + o[2], L[1], L[3])]; orb.t = add(orb.t, sub(q, e)); E.dirty.view = true; wake(); }
/* 從現在這個畫面的位置起飛（機位鎖住的人推搖桿時用），機位本身不動 */
function flyFrom(v) { const cp = Math.cos(v.pitch), f = [Math.sin(v.yaw) * cp, Math.sin(v.pitch), -Math.cos(v.yaw) * cp]; orb.r = 3; orb.el = clamp(Math.asin(clamp(-f[1], -1, 1)), -1.3, 1.54); orb.az = Math.atan2(-f[0], -f[2]); orb.t = add(v.p, mul(f, orb.r)); S.fly = true; setView('free'); say('從這台機位的位置飛出去，機位沒有動', 3500); }
/* 搖桿的輸入先平滑過（約 0.1 秒追上），起步和停下來不會一頓一頓 */
function joyStep(dt) {
  const k = 1 - Math.exp(-dt / .09), ease = (a, b) => { const v = a + (b - a) * k; return !b && Math.abs(v) < .004 ? 0 : v; };
  JOY.sx = ease(JOY.sx, JOY.x); JOY.sy = ease(JOY.sy, JOY.y); JOY.sv = ease(JOY.sv, JOY.v); JOY.slx = ease(JOY.slx, JOY.lx); JOY.sly = ease(JOY.sly, JOY.ly);
  const X = JOY.sx, Y = JOY.sy, V = JOY.sv, LX = JOY.slx, LY = JOY.sly; if (!X && !Y && !V && !LX && !LY) return false; if (S.play || !started) return false; if (S.follow) unfollow(); touch();
  const c = curCam(), camOK = S.view === 'cam' && c && mayEdit('cam'); if (S.view === 'cam' && !camOK) { if (JOY.x || JOY.y || JOY.v || JOY.lx || JOY.ly) flyFrom(viewNow()); return true; }
  if (LX || LY) { if (camOK) { const v = vfov(c); editCam(o => { o.yaw += LX * dt * v * 1.5; o.pitch = clamp(o.pitch + LY * dt * v * 1.2, -1.5, 1.5); }); } else if (S.view === 'free') { flyIn(); const e = orbEye(); orb.az -= LX * dt * 1.6; orb.el = clamp(orb.el - LY * dt * 1.2, -1.3, 1.54); orb.t = sub(e, mul(orbDir(), orb.r)); E.dirty.view = true; } }
  if (X || Y || V) { const m = Math.min(1, Math.hypot(X, Y)), s = .35 + .65 * m;
    if (camOK) { const y0 = curCam().p[1]; moveCam(X * s * dt * 2.6, V * dt * 1.1, Y * s * dt * 2.6); if (JOY.v > 0 && !JOY.x && !JOY.y && Math.abs(curCam().p[1] - y0) < 1e-4 && performance.now() - JOY.said > 7000) { JOY.said = performance.now(); say('腳架最高就到這裡。切到「自由」可以飛起來看', 3500); } }
    else if (S.view === 'free') flyMove(X * s, Y * s, V, dt); }
  return true;
}
/* 搖桿是「浮動」的：手指按下去的位置就是中心，不用對準正中間，按下去也不會突然衝出去 */
{ const stick = (s, set) => { const k = s.firstElementChild; let id = null, o = [0, 0];
    const mv = e => { const r = s.getBoundingClientRect(), R = r.width / 2 - 14; let dx = e.clientX - o[0], dy = e.clientY - o[1]; const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L; } k.style.transform = `translate(${o[0] - r.left - r.width / 2 + dx}px,${o[1] - r.top - r.height / 2 + dy}px)`; const dz = v => Math.abs(v) < .1 ? 0 : (v - Math.sign(v) * .1) / .9; set(dz(dx / R), dz(-dy / R)); wake(); },
      end = e => { if (e.pointerId !== id) return; id = null; set(0, 0); k.style.transform = ''; wake(); };
    s.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; s.setPointerCapture(id); const r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, m = r.width * .22; o = [clamp(e.clientX, cx - m, cx + m), clamp(e.clientY, cy - m, cy + m)]; mv(e); }); s.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end); s.addEventListener('contextmenu', e => e.preventDefault()); };
  stick($('joyS'), (x, y) => { JOY.x = x; JOY.y = y; }); stick($('joyL'), (x, y) => { JOY.lx = x; JOY.ly = y; });
  for (const [b, v] of [['upB', 1], ['dnB', -1]]) { const e = $(b); e.append(ic(v > 0 ? 'up' : 'down', 22)); const off = () => { if (JOY.v === v) JOY.v = 0; e.classList.remove('on'); }; e.addEventListener('pointerdown', q => { q.preventDefault(); e.setPointerCapture(q.pointerId); JOY.v = v; e.classList.add('on'); wake(); }); e.addEventListener('pointerup', off); e.addEventListener('pointercancel', off); e.addEventListener('contextmenu', q => q.preventDefault()); }
}
/* 長按平面圖空白處：在那個位置加燈、加人，或把機位搬過去 */
const planMenuOff = () => { const e = $('pmenu'); if (e) e.remove(); };
function planMenu(p, w) {
  planMenuOff(); buzz(12); const yr = [1.5, 4.6, 1.5, -1.6][PL.lv] ?? 1.5, B = (t, f) => h('button', { type: 'button', on: { click: () => { if (UI.pmHold || performance.now() - (UI.pmUp || 0) < 320) return; planMenuOff(); f(); } } }, t), c = curCam(), L = []; UI.pmHold = true;
  if (c && mayEdit('cam')) L.push(B('機位搬到這', () => { editCam(o => { const f0 = floorY(o.p[0], o.p[2], o.p[1]), f1 = floorY(w[0], w[1], yr); o.p = [w[0], f1 + (o.p[1] - f0), w[1]]; limCam(o); }); planSoon(); }));
  if (mayEdit('light')) L.push(B('在這裡加燈', () => { UI.at = { w, yr }; setTab('light'); sheet(true); UI.at = { w, yr }; say('選一種燈，會放在你按的位置', 4000); }));
  L.push(B('在這裡加人', () => { UI.at = { w, yr }; setTab('cast'); sheet(true); UI.at = { w, yr }; say('選一個人，會站在你按的位置', 4000); }));
  $('planbox').append(h('div', { id: 'pmenu', css: `left:${clamp(p[0] - 74, 6, Math.max(6, PL.W - 152))}px;top:${p[1] - L.length * 48 - 26 > 6 ? p[1] - L.length * 48 - 26 : Math.min(p[1] + 30, Math.max(6, PL.H - L.length * 48 - 10))}px` }, ...L));
}
function dropAt(id) { const a = UI.at; UI.at = null; const it = a && item(id); if (!it) return; const f1 = floorY(a.w[0], a.w[1], a.yr), y = it.k === 'actor' ? f1 : f1 + (it.y - floorY(it.x, it.z, it.y)); Store.put(S.scene, id, { ...it, id: undefined, x: a.w[0], z: a.w[1], y }); refresh(); planFocus(id); }
{ let t = 0; const up = () => { $('top').classList.remove('idle'); clearTimeout(t); t = setTimeout(() => $('top').classList.add('idle'), 4500); }; $('stage').addEventListener('pointerdown', up, true); up(); }
MQP.addEventListener('change', formSync); MQL.addEventListener('change', formSync);
$('bigB').onclick = () => setMode(UI.m.P === 'big' ? UI.back : 'big'); $('pswap').onclick = () => setMode(UI.f === 'L' ? 'map' : 'split'); $('vswap').onclick = () => setMode('big');
formSync();
