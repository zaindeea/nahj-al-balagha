/* نهج البلاغة التفاعلي — مكتب الباحث والخطيب: الاقتطاع مع الهوامش والمصدر، الملفات، المفضلة */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic, cnt, W } = N; const V = N.views; const A = N.acts; const S = () => N.state;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KIND = { bahth: 'بحث', khutba: 'خطبة', majlis: 'مجلس', lecture: 'محاضرة', idea: 'فكرة' }; N.KIND = KIND;
  const clean = (t) => t.replace(/[⟦⟧]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();

  /* ---------- مصدر أي موضع ---------- */
  const uniqueN = (a) => [...new Set(a)];
  /** يبني بيانات المصدر من عنصر داخل الصفحة */
  N.srcOf = (node, text) => {
    const el = node.nodeType === 1 ? node : node.parentElement; if (!el) return null;
    const pg = el.closest('.sheet-pg.lib');
    if (pg) { const id = pg.dataset.b; const k = +pg.dataset.k; const b = N.lib.b[id]; const a = N.au(id); const [v, p] = N.pn(id, k); const h = b.toc.filter((t) => t[1] <= k).pop();
      const fns = []; const P = $('.fns', pg); if (P) (text.match(/⟨(\d+)⟩/g) || []).forEach((m) => { const f = $$('p', P)[+m.slice(1, -1) - 1]; if (f) fns.push(f.textContent.replace(/^\(\d+\)\s*/, '')); });
      return { b: b.t, a: a.name, d: a.ds || '', v, p, h: h ? h[0] : '', u: N.bookUrl(id, k), fns, ty: 'lib' }; }
    const pa = el.closest('.pa'); const bk = el.closest('.sheet-pg');
    if (pa && N.cur()) {
      const e = N.cur(); const pi = +pa.id.slice(1); const sh = el.closest('.sh');
      const base = { ref: `${N.label(e)}${e.title && !'hg'.includes(e.t) ? `: ${e.title}` : ''}`, u: `#/r/${e.id}/${pi}` };
      if (sh) {
        const nm = $('h4', sh) ? $('h4', sh).textContent : ''; const c = N.CMS.find((x) => x.name === nm) || { name: nm, book: '' }; let v = 0; let p = 0;
        const m = sh.textContent.match(/ج(\d+)\s*ص(\d+)/); if (m) { v = +m[1]; p = +m[2]; }
        const pgs = $$('.pg', sh).filter((x) => x.compareDocumentPosition(el) & 4 || x.contains(el)); const L = pgs[pgs.length - 1]; if (L) { const z = L.textContent.match(/ج(\d+)\s*ص(\d+)/); if (z) { v = +z[1]; p = +z[2]; } }
        const D = { abduh: 1323, hadid: 656, maytham: 679, khui: 1324, irab: 1324, dibaj: 749 }[c.id] || ''; const own = c.id === 'simple' || c.id === 'iraqi';
        return { ...base, b: own ? c.name : c.id === 'irab' ? 'منهاج البراعة، باب الإعراب' : c.book.split('—')[0].trim(), a: own ? 'إعداد البرنامج' : c.id === 'irab' ? 'الميرزا حبيب الله الخوئي' : c.name, d: D, v, p, fns: [], ty: 'sharh' };
      }
      return { ...base, ...nahjSrc(e, pi, text), ty: 'matn' };
    }
    if (bk) { const a = $('a[href^="#/r/"]', bk); const id = a && a.getAttribute('href').split('/')[2]; const e = N.byId[id]; if (!e) return null; const nt = N.norm(text); const hit = N.pages[S().page].items.find((it) => N.norm(it.e.p[it.pi].x).includes(nt.slice(0, 40))); const E = hit ? hit.e : e; const pi = hit ? hit.pi : 0; return { ref: `${N.label(E)}${E.title && !'hg'.includes(E.t) ? `: ${E.title}` : ''}`, u: `#/r/${E.id}/${pi}`, ...nahjSrc(E, pi, text), ty: 'matn' }; }
    return null;
  };
  /** مصدر المتن: رقم النص، وصفحته في طبعة محمد عبده، وحواشيه الواقعة داخل المقطع */
  const nahjSrc = (e, pi, text) => {
    const L = N.abduh[e.id] || []; const x = e.p[pi].x; const nt = N.norm(text); const m = N.normMap(x); const at = m.n.indexOf(nt.slice(0, 60)); const a0 = at < 0 ? 0 : m.map[at]; const b0 = at < 0 ? x.length : (m.map[at + nt.length] || x.length);
    const here = L.filter((n) => n[0] === pi && n[1] < b0 && n[2] > a0); const near = L.filter((n) => n[3] === pi || n[0] === pi)[0] || L[0];
    const fns = here.map((n) => `${x.slice(n[1], n[2]).replace(/\s*\[[^\]]*\]/g, '')}: ${n[5]} (محمد عبده، ج${n[6]} ص${n[7]})`);
    return { b: 'نهج البلاغة', a: 'جمع الشريف الرضي', d: 406, v: near ? near[6] : 0, p: near ? near[7] : 0, ed: near ? 'بشرح محمد عبده' : '', fns: uniqueN(fns) };
  };
  /** سطر المصدر الكامل */
  N.cite = (s) => {
    if (!s) return ''; const vp = [s.v ? `ج${s.v}` : '', s.p ? `ص${s.p}` : ''].filter(Boolean).join('\u00A0');
    return [s.a && s.ty !== 'matn' ? s.a + (s.d ? ` (ت ${s.d}هـ)` : '') : '', s.b, s.ty === 'matn' ? s.a : '', s.ref || '', s.h && s.ty === 'lib' ? `«${s.h.slice(0, 80)}»` : '', s.ed ? `${s.ed} ${vp}` : vp].filter(Boolean).join('، ');
  };

  /* ---------- شريط النص المحدد ---------- */
  let sel = null; let bar = null;
  const getSel = () => { const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return null; const r = s.getRangeAt(0); if (!N.view.contains(r.commonAncestorContainer)) return null; const f = document.createElement('div'); f.appendChild(r.cloneContents()); $$('.pg,.noprint,.tools,button,h4,.src', f).forEach((x) => x.remove()); $$('sup.fn', f).forEach((x) => { x.replaceWith(x.dataset.ln ? `⟨${x.dataset.ln}⟩` : ''); }); $$('p,h3,h5,li,section,div', f).forEach((x) => x.append('\n')); const raw = clean(f.textContent); if (raw.length < 3) return null; const src = N.srcOf(r.startContainer, raw); if (!src) return null; return { x: raw.replace(/⟨\d+⟩/g, '').trim(), src }; };
  const showBar = () => {
    if (!sel) { if (bar) bar.hidden = true; return; }
    if (!bar) { bar = document.createElement('div'); bar.className = 'selbar noprint'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'أدوات النص المحدد'); document.body.appendChild(bar);
      bar.innerHTML = `<button data-act="s-clip">${ic('cut')}<span>اقتطع لملفي</span></button><button data-act="s-copy">${ic('copy')}<span>نسخ بالمصدر</span></button><button data-act="s-say">${ic('sound')}<span>استمع</span></button><button data-act="s-tr">${ic('globe')}<span>ترجم</span></button><button data-act="s-fav">${ic('mark')}<span>مفضلة</span></button>`;
      bar.addEventListener('mousedown', (e) => e.preventDefault()); if (N.trUI) N.trUI(bar); }
    bar.hidden = false; $('#toast').hidden = true;
  };
  let st; document.addEventListener('selectionchange', () => { clearTimeout(st); st = setTimeout(() => { const n = getSel(); if (n) { sel = n; showBar(); } else if (bar && !bar.hidden) { setTimeout(() => { if (!getSel()) { bar.hidden = true; } }, 250); } }, 220); });
  const done = () => { if (bar) bar.hidden = true; try { getSelection().removeAllRanges(); } catch (e) { /* لا شيء */ } };
  A['s-clip'] = () => { if (sel) { N.addBlock({ k: 'clip', x: sel.x, src: sel.src }); done(); } };
  A['s-copy'] = async () => { if (!sel) return; const t = `${sel.x}\n(${N.cite(sel.src)})${sel.src.fns.length ? '\n' + sel.src.fns.map((f, i) => `[${i + 1}] ${f}`).join('\n') : ''}`; try { await navigator.clipboard.writeText(t); N.toast('نُسخ النص مع مصدره وهوامشه'); } catch (e) { N.toast('المتصفح منع النسخ.'); } done(); };
  A['s-say'] = () => { if (sel) { const x = sel.x; done(); N.sayText(x, sel.src.b); } };
  A['s-tr'] = () => { if (sel) { const x = sel.x; done(); N.translate(x); } };
  A['s-fav'] = () => { if (!sel) return; S().favx.unshift({ x: sel.x, src: sel.src, t: Date.now() }); N.save(); N.toast('أُضيف المقطع إلى المفضلة'); done(); };
  A['clip-page'] = () => { const c = N.curPage(); const pg = $('.sheet-pg.lib'); const x = $$('.lb .lp, .lb .lh', pg).map((p) => { const q = p.cloneNode(true); $$('sup', q).forEach((s) => s.remove()); return q.textContent; }).join('\n'); const src = N.srcOf($('.lb', pg), ''); src.fns = $$('.fns p', pg).map((p) => p.textContent.replace(/^\(\d+\)\s*/, '')); N.addBlock({ k: 'clip', x: clean(x), src }); return c; };
  A['clip-pa'] = (b) => { const e = N.cur(); const pi = +b.dataset.pi; const x = e.p[pi].x; N.addBlock({ k: 'clip', x, src: { ref: `${N.label(e)}${e.title && !'hg'.includes(e.t) ? `: ${e.title}` : ''}`, u: `#/r/${e.id}/${pi}`, ...nahjSrc(e, pi, x), ty: 'matn' } }); };
  A['clip-all'] = () => { const e = N.cur(); const parts = e.p.map((p, i) => [p, i]).filter(([p]) => p.k === 'v'); const f = []; parts.forEach(([p, i]) => f.push(...nahjSrc(e, i, p.x).fns)); N.addBlock({ k: 'clip', x: parts.map(([p]) => p.x).join('\n'), src: { ref: `${N.label(e)}${e.title && !'hg'.includes(e.t) ? `: ${e.title}` : ''}`, u: `#/r/${e.id}`, ...nahjSrc(e, parts[0][1], parts[0][0].x), fns: uniqueN(f), ty: 'matn' } }); };

  /* ---------- الملفات ---------- */
  let P = null; // قائمة الملفات
  const all = async (force) => { if (!P || force) P = (await N.dbAll('desk')).sort((a, b) => b.m - a.m); return P; }; N.deskAll = all;
  const save = async (d) => { d.m = Date.now(); const ok = await N.dbPut('desk', d); if (!ok && !save.w) { save.w = 1; N.toast('المتصفح منع الحفظ الدائم. صدّر ملفك قبل الإغلاق.'); } P = null; return d; };
  const make = async (t, kind) => { const d = { id: N.uid('d'), t: t || 'ملف جديد', kind: kind || 'bahth', blocks: [], c: Date.now(), m: Date.now() }; await save(d); S().desk = d.id; N.save(); return d; };
  const pending = { b: null };
  N.addBlock = async (b) => {
    const L = await all(); b.id = N.uid('b'); const act = L.find((x) => x.id === S().desk);
    if (act) { const d = await N.dbGet('desk', act.id); d.blocks.push(b); await save(d); toastTo(d); return; }
    pending.b = b; chooser(L);
  };
  const toastTo = (d) => { const t = $('#toast'); N.toast(''); t.innerHTML = `أُضيف إلى «${esc(d.t)}» <button data-act="desk-pick">غيّر الملف</button>`; };
  const chooser = (L) => N.openSheet(`${N.sheetHead('إلى أي ملف؟')}<div class="list">${L.map((d) => `<button class="it" data-act="desk-to" data-id="${d.id}"><b>${esc(d.t)}</b><span class="tag">${KIND[d.kind]} · ${cnt(d.blocks.length, W.it)}</span></button>`).join('')}</div><label class="f" style="margin-top:.9rem">ملف جديد<input type="text" id="nd" placeholder="مثلا: خطبة عن الصبر"></label><div class="row" style="margin-top:.6rem">${Object.entries(KIND).map(([k, v], i) => `<label class="chip"><input type="radio" name="nk" value="${k}" ${i ? '' : 'checked'}> ${v}</label>`).join('')}</div><button class="btn pri" data-act="desk-new" style="width:100%;margin-top:.8rem">${ic('plus')}أنشئ الملف</button>`, 'اختيار الملف');
  A['desk-pick'] = async () => { pending.b = null; chooser(await all()); };
  A['desk-to'] = async (b) => { S().desk = b.dataset.id; N.save(); N.closeSheet(); if (pending.b) { const x = pending.b; pending.b = null; await N.addBlock(x); } else { N.toast('كل ما تقتطعه الآن يذهب إلى هذا الملف'); if (location.hash.startsWith('#/desk')) V.desk(); } };
  A['desk-new'] = async () => { const k = $('[name=nk]:checked'); const d = await make($('#nd').value.trim(), k && k.value); N.closeSheet(); if (pending.b) { const x = pending.b; pending.b = null; await N.addBlock(x); } else N.go('#/desk/' + d.id); };

  let tab = 'files';
  V.desk = async (id) => {
    if (id) { const d = await N.dbGet('desk', id); if (d) { S().desk = id; N.save(); edit(d); return; } N.go('#/desk'); return; }
    const L = await all(true); const F = S();
    const h = `<div class="pt"><h1>مكتبي</h1><p>اقتطع من أي مكان في البرنامج، ويوصل المقطع ومعه كتابه ومؤلفه وجزؤه وصفحته ورقم الخطبة وهوامشه.</p></div>
      <div class="chips">${[['files', 'ملفاتي', L.length], ['favx', 'مقاطع مفضلة', F.favx.length], ['marks', 'خطب ونصوص كاملة', F.marks.length], ['favp', 'صفحات كتب', F.favp.length], ['hl', 'التظليلات', Object.keys(F.hl).length], ['notes', 'الملاحظات', Object.keys(F.notes).length]].map((t) => `<button class="chip" data-act="dt" data-v="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]} ${t[2]}</button>`).join('')}</div><div id="dk"></div>
      <div class="row" style="margin-top:1.4rem"><button class="btn" data-act="exp">${ic('save')}نسخة احتياطية من كل شيء</button><label class="btn" tabindex="0">${ic('up')}استرجاع نسخة<input type="file" id="imp" accept=".json,application/json" hidden></label></div>`;
    N.view.innerHTML = h; const box = $('#dk');
    if (tab === 'files') box.innerHTML = `<div class="tg bks"><button class="it bkc add" data-act="desk-pick">${ic('plus')}<b>ملف جديد</b><small>بحث أو خطبة أو مجلس أو محاضرة</small></button>${L.map((d) => `<a class="it bkc ${d.id === F.desk ? 'act' : ''}" href="#/desk/${d.id}"><b>${esc(d.t)}</b><small>${KIND[d.kind]}${d.id === F.desk ? ' · يستقبل المقتطعات' : ''}</small><span class="tag">${cnt(d.blocks.length, W.it)} · ${new Date(d.m).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long' })}</span></a>`).join('')}</div>${L.length ? '' : `<ol class="card how"><li>افتح أي نص أو كتاب، وحدد الكلام الذي تريده.</li><li>اضغط «اقتطع لملفي» من الشريط الذي يظهر.</li><li>ارجع هنا: رتب المقاطع، واكتب أفكارك بينها، وصدّرها Word أو PDF.</li></ol>`}`;
    if (tab === 'favx') box.innerHTML = `<div class="list">${F.favx.map((x, i) => `<article class="it"><p class="matn full">${esc(x.x)}</p><span class="tag">${esc(N.cite(x.src))}</span><div class="row" style="margin-top:.4rem"><a class="btn" href="${esc(x.src.u)}">${ic('book')}موضعه</a><button class="btn" data-act="fx-clip" data-i="${i}">${ic('cut')}إلى ملفي</button><button class="btn" data-act="fx-del" data-i="${i}">${ic('trash')}أزله</button></div></article>`).join('') || '<p class="empty">حدد أي نص واضغط «مفضلة».</p>'}</div>`;
    if (tab === 'favp') box.innerHTML = `<div class="list two">${F.favp.filter((x) => N.lib.b[x[0]]).map((x) => `<a class="it" href="${N.bookUrl(x[0], x[1])}"><b>${esc(N.lib.b[x[0]].t)}</b><span class="tag"><em>${N.pl(x[0], x[1])}</em><span>${esc(N.au(x[0]).name)}</span></span></a>`).join('') || '<p class="empty">افتح أي صفحة من كتاب واضغط علامة الحفظ فوقها.</p>'}</div>`;
    if (tab === 'marks' || tab === 'hl' || tab === 'notes') box.innerHTML = `<div class="list two">${N.mineList(tab)}</div>`;
    $('#imp').onchange = (ev) => N.importBackup(ev.target.files[0]);
  };
  A.dt = (b) => { tab = b.dataset.v; V.desk(); };
  A['fx-del'] = (b) => { S().favx.splice(+b.dataset.i, 1); N.save(); V.desk(); };
  A['fx-clip'] = (b) => { const x = S().favx[+b.dataset.i]; N.addBlock({ k: 'clip', x: x.x, src: x.src }); };

  /* ---------- محرر الملف ---------- */
  let D = null; let tm; const later = () => { clearTimeout(tm); tm = setTimeout(() => save(D).then(() => { const s = $('#dsv'); if (s) s.textContent = 'محفوظ'; }), 500); const s = $('#dsv'); if (s) s.textContent = 'يحفظ…'; };
  const NB = { h: 'عنوان', p: 'فقرة', idea: 'فكرة خاصة بي' };
  const blk = (b, i) => `<section class="blk k-${b.k}" data-i="${i}">${b.k === 'clip' ? `<blockquote class="matn" contenteditable="true" role="textbox" aria-label="المقطع" data-f="x">${esc(b.x)}</blockquote><p class="cite">${esc(N.cite(b.src))}</p>${(b.src.fns || []).length ? `<details class="bf"><summary>${b.src.fns.length === 1 ? 'هامش واحد' : cnt(b.src.fns.length, ['هامشا', '', 'هامشان', 'هوامش'])}${ic('down')}</summary>${b.src.fns.map((f, k) => `<p><b>(${k + 1})</b> ${esc(f)}</p>`).join('')}</details>` : ''}<textarea rows="1" data-f="n" placeholder="تعليقك على المقطع" aria-label="تعليقك على المقطع">${esc(b.n || '')}</textarea>` : b.k === 'h' ? `<input type="text" data-f="x" value="${esc(b.x)}" placeholder="العنوان" aria-label="عنوان">` : `<textarea rows="${b.k === 'idea' ? 3 : 4}" data-f="x" placeholder="${b.k === 'idea' ? 'اكتب فكرتك الخاصة' : 'اكتب فقرتك'}" aria-label="${NB[b.k]}">${esc(b.x)}</textarea>`}
    <div class="blk-t"><span class="tag">${b.k === 'clip' ? 'مقطع' : NB[b.k]}</span>${b.src && b.src.u ? `<a class="ib" href="${esc(b.src.u)}" aria-label="افتح موضعه" title="موضعه">${ic('book')}</a>` : ''}<button class="ib" data-act="bk-up" data-i="${i}" aria-label="قدّمه" title="قدّمه">${ic('chu')}</button><button class="ib" data-act="bk-dn" data-i="${i}" aria-label="أخّره" title="أخّره">${ic('down')}</button><button class="ib" data-act="bk-del" data-i="${i}" aria-label="احذفه" title="احذفه">${ic('trash')}</button></div></section>`;
  const edit = (d) => {
    D = d; const me = S().me;
    N.view.innerHTML = `<div class="rd desk"><div class="rd-top"><a class="btn" href="#/desk">${ic('right')}<span>ملفاتي</span></a><span class="tag" id="dsv" aria-live="polite">محفوظ</span></div>
      <input type="text" class="dtitle" id="d-t" value="${esc(d.t)}" aria-label="عنوان الملف"><div class="row" style="margin:.5rem 0 1rem"><select id="d-k" aria-label="نوع الملف" style="width:auto">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${d.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select><input type="text" id="d-m" value="${esc(me)}" placeholder="اسم الباحث أو الخطيب" aria-label="اسم الباحث أو الخطيب" style="flex:1;min-width:180px"></div>
      <div class="expb card"><b>تصدير</b><div class="row"><button class="btn pri" data-act="ex" data-v="docx">${ic('file')}Word</button><button class="btn pri" data-act="ex" data-v="pdf">${ic('file')}PDF</button><button class="btn" data-act="ex" data-v="print">${ic('print')}طباعة</button><button class="btn" data-act="ex" data-v="txt">${ic('copy')}نسخ كنص</button>${navigator.canShare ? `<button class="btn" data-act="ex" data-v="share">${ic('share')}مشاركة</button>` : ''}</div></div>
      <div id="bls">${d.blocks.map(blk).join('') || `<p class="empty">الملف فارغ. حدد أي نص بالبرنامج واضغط «اقتطع لملفي»، أو ابدأ بالكتابة من هنا.</p>`}</div>
      <div class="row adds"><button class="btn" data-act="bk-add" data-v="h">${ic('plus')}عنوان</button><button class="btn" data-act="bk-add" data-v="p">${ic('plus')}فقرة</button><button class="btn" data-act="bk-add" data-v="idea">${ic('plus')}فكرة خاصة بي</button><a class="btn" href="#/find">${ic('search')}ابحث واقتطع</a></div>
      <button class="btn" data-act="desk-del" style="margin-top:1.6rem">${ic('trash')}احذف الملف</button></div>`;
    $('#d-t').oninput = (e) => { D.t = e.target.value || 'بدون عنوان'; later(); }; $('#d-k').onchange = (e) => { D.kind = e.target.value; later(); }; $('#d-m').oninput = (e) => { S().me = e.target.value; N.save(); };
    $('#bls').oninput = (e) => { const f = e.target.dataset.f; if (!f) return; const i = +e.target.closest('.blk').dataset.i; D.blocks[i][f] = e.target.value === undefined ? e.target.innerText : e.target.value; grow(e.target); later(); };
    $$('.blk textarea').forEach(grow); if (N.trUI) N.trUI(N.view);
  };
  const grow = (t) => { if (t.tagName !== 'TEXTAREA') return; t.style.height = 'auto'; t.style.height = Math.min(900, t.scrollHeight + 4) + 'px'; };
  const redo = async (keep) => { await save(D); const y = scrollY; edit(D); scrollTo(0, keep == null ? y : y + keep); };
  A['bk-add'] = async (b) => { D.blocks.push({ id: N.uid('b'), k: b.dataset.v, x: '' }); await redo(); const L = $$('.blk'); const f = $('[data-f=x]', L[L.length - 1]); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); } };
  const mv = (n) => async (b) => { const i = +b.dataset.i; const j = i + n; if (j < 0 || j >= D.blocks.length) return; [D.blocks[i], D.blocks[j]] = [D.blocks[j], D.blocks[i]]; await redo(); const f = $(`.blk[data-i="${j}"]`); if (f) f.scrollIntoView({ block: 'nearest' }); };
  A['bk-up'] = mv(-1); A['bk-dn'] = mv(1);
  A['bk-del'] = async (b) => { const i = +b.dataset.i; const x = D.blocks.splice(i, 1)[0]; await redo(); const t = $('#toast'); N.toast(''); t.innerHTML = 'حُذف المقطع <button data-act="bk-undo">تراجع</button>'; A['bk-undo'] = async () => { D.blocks.splice(i, 0, x); t.hidden = true; await redo(); }; };
  A['desk-del'] = async (b) => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'اضغط مرة ثانية لحذف الملف نهائيا'; return; } clearTimeout(tm); await N.dbDel('desk', D.id); P = null; if (S().desk === D.id) { S().desk = ''; N.save(); } N.toast('حُذف الملف'); N.go('#/desk'); };
  A.ex = async (b) => { clearTimeout(tm); await save(D); b.disabled = true; try { await N.exportDoc(D, b.dataset.v); } catch (e) { N.toast('تعذّر التصدير على هذا المتصفح. جرّب صيغة أخرى.'); } b.disabled = false; };
})();
