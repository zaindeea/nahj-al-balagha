/* نهج البلاغة التفاعلي — البحث الشامل: نطاق حسب الكتاب والشرح، ونتائج تُصدَّر */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic, cnt, W } = N; const V = N.views; const A = N.acts; const S = () => N.state; const L = N.lib;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LONG = { hadid: 'ابن أبي الحديد', maytham: 'ابن ميثم البحراني', khui: 'الميرزا الخوئي', dibaj: 'الديباج الوضي' };
  const groups = () => [
    ['nahj', 'نهج البلاغة', [['n:k', 'الخطب'], ['n:l', 'الكتب والرسائل'], ['n:h', 'قصار الحكم'], ['n:g', 'غريب كلامه'], ['n:m', 'مقدمة الرضي']]],
    ['sharh', 'الشروح', [['s:abduh', 'محمد عبده'], ['s:hadid', LONG.hadid], ['s:maytham', LONG.maytham], ['s:khui', LONG.khui], ['s:dibaj', LONG.dibaj], ['s:irab', 'الإعراب'], ['s:simple', 'الشرح المبسّط'], ['s:iraqi', 'شرح بالعراقي'], ['s:en', 'الترجمة الإنكليزية']]],
    ...['kalam', 'musnad', 'manaqib', 'quran', 'sira', 'own'].map((c) => [c, N.CATS[c][0], N.books(c).map((id) => ['b:' + id, L.b[id].t + (N.au(id).name ? `، ${N.au(id).name}` : '')])]),
    ['idx', 'الفهارس ودليل الكتب', [['i:misbah', 'فهرس مصباح البلاغة'], ['i:qabbanji', 'فهرس مسند القبانجي'], ['i:dh', 'دليل الكتب من الذريعة']]]
  ].filter((g) => g[2].length);
  let G = []; const every = () => G.flatMap((g) => g[2].map((x) => x[0]));
  let q = ''; let mode = 'phrase'; let sc = null; let run = 0; let R = []; let only = ''; let shown = 0; let info = '';
  const nameOf = (k) => { for (const g of G) for (const x of g[2]) if (x[0] === k) return x[1]; return ''; };
  const scLabel = () => { const all = every(); if (sc.length === all.length) return 'كل البرنامج'; const full = G.filter((g) => g[2].every((x) => sc.includes(x[0]))); const inFull = full.reduce((s, g) => s + g[2].length, 0); if (inFull === sc.length && full.length && full.length < 4) return full.map((g) => g[1]).join(' + '); if (sc.length === 1) return nameOf(sc[0]); return `${cnt(sc.length, ['نطاقا', '', 'نطاقان', 'نطاقات'])} مختارة`; };

  V.find = async (arg) => {
    await N.loadOwn(); G = groups(); const all = every(); if (!sc) sc = S().sc.filter((x) => all.includes(x)); if (!sc.length) sc = all.slice();
    if (arg) { if (L.b[arg]) sc = ['b:' + arg]; else if (G.some((g) => g[0] === arg)) sc = G.find((g) => g[0] === arg)[2].map((x) => x[0]); }
    N.view.innerHTML = `<div class="fd"><h1 class="fh">البحث</h1>
      <form id="ff" class="fb"><input type="search" id="fi" value="${esc(q)}" placeholder="كلمة أو عبارة، أو مثلا: خطبة 27" autocomplete="off" enterkeyhint="search" aria-label="ابحث"><button class="btn pri" type="submit">${ic('search')}<span>ابحث</span></button></form>
      <div class="fo"><button class="btn sco" type="button" data-act="f-scope">${ic('list')}<span>ابحث في: <b id="fsl">${esc(scLabel())}</b></span>${ic('down')}</button><select id="fm" aria-label="طريقة المطابقة">${[['phrase', 'العبارة كما كُتبت'], ['all', 'كل الكلمات بأي ترتيب'], ['any', 'أي كلمة منها']].map((m) => `<option value="${m[0]}" ${mode === m[0] ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div>
      <div class="chips">${[['all', 'كل البرنامج'], ...G.map((g) => [g[0], g[1]])].map((p) => `<button class="chip" data-act="f-pre" data-v="${p[0]}" aria-pressed="${pressed(p[0])}">${p[1]}</button>`).join('')}</div>
      <div id="fr" aria-live="polite"></div></div>`;
    $('#ff').onsubmit = (e) => { e.preventDefault(); q = $('#fi').value.trim(); $('#fi').blur(); go(); }; $('#fm').onchange = (e) => { mode = e.target.value; if (q) go(); };
    if (R.length && q && !arg) paint(true); else if (q && arg) go(); else { idle(); if (matchMedia('(min-width:760px)').matches) $('#fi').focus(); }
  };
  const pressed = (g) => (g === 'all' ? sc.length === every().length : (() => { const x = G.find((z) => z[0] === g)[2]; return sc.length === x.length && x.every((y) => sc.includes(y[0])); })());
  const setSc = (x) => { sc = x; S().sc = sc.length === every().length ? [] : sc; N.save(); const l = $('#fsl'); if (l) l.textContent = scLabel(); $$('[data-act=f-pre]').forEach((b) => b.setAttribute('aria-pressed', pressed(b.dataset.v))); };
  const idle = () => { $('#fr').innerHTML = `<div class="empty"><p>البحث يتجاهل التشكيل والهمزات. اختر أين تبحث من الأزرار فوق، أو حدد كتابا بعينه من «ابحث في».</p></div>`; };
  A['f-pre'] = (b) => { const v = b.dataset.v; setSc(v === 'all' ? every() : G.find((g) => g[0] === v)[2].map((x) => x[0])); if (q) go(); };
  A['f-scope'] = () => N.openSheet(`${N.sheetHead('أين تبحث؟')}<div class="row" style="margin-bottom:.6rem"><button class="btn" data-act="f-all">حدد الكل</button><button class="btn" data-act="f-none">ألغِ الكل</button></div><div class="sct">${G.map((g) => { const on = g[2].filter((x) => sc.includes(x[0])).length; return `<details ${on && on < g[2].length ? 'open' : ''}><summary><label><input type="checkbox" data-g="${g[0]}" ${on === g[2].length ? 'checked' : ''}> ${esc(g[1])}</label><span class="tag">${on} من ${g[2].length}</span>${ic('down')}</summary>${g[2].map((x) => `<label class="sci"><input type="checkbox" data-s="${esc(x[0])}" ${sc.includes(x[0]) ? 'checked' : ''}> ${esc(x[1])}</label>`).join('')}</details>`; }).join('')}</div><button class="btn pri" data-act="f-done" style="width:100%;margin-top:.8rem;position:sticky;bottom:0">طبّق</button>`, 'نطاق البحث');
  const sync = () => { $$('.sct details').forEach((d) => { const c = $$('[data-s]', d); const n = c.filter((x) => x.checked).length; const g = $('[data-g]', d); g.checked = n === c.length; g.indeterminate = n > 0 && n < c.length; $('.tag', d).textContent = `${n} من ${c.length}`; }); };
  document.addEventListener('change', (e) => { const t = e.target; if (t.dataset.g && t.closest('.sct')) { $$('[data-s]', t.closest('details')).forEach((x) => { x.checked = t.checked; }); sync(); } else if (t.dataset.s && t.closest('.sct')) sync(); });
  A['f-all'] = () => { $$('.sct [data-s]').forEach((x) => { x.checked = true; }); sync(); }; A['f-none'] = () => { $$('.sct [data-s]').forEach((x) => { x.checked = false; }); sync(); };
  A['f-done'] = () => { const x = $$('.sct [data-s]').filter((z) => z.checked).map((z) => z.dataset.s); if (!x.length) { N.toast('اختر كتابا واحدا على الأقل'); return; } setSc(x); N.closeSheet(); if (q) go(); };

  /* ---------- المحرك ---------- */
  const matcher = () => {
    const d = N.deepRx(q); const ws = N.norm(q).split(' ').filter((w) => w.length > 1); const each = ws.map((w) => N.deepRx(w).one); if (ws.length < 2 || mode === 'phrase') return (x) => d.one.exec(x);
    if (mode === 'all') return (x) => { let f = null; for (const r of each) { const m = r.exec(x); if (!m) return null; f = f || m; } return f; };
    return (x) => { let f = null; for (const r of each) { const m = r.exec(x); if (m && (!f || m.index < f.index)) f = m; } return f; };
  };
  const cut = (x, m, before = 90, after = 210) => { const a = m.index + (m[1] || '').length; const b = m.index + m[0].length; let s = Math.max(0, a - before); if (s) s = Math.min(a, x.indexOf(' ', s) + 1); let e = Math.min(x.length, b + after); if (e < x.length) e = Math.max(b, x.lastIndexOf(' ', e)); const c = (t) => t.replace(/⟦\d+:\d+⟧|⟨\d+⟩/g, '').replace(/^# |\n# /g, '\n').replace(/\n/g, ' '); return { p: (s ? '…' : '') + c(x.slice(s, a)), m: c(x.slice(a, b)), n: c(x.slice(b, e)) + (e < x.length ? '…' : '') }; };
  const nap = () => new Promise((r) => setTimeout(r));
  const go = async () => {
    const me = ++run; const alive = () => me === run; const box = $('#fr'); R = []; only = ''; shown = 0; info = ''; const nq = N.norm(q); N.hq = q;
    if (nq.replace(/\s/g, '').length < 2 && !/^\d+$/.test(nq)) { box.innerHTML = '<p class="empty">اكتب حرفين على الأقل.</p>'; return; }
    const num = /^(?:(?:ال)?(?:خطبه|كتاب|رساله|حكمه|غريب)\s*)?(?:رقم\s*)?\d+$/.test(nq) ? N.search(q) : []; if (num.length) { R = num.map((r) => ({ s: 'n:' + r.e.t, b: 'نهج البلاغة', a: '', l: N.label(r.e), u: N.link(r.e), t: { p: r.x.slice(0, 240) + '…', m: '', n: '' }, src: { b: 'نهج البلاغة', a: 'جمع الشريف الرضي', ref: N.label(r.e), v: 0, p: 0, fns: [], ty: 'matn', u: N.link(r.e) } })); paint(); return; }
    const hit = matcher(); const jobs = []; const on = (k) => sc.includes(k);
    const push = (s, b, a, d, l, u, x, m, v, p, ref, ty) => { R.push({ s, b, a, l, u, t: cut(x, m), src: { b, a, d, v, p, ref, fns: [], ty: ty || 'lib', u } }); };
    const ttl = (e) => `${N.label(e)}${e.title && !'hg'.includes(e.t) ? `: ${e.title}` : ''}`;
    // المتن والشروح القصيرة
    if (sc.some((k) => k[0] === 'n')) jobs.push([1, async () => { for (const e of N.entries) { if (!on('n:' + e.t)) continue; const T = e.title && !'hgm'.includes(e.t) ? hit(e.title + ' ' + (e.head || '')) : null; let f = 0; e.p.forEach((p, pi) => { if (p.k === 's') return; const m = hit(p.x); if (m) { f = 1; push('n:' + e.t, 'نهج البلاغة', 'جمع الشريف الرضي', 406, N.label(e), N.link(e, pi), p.x, m, 0, 0, ttl(e), 'matn'); } }); if (!f && T) push('n:' + e.t, 'نهج البلاغة', 'جمع الشريف الرضي', 406, N.label(e), N.link(e), e.title + ' ' + (e.head || ''), T, 0, 0, ttl(e), 'matn'); } }]);
    if (on('s:abduh')) jobs.push([1, async () => { for (const id of Object.keys(N.abduh)) for (const n of N.abduh[id]) { const m = hit(n[5]); if (m) push('s:abduh', 'شرح نهج البلاغة', 'محمد عبده', 1323, `${N.label(N.byId[id])}، ج${n[6]} ص${n[7]}`, N.link(N.byId[id], Math.max(0, n[3])), n[5], m, n[6], n[7], ttl(N.byId[id]), 'sharh'); } }]);
    if (on('s:simple')) jobs.push([1, async () => { for (const id of Object.keys(N.extra.simple)) for (const n of N.extra.simple[id]) { const m = hit(n[2]); if (m) push('s:simple', 'الشرح المبسّط', 'إعداد البرنامج', '', N.label(N.byId[id]), N.link(N.byId[id], n[0]), n[2], m, 0, 0, ttl(N.byId[id]), 'sharh'); } }]);
    if (on('s:iraqi')) jobs.push([1, async () => { for (const id of Object.keys(N.iraqi)) { const m = hit(N.iraqi[id]); if (m) push('s:iraqi', 'شرح بالعراقي', 'إعداد البرنامج', '', N.label(N.byId[id]), N.link(N.byId[id]), N.iraqi[id], m, 0, 0, ttl(N.byId[id]), 'sharh'); } }]);
    if (on('s:irab')) jobs.push([1, async () => { const D = await N.need('irab'); for (const id of Object.keys(D)) for (const n of D[id]) { const x = n[3].join('\n'); const m = hit(x); if (m) push('s:irab', 'منهاج البراعة، باب الإعراب', 'الميرزا حبيب الله الخوئي', 1324, `${N.label(N.byId[id])}، ج${n[1]} ص${n[2]}`, N.link(N.byId[id], n[0]), x, m, n[1], n[2], ttl(N.byId[id]), 'sharh'); } }]);
    if (on('s:en') && /[a-z]{2}/i.test(q)) jobs.push([1, async () => { const D = await N.need('en'); const r = new RegExp(`(^|[^a-z])(${q.trim().replace(/[^\w ]/g, '').replace(/\s+/g, '\\W+')})`, 'i'); for (const id of Object.keys(D)) for (const n of D[id][1]) { const m = r.exec(n[1]); if (m && N.byId[id]) push('s:en', 'الترجمة الإنكليزية', 'مجموعة OpenShiaLib', '', N.label(N.byId[id]), N.link(N.byId[id], n[0]), n[1], m, 0, 0, ttl(N.byId[id]), 'sharh'); } }]);
    // الكتب
    for (const id of N.books()) { if (!on('b:' + id)) continue; const b = L.b[id]; const a = N.au(id); const D = b.a ? a.ds : a.ds; b.ch.forEach((k0, c) => jobs.push([1, async () => { const P = b.own ? b.own.pages : await N.libChunk(id, c); P.forEach((p, i) => { const m = hit(p[2]); if (m) { const k = k0 + i; push('b:' + id, b.t, a.name, D, N.pl(id, k), N.bookUrl(id, k), p[2], m, p[0], p[1], ''); } }); if (!b.own) N.libDrop(id, c); }])); }
    // الشروح الطويلة
    for (const dir of N.LONG) { if (!on('s:' + dir)) continue; const M = {}; const X = N[dir].idx; const kk = N.LKR[dir]; const cm = N.CMS.find((c) => c.id === dir); const bn = cm.book.split('—')[0].trim(); const dd = { hadid: 656, maytham: 679, khui: 1324, dibaj: 749 }[dir]; for (const id of Object.keys(X)) if (Array.isArray(X[id])) X[id].forEach((s, i) => s[dir === 'dibaj' ? 5 : 4].forEach(([f, k], pt) => { M[f + '|' + k] = [id, i, pt, s]; }));
      N[dir].files.forEach((f) => jobs.push([1, async () => { const data = await N.lazyFile(dir, f); data.forEach((part, k) => { const t = M[f + '|' + k]; if (!t) return; const [id, i, pn, s] = t; let v = s[1]; let p = s[2]; part.forEach((l, ln) => { const x = dir === 'dibaj' ? (l[0] ? l[0] + ': ' : '') + l[1].join(' ') : l; const m = hit(x); const at = m ? m.index : -1; let z; const mk = /⟦(\d+):(\d+)⟧/g; let vv = v; let pp = p; while ((z = mk.exec(x))) { if (at < 0 || z.index <= at) { vv = +z[1]; pp = +z[2]; } v = +z[1]; p = +z[2]; } if (m) push('s:' + dir, bn, cm.name, dd, `${N.label(N.byId[id])}، ج${vv} ص${pp}`, `#/r/${id}/${s[0]}/${kk}.${i}.${pn}.${ln}`, x, m, vv, pp, ttl(N.byId[id]), 'sharh'); }); }); if (N.raw[dir]) delete N.raw[dir][f]; }])); }
    if (sc.some((k) => k[0] === 'i')) jobs.push([1, async () => { const D = await N.need('guide'); const im = (k, A2, t, url) => { if (on('i:' + k)) A2.forEach((x) => { const tx = x.slice(2).filter((z) => typeof z === 'string').join('، '); const m = hit(tx); if (m) push('i:' + k, t[0], t[1], '', `ج${x[0]} ص${x[1]}`, url, tx, m, x[0], x[1], ''); }); }; im('misbah', D.misbah, ['مصباح البلاغة (فهرس)', 'السيد حسن الميرجهاني'], '#/toc/misbah'); im('qabbanji', D.qabbanji, ['مسند الإمام علي (فهرس)', 'السيد حسن القبانجي'], '#/toc/qabbanji'); if (on('i:dh')) Object.keys(D.dh).forEach((c) => D.dh[c].forEach((x) => { const tx = x[0] + '، ' + x[1]; const m = hit(tx); if (m) push('i:dh', 'الذريعة إلى تصانيف الشيعة', 'آقا بزرك الطهراني', 1389, `ج${x[2][0]} ص${x[2][1]}`, '#/guide/' + c, tx, m, x[2][0], x[2][1], ''); })); }]);
    box.innerHTML = `<div class="bar"><i id="fp" style="width:0"></i></div><div class="row" style="justify-content:space-between"><p class="tag" id="fn" role="status">يبحث…</p><button class="btn" data-act="f-stop">أوقف</button></div><div class="list" id="fl"></div>`;
    A['f-stop'] = () => { info = 'أوقفت البحث قبل نهايته.'; run++; paint(); };
    let n = 0; let bad = 0; let i = 0; let tick = performance.now(); const total = jobs.length; const order = every();
    const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; if (!alive()) return; try { await j[1](); } catch (e) { bad++; } n++; if (performance.now() - tick > 120) { tick = performance.now(); const f = $('#fp'); if (f) { f.style.width = `${Math.round(n / total * 100)}%`; $('#fn').textContent = `يبحث… ${cnt(R.length, W.res)}`; if (shown < 12 && R.length > shown) { $('#fl').insertAdjacentHTML('beforeend', R.slice(shown, 12).map(row).join('')); shown = Math.min(12, R.length); } } await nap(); } } };
    await Promise.all([worker(), worker(), worker()]); if (!alive()) return;
    const ord = Object.fromEntries(order.map((k, z) => [k, z])); R.forEach((r, z) => { r.z = z; }); R.sort((a, b) => ord[a.s] - ord[b.s] || a.z - b.z);
    info = bad ? `تعذّر تحميل ${bad} من ${total} ملفا. إذا كنت بدون إنترنت فنزّل الكتب أولا من «حول البرنامج».` : ''; paint();
  };
  N.findGo = (t) => { q = t; R = []; N.go('#/find'); setTimeout(() => { const f = $('#fi'); if (f) { f.value = t; go(); } }, 60); };
  const list = () => (only ? R.filter((r) => r.s === only) : R);
  const row = (r) => `<a class="it fr" href="${r.u}" data-hq="1"><span class="tag"><em>${esc(r.l)}</em><span>${esc(r.b)}${r.a && r.s[0] !== 'n' ? `، ${esc(r.a)}` : ''}</span></span><p class="dx">${esc(r.t.p)}${r.t.m ? `<mark>${esc(r.t.m)}</mark>` : ''}${esc(r.t.n)}</p></a>`;
  const paint = (keep) => {
    const box = $('#fr'); if (!box) return; const by = {}; R.forEach((r) => { by[r.s] = (by[r.s] || 0) + 1; }); const X = list(); if (!keep) shown = 0;
    if (!R.length) { box.innerHTML = `<div class="empty"><p>ما من نتيجة لـ «${esc(q)}» في ${esc(scLabel())}.</p>${mode === 'phrase' && N.norm(q).includes(' ') ? '<button class="btn" data-act="f-loose">ابحث عن كل الكلمات بأي ترتيب</button>' : ''}${info ? `<p class="tag" style="margin-top:.6rem">${info}</p>` : ''}</div>`; if (N.trUI) N.trUI(box); return; }
    const ks = every().filter((k) => by[k]);
    box.innerHTML = `<div class="fsum"><p><b>${cnt(R.length, W.res)}</b> في ${N.cntg(ks.length, W.bk)}</p><div class="row"><span class="tag">صدّر ${only ? 'نتائج الكتاب' : 'النتائج'}</span><button class="btn" data-act="f-ex" data-v="docx">Word</button><button class="btn" data-act="f-ex" data-v="pdf">PDF</button><button class="btn" data-act="f-ex" data-v="xlsx">Excel</button><button class="btn" data-act="f-ex" data-v="desk">${ic('cut')}إلى ملفي</button></div></div>${info ? `<p class="card nt">${info}</p>` : ''}
      ${ks.length > 1 ? `<div class="chips"><button class="chip" data-act="f-only" data-v="" aria-pressed="${!only}">الكل ${R.length}</button>${ks.map((k) => `<button class="chip" data-act="f-only" data-v="${esc(k)}" aria-pressed="${only === k}">${esc(k[0] === 'b' ? L.b[k.slice(2)].t : nameOf(k))} ${by[k]}</button>`).join('')}</div>` : ''}<div class="list" id="fl"></div>`;
    const more = () => { const l = $('#fl'); const o = $('#fmore'); if (o) o.remove(); l.insertAdjacentHTML('beforeend', X.slice(shown, shown + 40).map(row).join('')); shown += 40; if (shown < X.length) l.insertAdjacentHTML('afterend', `<button class="btn" id="fmore" data-act="f-more" style="width:100%;margin-top:.7rem">المزيد (${X.length - shown})</button>`); };
    A['f-more'] = more; shown = 0; more(); if (N.trUI) N.trUI(box);
  };
  A['f-only'] = (b) => { only = b.dataset.v; paint(); }; A['f-loose'] = () => { mode = 'all'; const m = $('#fm'); if (m) m.value = 'all'; go(); };
  const CAP = 300;
  A['f-ex'] = async (b) => {
    const X = list(); const how = b.dataset.v; const t = `نتائج البحث عن «${q}»`; b.disabled = true;
    try {
      if (how === 'xlsx') { N.exportXlsx(`بحث ${q}`, ['الكتاب', 'المؤلف', 'الوفاة هـ', 'الجزء', 'الصفحة', 'الموضع', 'النص'], X.slice(0, 5000).map((r) => [r.b, r.a, String(r.src.d || ''), r.src.v || '', r.src.p || '', r.src.ref || r.l, r.t.p + r.t.m + r.t.n]), [30, 28, 10, 8, 9, 36, 110]); N.toast('نزل ملف Excel'); } else {
        const Y = X.slice(0, CAP); const blocks = [{ k: 'p', x: `${cnt(X.length, W.res)}. النطاق: ${only ? nameOf(only) : scLabel()}.${X.length > CAP ? ` هذه أول ${CAP} نتيجة، والقائمة كاملة في تصدير Excel.` : ''}` }]; let g = '';
        Y.forEach((r) => { if (r.s !== g) { g = r.s; blocks.push({ k: 'h', x: `${r.b}${r.a && r.s[0] !== 'n' ? `، ${r.a}` : ''}` }); } blocks.push({ k: 'clip', x: r.t.p + r.t.m + r.t.n, src: r.src }); });
        if (how === 'desk') { const d = { id: N.uid('d'), t, kind: 'bahth', blocks: blocks.map((z) => ({ ...z, id: N.uid('b') })), c: Date.now(), m: Date.now() }; await N.dbPut('desk', d); S().desk = d.id; N.save(); N.go('#/desk/' + d.id); } else await N.exportDoc({ t, kind: 'bahth', blocks }, how);
      }
    } catch (e) { N.toast('تعذّر التصدير على هذا المتصفح.'); }
    b.disabled = false;
  };
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/b/"]'); if (a && !a.dataset.hq && !a.closest('.pager')) N.hq = ''; }, true);
})();
