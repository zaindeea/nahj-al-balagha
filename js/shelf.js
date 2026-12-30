/* نهج البلاغة التفاعلي — مكتبة الإمام: الكتب والمؤلفون والمناقب والآيات ودليل الكتب */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic, cnt, W } = N; const V = N.views; const A = N.acts;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const L = N.lib; const S = () => N.state;
  N.CATS = { kalam: ['كلام الإمام في غير نهج البلاغة', 'المستدركات وكتب الحكم والخطب'], musnad: ['المسانيد', 'ما رواه الإمام عن النبي (ص)'], manaqib: ['المناقب والخصائص', 'كتب الفريقين في فضائله'], quran: ['ما نزل فيه من القرآن', 'كتب أسباب النزول والتأويل'], sira: ['السيرة والتاريخ', 'حياته وحروبه وشهادته'], own: ['كتبي', 'كتب أضفتها من عندك'] };
  let own = [];
  N.loadOwn = async () => { own = (await N.dbAll('books')).map((b) => ({ ...b })); own.forEach((b) => { L.b[b.id] = { c: 'own', t: b.t, an: b.a || 'غير مذكور', d: b.d || '', n: b.pages.length, own: b, toc: b.toc || [], v: [], r: null, ch: [0], k: Math.round(b.pages.reduce((s, p) => s + p[2].length, 0) / 1000) }; }); };
  N.books = (cat) => [...L.o, ...own.map((b) => b.id)].filter((id) => !cat || L.b[id].c === cat);
  N.au = (id) => { const b = L.b[id]; const a = b.a && L.au[b.a]; return a ? { name: a[0], ds: a[1], d: a[2], city: a[3], sect: a[4], bio: a[5], id: b.a } : { name: b.an || '', ds: b.d || '', d: 0 }; };
  /** رقم الجزء والصفحة المطبوعين لصفحة رقم k */
  N.pn = (id, k) => { const b = L.b[id]; if (b.own) { const p = b.own.pages[k]; return p ? [p[0], p[1]] : [0, k + 1]; } let r = b.r[0]; for (const x of b.r) { if (x[0] > k) break; r = x; } return [r[1], r[2] + k - r[0]]; };
  N.pl = (id, k) => { const [v, p] = N.pn(id, k); return (v ? `ج${v}\u00A0` : '') + `ص${p}`; };
  const chunkOf = (b, k) => { let i = 0; while (i + 1 < b.ch.length && b.ch[i + 1] <= k) i++; return i; };
  /** صفحة: [جزء، صفحة، نص، حواش] */
  N.page = async (id, k) => { const b = L.b[id]; if (b.own) return b.own.pages[k]; const c = chunkOf(b, k); const d = await N.libChunk(id, c); return d[k - b.ch[c]]; };
  const url = (id, k) => `#/b/${encodeURIComponent(id)}/${k + 1}`; N.bookUrl = url;
  const loading = (m) => { N.view.innerHTML = `<p class="empty">${m || 'جاري التحميل…'}</p>`; };
  const fail = (m) => { N.view.innerHTML = `<p class="empty">${m || 'تعذّر تحميل الملف. تأكد من الاتصال ثم أعد المحاولة.'}</p>`; };
  const need = async (ch) => { if ((N.raw[ch] || {}).all) return true; loading(); try { await N.need(ch); return true; } catch (e) { fail(); return false; } };
  const pt = (t, p, back) => `<div class="pt">${back ? `<a class="btn" href="${back[0]}">${ic('right')}${back[1]}</a>` : ''}<h1 ${back ? 'style="margin-top:.6rem"' : ''}>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
  N.ptitle = pt;
  const NOTE = 'ورود الخبر في كتاب لا يعني الحكم بصحته ولا الإجماع عليه. اقرأ سنده وكلام المؤلف في موضعه.';

  /* ---------- الرفوف ---------- */
  let q = '';
  const bcard = (id) => { const b = L.b[id]; const a = N.au(id); return `<a class="it bkc" href="#/b/${encodeURIComponent(id)}"><b>${esc(b.t)}</b><small>${esc(a.name)}${a.ds ? `، ${b.own ? '' : 'ت '}${esc(a.ds)}هـ` : ''}</small><span class="tag">${cnt(b.n, W.page)}${b.v.length > 1 ? ` · ${b.v.length === 2 ? 'جزآن' : b.v.length + ' أجزاء'}` : ''}</span></a>`; };
  V.shelf = async (cat) => {
    if (cat === 'own') await N.loadOwn();
    const one = cat && N.CATS[cat]; const tot = L.o.reduce((s, i) => s + L.b[i].n, 0);
    N.view.innerHTML = `${one ? pt(one[0], one[1], ['#/shelf', 'مكتبة الإمام']) : pt('مكتبة الإمام علي', `${cnt(L.o.length, W.bk)} بنصها الكامل وأرقام صفحاتها المطبوعة، في ${tot.toLocaleString('en')} صفحة.`)}
      ${one ? '' : `<div class="doors sm">${[['#/merits', 'star', 'المناقب', 'كل منقبة ومن ذكرها'], ['#/verses', 'verse', 'الآيات النازلة فيه', 'ومواضعها في الكتب'], ['#/authors', 'people', 'المؤلفون', 'من هم ومتى عاشوا'], ['#/guide', 'list', 'دليل الكتب', 'مئات الكتب المؤلفة فيه']].map((d) => `<a class="door" href="${d[0]}">${ic(d[1])}<b>${d[2]}</b><small>${d[3]}</small></a>`).join('')}</div>`}
      <input type="search" id="sq" placeholder="اسم الكتاب أو المؤلف" value="${esc(q)}" aria-label="تصفية الكتب" style="margin:1rem 0 .4rem"><div id="sl"></div>`;
    const draw = () => {
      const n = N.norm(q); let h = '';
      for (const c of Object.keys(N.CATS)) {
        if (cat && c !== cat) continue; const B = N.books(c).filter((id) => !n || N.norm(L.b[id].t + ' ' + N.au(id).name).includes(n));
        if (!B.length && c !== 'own') continue; if (c === 'own' && n && !B.length) continue;
        const idx = c === 'kalam' ? ['misbah', 'مصباح البلاغة (فهرس)', 'السيد حسن الميرجهاني'] : c === 'musnad' ? ['qabbanji', 'مسند الإمام علي (فهرس)', 'السيد حسن القبانجي'] : null;
        h += `<section><h2 class="sec">${N.CATS[c][0]}${cat ? '' : `<a href="#/shelf/${c}">${cnt(B.length, W.bk)}</a>`}</h2><div class="tg bks">${B.map(bcard).join('')}${idx && (!n || N.norm(idx[1] + idx[2]).includes(n)) ? `<a class="it bkc idx" href="#/toc/${idx[0]}"><b>${idx[1]}</b><small>${idx[2]}</small><span class="tag">عناوينه وصفحاته فقط</span></a>` : ''}${c === 'own' ? `<a class="it bkc add" href="#/addbook">${ic('plus')}<b>أضف كتابا</b><small>ملف Word أو نص من جهازك</small></a>` : ''}</div></section>`;
      }
      $('#sl').innerHTML = h || `<p class="empty">ما من كتاب بهذا الاسم. جرّب <a href="#/guide">دليل الكتب</a>.</p>`;
    };
    draw(); $('#sq').oninput = (e) => { q = e.target.value; draw(); };
  };

  /* ---------- صفحة الكتاب ---------- */
  const aucard = (id) => { const a = N.au(id); if (!a.bio) return ''; return `<section class="card auc"><b>${esc(a.name)}</b><span class="tag">ت ${esc(a.ds)}هـ · ${esc(a.city)} · ${esc(a.sect)}</span><p>${esc(a.bio)}</p></section>`; };
  let tq = ''; let cur = null;
  V.b = async (id, n) => {
    if (id && id[0] === 'u' && !L.b[id]) await N.loadOwn();
    const b = L.b[id]; if (!b) { N.go('#/shelf'); return; }
    if (n) { await read(id, b, Math.max(0, Math.min(b.n - 1, (parseInt(n, 10) || 1) - 1))); return; }
    const a = N.au(id); const last = S().lastb[id];
    N.view.innerHTML = `<div class="rd">${pt(esc(b.t), '', [`#/shelf/${b.c}`, N.CATS[b.c][0]])}
      <p class="tag">${esc(a.name)} · ${cnt(b.n, W.page)}${b.v.length > 1 ? ` · ${b.v.length === 2 ? 'جزآن' : b.v.length + ' أجزاء'}` : ''}${b.ed ? ' · ' + esc(b.ed) : ''}</p>
      <div class="row" style="margin:.8rem 0 1rem"><a class="btn pri" href="${url(id, last || 0)}">${ic('book')}${last ? `تابع من ${N.pl(id, last)}` : 'ابدأ القراءة'}</a><a class="btn" href="#/find/${encodeURIComponent(id)}">${ic('search')}ابحث فيه</a>${b.own ? `<button class="btn" data-act="own-del" data-id="${esc(id)}">${ic('trash')}احذفه</button>` : `<button class="btn" data-act="lib-dl" data-id="${id}">${ic('save')}نزّله للعمل بدون إنترنت</button>`}<span class="tag" id="ldl" aria-live="polite"></span></div>
      ${aucard(id)}${b.nt ? `<section class="card auc nt"><b>عن الكتاب وما قيل فيه</b><p>${esc(b.nt)}</p></section>` : ''}
      <h2 class="sec" style="margin-top:1.3rem">محتويات الكتاب</h2>${b.toc.length ? `<input type="search" id="tq" placeholder="ابحث في العناوين" aria-label="ابحث في العناوين" value=""><div class="toc" id="tl" style="margin-top:.6rem"></div>` : `<p class="tag">هذه النسخة بدون عناوين. اذهب إلى صفحة:</p>${goto(id, b, 0)}`}</div>`;
    if (b.toc.length) {
      const draw = () => { const x = N.norm(tq); const T = b.toc.filter((t) => !x || N.norm(t[0]).includes(x)); const box = $('#tl'); box.innerHTML = ''; box.nextElementSibling && box.nextElementSibling.remove(); if (!T.length) { box.innerHTML = '<p class="empty">ما من عنوان بهذه الكلمة.</p>'; return; } N.lazy(T, box, (t) => `<a href="${url(id, t[1])}"><span>${esc(t[0])}</span><i>${N.pl(id, t[1])}</i></a>`, 80); };
      tq = ''; draw(); $('#tq').oninput = (e) => { tq = e.target.value; draw(); };
    } else wireGoto(id, b);
  };
  const goto = (id, b, k) => { const [v, p] = N.pn(id, k); return `<div class="row gt">${b.v.length > 1 ? `<select id="gv" aria-label="الجزء" style="width:auto">${b.v.map((x) => `<option value="${x[0]}" ${x[0] === v ? 'selected' : ''}>الجزء ${x[0]}</option>`).join('')}</select>` : ''}<label class="row">صفحة <input type="number" id="gp" value="${p}" min="1" style="width:92px" aria-label="رقم الصفحة المطبوعة"></label><button class="btn" data-act="gt" data-id="${esc(id)}">اذهب</button></div>`; };
  const wireGoto = () => { const g = $('#gp'); if (g) g.onkeydown = (e) => { if (e.key === 'Enter') A.gt($('[data-act=gt]')); }; };
  N.pageAt = (id, v, p) => { const b = L.b[id]; let best = 0; for (let k = 0; k < b.n; k++) { const [vv, pp] = N.pn(id, k); if ((!v || vv === v) && pp <= p) best = k; if ((!v || vv === v) && pp === p) return k; } return best; };
  A.gt = (b) => { const id = b.dataset.id; const v = $('#gv') ? +$('#gv').value : 0; N.go(url(id, N.pageAt(id, v, +$('#gp').value || 1))); };
  /** نص الصفحة: عناوين وفقرات وحواش */
  N.pageHtml = (p, rx) => {
    const mk = (l) => { let h = esc(l); if (rx) h = markRx(l, rx); return h.replace(/⟨(\d+)⟩/g, '<sup class="fn" data-ln="$1">$1</sup>').replace(/﴿([^﴾]*)﴾/g, '<span class="aya">﴿$1﴾</span>'); };
    const L2 = p[2].split('\n'); return L2.map((l, i) => (l.startsWith('# ') ? `<h3 class="lh">${mk(l.slice(2))}</h3>` : /^[^()\d]{10,75} \* [^()\d]{10,75}$/.test(l) ? `<p class="lp vs">${mk(l).replace(/ \* /g, '<i>·</i>')}</p>` : `<p class="lp">${mk(l)}</p>`)).join('') + (p[3] ? `<div class="fns" role="note" aria-label="حواشي المؤلف">${p[3].map((f, i) => `<p><b>(${i + 1})</b> ${esc(f)}</p>`).join('')}</div>` : '');
  };
  const markRx = (l, rx) => { let o = ''; let at = 0; const g = new RegExp(rx.source, 'g'); let m; let n = 0; while ((m = g.exec(l)) && n++ < 60) { const a = m.index + (m[1] || '').length; const z = m.index + m[0].length; if (z <= a) { g.lastIndex++; continue; } o += esc(l.slice(at, a)) + '<mark>' + esc(l.slice(a, z)) + '</mark>'; at = z; g.lastIndex = z; } return o + esc(l.slice(at)); };
  N.hq = '';
  const read = async (id, b, k) => {
    const hash = location.hash; if (!cur || cur.id !== id) loading();
    let p; try { p = await N.page(id, k); } catch (e) { fail(`تعذّر تحميل هذه الصفحة. إذا كنت بدون إنترنت فنزّل الكتاب من <a href="#/b/${id}">صفحته</a>.`); return; }
    if (location.hash !== hash) return; cur = { id, k };
    S().lastb[id] = k; S().lastbk = id; N.save();
    const a = N.au(id); const h = b.toc.filter((t) => t[1] <= k).pop(); const [v, pg] = N.pn(id, k); const fav = S().favp.some((x) => x[0] === id && x[1] === k);
    const rx = N.hq && N.deepRx ? N.deepRx(N.hq) : null;
    N.view.innerHTML = `<div class="rd"><div class="rd-top"><a class="btn" href="#/b/${encodeURIComponent(id)}">${ic('right')}<span>الفهرس</span></a><div class="row">
        <button class="ib" data-act="say-page" aria-label="استمع إلى الصفحة" title="استماع">${ic('sound')}</button>
        <button class="ib" data-act="tr-page" aria-label="ترجم الصفحة" title="ترجمة">${ic('globe')}</button>
        <button class="ib" data-act="fav-page" aria-pressed="${fav}" aria-label="أضف الصفحة إلى المفضلة" title="المفضلة">${ic('mark')}</button>
        <button class="ib" data-act="clip-page" aria-label="اقتطع الصفحة لملفي" title="اقتطع لملفي">${ic('cut')}</button>
        <button class="ib" data-act="print" aria-label="طباعة" title="طباعة">${ic('print')}</button></div></div>
      <article class="sheet-pg lib" data-b="${esc(id)}" data-k="${k}"><div class="run"><span>${esc(b.t)}</span><span>${esc(a.name)}</span></div>${h ? `<p class="tag crumb">${esc(h[0])}</p>` : ''}<div class="lb">${N.pageHtml(p, rx && (rx.one.test(p[2]) ? rx.one : rx.all[0]))}</div><p class="pgno">${v ? `ج${v} · ` : ''}ص${pg}</p></article>
      <div class="pager"><a class="btn" ${k ? `href="${url(id, k - 1)}"` : 'aria-disabled="true"'} aria-label="الصفحة السابقة">${ic('right')}السابقة</a><button class="btn" data-act="goto" data-id="${esc(id)}">${N.pl(id, k)}</button><a class="btn pri" ${k < b.n - 1 ? `href="${url(id, k + 1)}"` : 'aria-disabled="true"'} aria-label="الصفحة التالية">التالية${ic('left')}</a></div></div>`;
    paintFav(); const m = $('.lb mark'); if (m && N.hq) requestAnimationFrame(() => m.scrollIntoView({ block: 'center' }));
    const c = chunkOf(b, k); if (!b.own && c + 1 < b.ch.length && b.ch[c + 1] - k < 6) N.libChunk(id, c + 1).catch(() => {});
    if (N.afterPage) N.afterPage(id, k);
  };
  const paintFav = () => { const b = $('[data-act=fav-page]'); if (!b || !cur) return; const on = S().favp.some((x) => x[0] === cur.id && x[1] === cur.k); b.setAttribute('aria-pressed', on); $('svg', b).style.fill = on ? 'var(--coral)' : 'none'; };
  N.curPage = () => cur;
  A['fav-page'] = () => { const F = S().favp; const i = F.findIndex((x) => x[0] === cur.id && x[1] === cur.k); if (i < 0) F.unshift([cur.id, cur.k]); else F.splice(i, 1); N.save(); paintFav(); N.toast(i < 0 ? 'أُضيفت الصفحة إلى المفضلة' : 'أُزيلت من المفضلة'); };
  A.goto = (b) => { const id = b.dataset.id; N.openSheet(`${N.sheetHead('اذهب إلى صفحة')}<p class="tag">رقم الصفحة كما في الطبعة الورقية.</p>${goto(id, L.b[id], cur ? cur.k : 0)}`, 'اذهب إلى صفحة'); wireGoto(); };
  A['own-del'] = async (b) => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.innerHTML = 'اضغط مرة ثانية للحذف'; return; } await N.dbDel('books', b.dataset.id); delete L.b[b.dataset.id]; await N.loadOwn(); N.toast('حُذف الكتاب من جهازك'); N.go('#/shelf/own'); };
  N.cacheFiles = async (list, out) => {
    const put = 'caches' in window && location.protocol.startsWith('http') ? await caches.open('nahj-hadid-1').catch(() => null) : null;
    if (!put) { out('الملفات موجودة أصلا مع البرنامج على جهازك.'); return; }
    const Q = list.slice(); let ok = 0; let bad = 0; const run = async () => { while (Q.length) { const u = Q.shift(); try { if (!(await put.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await put.put(u, r); } ok++; } catch (e) { bad++; } out(`${Math.round((ok + bad) / list.length * 100)}%`); } };
    await Promise.all([run(), run(), run(), run()]); out(bad ? `نزل ${ok} من ${list.length} ملفا. اضغط الزر لإكمال الباقي.` : 'اكتمل التنزيل، ويعمل بدون إنترنت.');
  };
  const files = (id) => L.b[id].ch.map((_, i) => `./data/lib/${id}/${i}.js`);
  A['lib-dl'] = async (b) => { b.disabled = true; await N.cacheFiles(files(b.dataset.id), (t) => { const o = $('#ldl'); if (o) o.textContent = t; }); b.disabled = false; };
  A['lib-dl-all'] = async (b) => { b.disabled = true; await N.cacheFiles(L.o.flatMap(files), (t) => { const o = $('#dls'); if (o) o.textContent = t; }); b.disabled = false; };

  /* ---------- المؤلفون ---------- */
  V.authors = () => {
    const by = {}; L.o.forEach((id) => { (by[L.b[id].a] = by[L.b[id].a] || []).push(id); });
    N.view.innerHTML = `${pt('المؤلفون', 'من كتبوا في الإمام، مرتبين حسب زمن وفاتهم. التعريفات من إعداد البرنامج.', ['#/shelf', 'مكتبة الإمام'])}<div class="list two">${Object.keys(by).sort((a, b) => L.au[a][2] - L.au[b][2]).map((k) => { const a = L.au[k]; return `<article class="it auc"><span class="tag"><em>ت ${esc(a[1])}هـ</em><span>${esc(a[3])} · ${esc(a[4])}</span></span><b>${esc(a[0])}</b><p class="ui full">${esc(a[5])}</p><div class="row">${by[k].map((id) => `<a class="chip" href="#/b/${id}">${esc(L.b[id].t)}</a>`).join('')}</div></article>`; }).join('')}</div>`;
  };

  /* ---------- المناقب والآيات ---------- */
  const places = (h) => h.map(([id, n, ks]) => {
    const b = L.b[id]; const a = N.au(id);
    return `<article class="it who"><span class="tag"><em>ت ${esc(a.ds)}هـ</em><span>${esc(a.sect || '')}</span><span>${cnt(n, W.plc)}</span></span><b>${esc(a.name)}</b><p class="ui">في كتابه <a href="#/b/${id}">${esc(b.t)}</a></p><div class="row plc">${ks.slice(0, 10).map((k) => `<a class="chip" href="${url(id, k)}">${N.pl(id, k)}</a>`).join('')}${ks.length > 10 ? `<button class="chip" data-act="more-plc" data-id="${id}" data-ks="${ks.slice(10).join(',')}">+${ks.length - 10}</button>` : ''}</div><details data-q="${id}|${ks[0]}"><summary>اقرأ أول موضع${ic('down')}</summary><div class="qb"></div></details><details><summary>من هو؟${ic('down')}</summary><p class="ui full">${esc(a.bio || '')}</p></details></article>`;
  }).join('');
  A['more-plc'] = (b) => { b.outerHTML = b.dataset.ks.split(',').map((k) => `<a class="chip" href="${url(b.dataset.id, +k)}">${N.pl(b.dataset.id, +k)}</a>`).join(''); };
  const wireQ = (q2) => $$('details[data-q]').forEach((d) => d.addEventListener('toggle', async () => { if (!d.open || d.dataset.ok) return; d.dataset.ok = 1; const [id, k] = d.dataset.q.split('|'); try { const p = await N.page(id, +k); const t = p[2].split('\n').filter((l) => !l.startsWith('# ')); const w = q2.split('|').map(N.norm); let i = t.findIndex((l) => w.some((x) => N.norm(l).includes(x))); if (i < 0) i = 0; $('.qb', d).innerHTML = `<p class="lp">${esc(t.slice(Math.max(0, i - 1), i + 2).join('\n').slice(0, 900))}…</p><a class="btn" href="${url(id, +k)}">افتح الصفحة</a>`; } catch (e) { d.dataset.ok = ''; $('.qb', d).textContent = 'تعذّر التحميل. تأكد من الاتصال.'; } }));
  let mq = '';
  V.merits = async (id) => {
    if (!(await need('merits'))) return; const M = N.raw.merits.all.m; const m = M.find((x) => x.id === id);
    if (!m) {
      N.view.innerHTML = `${pt('مناقب الإمام وخصائصه', 'اختر المنقبة لترى كل من ذكرها من أصحاب الكتب، وفي أي جزء وصفحة، ومن هو.', ['#/shelf', 'مكتبة الإمام'])}<input type="search" id="mq" placeholder="ابحث في المناقب" value="${esc(mq)}" aria-label="ابحث في المناقب"><div class="tg mer" id="ml" style="margin-top:.8rem"></div>`;
      const draw = () => { const n = N.norm(mq); $('#ml').innerHTML = M.filter((x) => !n || N.norm(x.t + ' ' + x.d).includes(n)).map((x) => `<a class="it" href="#/merits/${x.id}"><b>${esc(x.t)}</b><small>${esc(x.d)}</small><span class="tag">ذُكرت في ${N.cntg(x.h.length, W.bk)}، ${cnt(x.n, W.plc)}</span></a>`).join('') || '<p class="empty">ما من منقبة بهذه الكلمة.</p>'; };
      draw(); $('#mq').oninput = (e) => { mq = e.target.value; draw(); }; return;
    }
    N.view.innerHTML = `<div class="rd">${pt(esc(m.t), esc(m.d), ['#/merits', 'كل المناقب'])}<p class="tag">ذكرها أصحاب ${N.cntg(m.h.length, W.bk)} في ${N.cntg(m.n, W.plc)}، من الأقدم إلى الأحدث.</p><p class="card nt">${NOTE}</p><div class="row" style="margin:.7rem 0"><button class="btn" data-act="mer-clip" data-id="${m.id}">${ic('cut')}أضف قائمة المصادر لملفي</button></div><div class="list">${places(m.h)}</div></div>`;
    wireQ(m.t.replace(/^حديث /, '') + '|' + m.d.replace(/^[^«]*«?|».*$/g, '').split(' ').slice(0, 3).join(' '));
  };
  V.verses = async (k) => {
    if (!(await need('merits'))) return; const Q = N.raw.merits.all.q; const m = Q.find((x) => `${x.s}:${x.a}` === k);
    if (!m) { N.view.innerHTML = `${pt('ما نزل فيه من القرآن', `${Q.length} آية ذكرتها كتب المناقب وأسباب النزول، ومواضع كل آية في كل كتاب.`, ['#/shelf', 'مكتبة الإمام'])}<div class="list two">${Q.slice().sort((a, b) => b.h.length - a.h.length).map((x) => `<a class="it" href="#/verses/${x.s}:${x.a}"><span class="tag"><em>${esc(x.t)}</em><span>${esc(x.sn)} ${x.a}</span><span>${cnt(x.h.length, W.bk)}</span></span><p class="ayt">${esc(x.x.length > 150 ? x.x.slice(0, x.x.lastIndexOf(' ', 150)) + '…' : x.x)}</p></a>`).join('')}</div>`; return; }
    N.view.innerHTML = `<div class="rd">${pt(esc(m.t), '', ['#/verses', 'كل الآيات'])}<div class="card"><p class="ayt" style="font-size:1.5rem">﴿${esc(m.x)}﴾</p><span class="tag">سورة ${esc(m.sn)}، الآية ${m.a}</span></div><p class="tag" style="margin-top:.8rem">وردت في ${N.cntg(m.h.length, W.bk)}، ${cnt(m.n, W.plc)}، من الأقدم إلى الأحدث.</p><p class="card nt">${NOTE} وللمفسرين أقوال في سبب نزول كثير من هذه الآيات.</p><div class="list" style="margin-top:.7rem">${places(m.h)}</div></div>`;
    wireQ('﴿|' + m.t);
  };
  A['mer-clip'] = (b) => { const m = N.raw.merits.all.m.find((x) => x.id === b.dataset.id); N.addBlock({ k: 'p', x: `${m.t}: ${m.d}\nذكره:\n` + m.h.map(([id, n, ks]) => `• ${N.au(id).name} (ت ${N.au(id).ds}هـ)، ${L.b[id].t}، ${ks.slice(0, 5).map((k) => N.pl(id, k)).join('، ')}${n > 5 ? ' وغيرها' : ''}.`).join('\n') }); };

  /* ---------- دليل الكتب والفهارس ---------- */
  const GC = [['quran', 'ما نزل في القرآن'], ['manaqib', 'المناقب والفضائل'], ['sira', 'السيرة'], ['nahj', 'نهج البلاغة وشروحه'], ['kalam', 'كلامه وخطبه'], ['musnad', 'المسانيد']]; let gq = '';
  V.guide = async (c = 'quran') => {
    if (!(await need('guide'))) return; if (!GC.some((x) => x[0] === c)) c = 'quran'; const G = N.raw.guide.all; const D = G.dh[c] || []; const Mo = G.mod.filter((x) => x[0] === c); const B = L.o.filter((id) => L.b[id].c === c);
    N.view.innerHTML = `${pt('دليل الكتب المؤلفة في الإمام', 'أسماء الكتب ومؤلفيها. الموجود نصه في البرنامج أولا، ثم ما ذكره الشيخ آقا بزرك الطهراني في «الذريعة إلى تصانيف الشيعة» بوصفه له، مع الجزء والصفحة.', ['#/shelf', 'مكتبة الإمام'])}<div class="chips">${GC.map((x) => `<a class="chip" href="#/guide/${x[0]}" aria-pressed="${x[0] === c}">${x[1]}</a>`).join('')}</div><input type="search" id="gq" placeholder="اسم كتاب أو مؤلف" value="${esc(gq)}" aria-label="ابحث في الدليل" style="margin:.3rem 0 .8rem"><div id="gl"></div>`;
    const draw = () => {
      const n = N.norm(gq); const f = (t) => !n || N.norm(t).includes(n);
      const b = B.filter((id) => f(L.b[id].t + ' ' + N.au(id).name)); const m = Mo.filter((x) => f(x.join(' '))); const d = D.filter((x) => f(x[0] + ' ' + x[1]));
      $('#gl').innerHTML = `${b.length ? `<h2 class="sec">نصها كامل في البرنامج</h2><div class="tg bks">${b.map(bcard).join('')}</div>` : ''}${m.length ? `<h2 class="sec" style="margin-top:1.3rem">كتب معاصرة ومراجع</h2><div class="list">${m.map((x) => `<article class="it"><b>${esc(x[1])}</b><span class="tag"><em>${esc(x[2])}</em><span>${esc(x[3])}</span></span><p class="ui full">${esc(x[4])}</p>${x[5] ? `<a class="btn" href="#/toc/${x[5]}">${ic('list')}فهرسه</a>` : ''}</article>`).join('')}</div>` : ''}${d.length ? `<h2 class="sec" style="margin-top:1.3rem">من الذريعة <span class="tag">${cnt(d.length, W.bk)}</span></h2><div class="list" id="dl2"></div>` : ''}${!b.length && !m.length && !d.length ? '<p class="empty">ما من كتاب بهذا الاسم في هذا القسم.</p>' : ''}`;
      if (d.length) N.lazy(d, $('#dl2'), (x) => `<article class="it"><b>${esc(x[0])}</b><p class="ui full">${esc(x[1])}</p><span class="tag">الذريعة، ج${x[2][0]} ص${x[2][1]}</span></article>`, 30);
    };
    draw(); $('#gq').oninput = (e) => { gq = e.target.value; draw(); };
  };
  V.toc = async (w) => {
    if (!(await need('guide'))) return; const G = N.raw.guide.all; const mis = w !== 'qabbanji'; const D = mis ? G.misbah : G.qabbanji; const m = G.mod.find((x) => x[5] === (mis ? 'misbah' : 'qabbanji')); let t = '';
    N.view.innerHTML = `<div class="rd">${pt(esc(m[1]), `${esc(m[2])}، ${esc(m[3])}. ${esc(m[4])}`, ['#/shelf', 'مكتبة الإمام'])}<p class="card nt">الكتاب من تأليف معاصر وحقوقه لأصحابه، فالموجود هنا عناوينه وأرقام صفحاته فقط. إذا عندك نسخة نصية منه <a href="#/addbook">أضفها إلى كتبك</a>، ويصير يُقرأ ويُبحث فيه مثل بقية الكتب.</p><input type="search" id="fq" placeholder="ابحث في الفهرس" aria-label="ابحث في الفهرس" style="margin:.8rem 0 .5rem"><div class="toc" id="fl"></div></div>`;
    const draw = () => { const n = N.norm(t); const X = D.filter((x) => !n || N.norm(x.slice(2).join(' ')).includes(n)); const box = $('#fl'); box.innerHTML = ''; box.nextElementSibling && box.nextElementSibling.remove(); if (!X.length) { box.innerHTML = '<p class="empty">ما من نتيجة في الفهرس.</p>'; return; } N.lazy(X, box, (x) => (mis ? `<div class="tr"><span>${x[2] ? x[2] + '. ' : ''}${esc(x[3])}${x[4] ? `<small>المصدر: ${esc(x[4])}</small>` : ''}</span><i>ج${x[0]} ص${x[1]}</i></div>` : `<div class="tr"><span>${esc(x[2])}</span><i>ج${x[0]} ص${x[1]}</i></div>`), 80); };
    draw(); $('#fq').oninput = (e) => { t = e.target.value; draw(); };
  };

  /* ---------- إضافة كتاب من جهاز المستخدم ---------- */
  const SEPS = [/^\s*[\[(\-–]*\s*(?:صفحة|الصفحة|ص)\s*[:.]?\s*(\d{1,4})\s*[\])\-–]*\s*$/, /^\s*PageV(\d+)P(\d+)\s*$/, /^\s*[\[(]\s*(\d{1,4})\s*[\])]\s*$/];
  N.splitBook = (txt) => {
    const lines = txt.replace(/\r/g, '').split('\n'); const pages = []; let buf = []; let v = 0; let no = 0; let marks = 0;
    const flush = (p) => { const t = buf.map((l) => l.trim()).filter(Boolean).join('\n'); if (t) pages.push([v, p, t]); buf = []; };
    for (const l of lines) {
      let hit = null; for (const [i, r] of SEPS.entries()) { const m = r.exec(l); if (m) { hit = i === 1 ? [+m[1], +m[2]] : [v, +m[1]]; break; } }
      if (hit) { flush(hit[1]); if (hit[1] < no && no - hit[1] > 20) v++; v = hit[0] || v; no = hit[1]; marks++; } else if (l.includes('\f')) { l.split('\f').forEach((x, i) => { if (i) { flush(++no); marks++; } buf.push(x); }); } else buf.push(l);
    }
    flush(no + 1);
    if (marks >= 3) return { pages, marked: true };
    // بدون أرقام صفحات: نقسمه مقاطع مرقمة
    const out = []; let c = []; let s = 0; txt.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => { c.push(l); s += l.length; if (s > 1700) { out.push([0, out.length + 1, c.join('\n')]); c = []; s = 0; } }); if (c.length) out.push([0, out.length + 1, c.join('\n')]);
    return { pages: out, marked: false };
  };
  const readFile = async (f) => {
    const n = f.name.toLowerCase();
    if (n.endsWith('.docx')) { const z = await N.xlsx.unzip(await f.arrayBuffer()); const x = new DOMParser().parseFromString(z['word/document.xml'], 'application/xml'); return [...x.getElementsByTagNameNS('*', 'p')].map((p) => { let t = ''; const w = document.createTreeWalker(p, 1); let e; while ((e = w.nextNode())) { if (e.localName === 't') t += e.textContent; else if (e.localName === 'tab') t += ' '; else if (e.localName === 'br') t += e.getAttribute('w:type') === 'page' ? '\f' : '\n'; else if (e.localName === 'lastRenderedPageBreak') t = '\f' + t; } return t; }).join('\n'); }
    const t = await f.text();
    if (n.endsWith('.json')) { const j = JSON.parse(t); if (Array.isArray(j) && j[0] && 'content' in j[0]) return j.map((p) => `${p.content}\n[${String(p.page_name).trim()}]`).join('\n'); throw new Error('json'); }
    if (/\.x?html?$/.test(n)) { const d = new DOMParser().parseFromString(t.replace(/<\/(p|div|h\d|li)>|<br\s*\/?>/gi, '$&\n'), 'text/html'); d.querySelectorAll('script,style').forEach((e) => e.remove()); return d.body.textContent; }
    return t;
  };
  let draft = null;
  V.addbook = () => {
    draft = null;
    N.view.innerHTML = `<div class="rd">${pt('أضف كتابا إلى مكتبتك', 'يُحفظ على جهازك فقط، ويُقرأ ويُبحث فيه ويُقتطع منه مثل بقية الكتب.', ['#/shelf/own', 'كتبي'])}<section class="card form"><label class="btn pri" tabindex="0">${ic('up')}اختر الملف<input type="file" id="bf" accept=".txt,.docx,.html,.htm,.json,text/plain" hidden></label><p class="tag" style="margin-top:.6rem">Word (‎.docx) أو نص (‎.txt) أو صفحة (‎.html). ملفات PDF لا تُقرأ هنا، حوّلها إلى Word أولا. إذا كان رقم الصفحة مكتوبا وحده بسطر مثل «صفحة 12» يُحفظ الترقيم المطبوع.</p><div id="bfm" aria-live="polite"></div></section></div>`;
    $('#bf').onchange = async (ev) => {
      const f = ev.target.files[0]; if (!f) return; const box = $('#bfm'); box.innerHTML = '<p class="tag">يقرأ الملف…</p>';
      try { const t = await readFile(f); const r = N.splitBook(t); if (!r.pages.length) throw new Error('empty'); draft = r; const hasAr = /[\u0621-\u064A]{3}/.test(t);
        box.innerHTML = `<p class="card nt">${cnt(r.pages.length, r.marked ? W.page : W.it)}، ${r.marked ? 'بأرقام صفحات الملف' : 'بدون أرقام صفحات مطبوعة، فقُسّم مقاطع مرقمة'}.${hasAr ? '' : ' النص ما بيه حروف عربية واضحة، تأكد من ترميز الملف.'}</p><label class="f">اسم الكتاب<input type="text" id="bt" value="${esc(f.name.replace(/\.[^.]+$/, ''))}"></label><label class="f">المؤلف<input type="text" id="ba"></label><label class="f">سنة وفاته الهجرية (اختياري)<input type="text" id="bd" inputmode="numeric"></label><p class="lp" style="max-height:9rem;overflow:hidden">${esc(r.pages[0][2].slice(0, 400))}</p><button class="btn pri" data-act="own-save">${ic('save')}أضفه إلى مكتبتي</button>`;
      } catch (e) { box.innerHTML = `<p class="card nt">ما قدرنا نقرأ هذا الملف. ${/pdf$/i.test(f.name) ? 'ملفات PDF تحتاج تحويلا إلى Word أولا.' : 'جرّب حفظه بصيغة txt أو docx.'}</p>`; }
    };
  };
  A['own-save'] = async () => {
    if (!draft) return; const HD = /^(الباب|باب|الفصل|فصل|المقدمة|مقدمة|كتاب|ومن خطبة|ومن كلام|ومن كتاب|الخطبة|الجزء)(?=[\s:]|$)/; const toc = []; draft.pages.forEach((p, k) => p[2].split('\n').forEach((l) => { const b = N.bare(l); if (b.length < 90 && HD.test(b) && toc.length < 900) toc.push([l, k]); }));
    const b = { id: N.uid('u'), t: $('#bt').value.trim() || 'كتاب بدون عنوان', a: $('#ba').value.trim(), d: $('#bd').value.trim(), pages: draft.pages, toc, date: Date.now() };
    const ok = await N.dbPut('books', b); await N.loadOwn(); N.toast(ok ? 'أُضيف الكتاب إلى مكتبتك' : 'أُضيف مؤقتا. المتصفح منع الحفظ الدائم.'); N.go('#/b/' + b.id);
  };
})();
