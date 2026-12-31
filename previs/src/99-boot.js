/* ===== 12. 啟動 ===== */

/* 3D 資料壓縮後包成文字檔，用連結開的人也載得到 */
async function getBin(url, on) { const r = await fetch(url); if (!r.ok) throw Error(url); let t; if (!r.body) t = await r.text(); else { const rd = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; P.push(value); n += value.length; if (on) on(n); } const o = new Uint8Array(n); let k = 0; for (const p of P) { o.set(p, k); k += p.length; } t = new TextDecoder().decode(o); }
  const { b } = JSON.parse(t), s = atob(b), z = new Uint8Array(s.length); for (let i = 0; i < z.length; i++) z[i] = s.charCodeAt(i); if (typeof DecompressionStream === 'undefined') throw Error('old browser'); return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const getImg = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(u)); i.src = u; });
const ldBar = (v, t) => { $('ld').firstChild.style.width = Math.round(clamp(v, .02, 1) * 100) + '%'; if (t) $('ldt').textContent = t; };
async function boot() {
  Store.connect();
  try {
    G0 = await fetch('data/venue.json').then(r => { if (!r.ok) throw Error('venue'); return r.json(); }); const mb = v => (v / 1048576).toFixed(1); let a = 0; const tot = 3299707;
    const [bin, imgs] = await Promise.all([getBin('data/venue-bin.json', n => { a = n; ldBar(.05 + .6 * n / tot, `正在載入場館　${mb(a)}／${mb(tot)} MB`); }), Promise.all(G0.lm.map(u => getImg('data/' + u))), loadCast('data/')]);
    ldBar(.75, '正在擺看台座椅…'); await new Promise(r => setTimeout(r, 30)); E = new Engine($('gl'), G0, bin, imgs, small); E.dirty.view = true; seatList(); const q = E.arr(Float32Array, G0.quads).slice(); buildRay(q); ldBar(.88, '正在算反彈光…');
    try { const u = URL.createObjectURL(new Blob(['(' + giWorker + ')()'], { type: 'text/javascript' })); wk = new Worker(u); wk.onerror = () => { wk = null; }; wk.onmessage = e => { const d = e.data; if (d.t === 'probe') { giBusy = false; const F = d.data ? G0.pf || [] : []; for (let q = 0; q < F.length; q += 2) d.data.copyWithin(F[q] * 6, F[q + 1] * 6, F[q + 1] * 6 + 6); E.setFilm(d.data); let ch = false; for (const b of d.boards || []) { const o = boardC[b.id] || [0, 0, 0]; if (Math.abs(b.c[1] - o[1]) > .02 * (b.c[1] + 1)) ch = true; boardC[b.id] = b.c; } if (ch) syncLights(false); expSettle = 24; wake(); } }; wk.postMessage({ t: 'geo', quads: q, pg: G0.pg, zones: G0.zones, small }); } catch { wk = null; }
    stageEvents(); planBind(); addEventListener('resize', () => { layout(); tags(); }); new ResizeObserver(() => { layout(); tags(); }).observe($('view')); document.addEventListener('visibilitychange', () => { if (!document.hidden) { E.dirty.view = true; wake(); } });
    $('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); say('畫面被手機系統收掉了，重新整理就會回來', 9000); });
    $('playB').onclick = () => S.play ? stopPlay() : startPlay(); $('fcB').onclick = () => { S.ex.fc = !S.ex.fc; applyCam(); topbar(); }; $('luxB').onclick = () => setLux(!luxOn); $('picB').onclick = () => savePic(); for (const b of $('views').children) b.onclick = () => setView(b.dataset.v);
    started = true; $('joy').hidden = false; S.role = ROLES[lget('job')] ? lget('job') : null; S.tab = tabsNow()[0]; const at = lget('at'); goScene('V', at && at.scene === 'V' ? at.shot : null); planFit(0); $('load').hidden = true; layout(); refresh(); for (const b of document.querySelectorAll('#pick [data-r]')) b.onclick = () => setRole(b.dataset.r); if (!S.role) showPick();
    if (S.role && !lget('hint3')) { say(COARSE ? '按住畫面裡的人就能直接拖著搬；拖空白處是轉鏡頭' : '按住畫面裡的人就能直接拖著搬；拖空白處是轉鏡頭，WASD 走位', 8000); lset('hint3', 1); lset('hint4', 1); }
    else if (S.role && phone() && !lget('hint4')) { say(UI.f === 'L' ? '角落的小平面圖點一下會放大；右邊分頁點了才滑出設定' : '下面的分頁點一下才打開設定；選到燈或人，平面圖下面那一列可以直接調', 8000); lset('hint4', 1); }
  } catch (e) { console.error(e); $('ld').hidden = true; ldBar(1, /webgl|old browser/i.test(e.message) ? '這台裝置的瀏覽器太舊，畫不出 3D。把 iOS 或瀏覽器更新到最新版再試' : '場館載入失敗，請檢查網路後重新整理'); }
}
boot();
