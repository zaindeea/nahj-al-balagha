/* نهج البلاغة التفاعلي — الواجهة */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic } = N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const view = $('#view');
  const DEV = 'تصميم وتطوير: زين العابدين البهادلي'; const TEL = '07901327798';
  const ZAIN = `<svg viewBox="1000 21000 115400 32500" role="img" aria-label="Zain"><polygon fill="#FF6065" points="1502.76,21489.12 11858.86,34598.56 12516.38,33831.44 12516.38,27475.39 29721.49,27584.98 15310.85,44735.34 21064.14,44790.14 38707.63,26817.87 38707.63,21489.12"/><polygon class="zt" fill="#0E647D" points="39282.97,52926.99 28926.88,39817.55 28269.36,40584.66 28269.36,46940.72 11064.24,46831.12 25474.88,29680.76 19721.59,29625.97 2078.11,47598.24 2078.11,52926.99"/><polygon class="zt" fill="#0E647D" points="88837.45,52926.99 95007.12,52926.99 95007.12,33110.47 110432.9,52933.86 115883.37,52926.99 115883.37,22194.77 109713.7,22194.77 109713.7,41958.31 94322.22,22194.77 88837.45,22194.77"/><polygon fill="#FF6065" points="41876.85,52926.99 56478.93,22194.77 62759.65,22194.77 48664.12,52926.99"/><polygon class="zt" fill="#0E647D" points="77293.59,52926.99 62759.65,22194.77 59540.76,29212.9 64985.73,41023.41 54136.79,40995.12 51727.52,46247.99 67287.24,46249.81 70403.82,52926.99"/><polygon class="zt" fill="#0E647D" points="86243.57,33785.18 86243.57,52926.99 79887.48,52926.99 79887.48,27886.55"/><polygon fill="#FF6065" points="79887.48,22194.77 86243.57,22194.77 86243.57,31065.64 79887.48,25167.01"/></svg>`;
  const LOGO = `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="نهج البلاغة التفاعلي"> <defs><linearGradient id="nbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#127A97"/><stop offset="1" stop-color="#0A4859"/></linearGradient></defs> <rect width="512" height="512" rx="112" fill="url(#nbg)"/> <path fill="#7FB7C7" d="M160 238C160 196 122 170 66 132C61 129 56 132 56 137V438C56 444 61 447 66 445L160 408Z"/> <path fill="#7FB7C7" d="M352 238C352 196 390 170 446 132C451 129 456 132 456 137V438C456 444 451 447 446 445L352 408Z"/> <path class="dl" fill="#FFFFFF" d="M180 236C180 190 146 164 90 118C86 114 80 117 80 123V424C80 430 85 433 90 431L180 398Z"/> <path class="dr" fill="#FFFFFF" d="M332 236C332 190 366 164 422 118C426 114 432 117 432 123V424C432 430 427 433 422 431L332 398Z"/> <path class="dg" fill="#FF6065" d="M256 108C268 152 312 172 312 236V398H200V236C200 172 244 152 256 108Z"/> <circle class="dg" cx="256" cy="82" r="12" fill="#FF6065"/></svg>`;
  N.ZAIN = ZAIN; N.DEV = DEV; N.TEL = TEL; N.view = view; N.$ = $; N.$$ = $$;
  let S; const go = (h) => { location.hash = h; };
  N.go = go;

  /* ---------- أدوات ---------- */
  let tt;
  const toast = (m) => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2600); };
  N.toast = toast;
  const link = (e, pi) => `#/r/${e.id}${pi == null ? '' : '/' + pi}`;
  const cmOf = (id) => N.CMS.find((c) => c.id === id);
  N.download = (name, data, type) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const card = (e, o = {}) => {
    const v = (e.p.find((p) => p.k === 'v') || e.p[0]).x;
    const t = e.t === 'h' || e.t === 'g' ? '' : `<b>${esc(e.title)}</b>`;
    return `<a class="it" href="${link(e, o.pi)}"><span class="tag"><em>${N.label(e)}</em>${o.src ? `<span>${esc(o.src)}</span>` : ''}${S.read.includes(e.id) ? ic('check') : ''}${S.marks.includes(e.id) ? ic('mark') : ''}</span>${t}<p class="${o.ui ? 'ui' : ''}">${o.html || esc(t ? v.slice(0, 220) : N.quote(e).slice(0, 260))}</p></a>`;
  };
  const icons = () => { $('[data-act=search]').innerHTML = ic('search'); $('[data-act=settings]').innerHTML = ic('gear'); $$('[data-zain]').forEach((z) => { z.innerHTML = ZAIN; }); };

  /* ---------- النص مع الكلمات المشروحة ---------- */
  /** spans: [a,b,key] ، sups: [pos,num] */
  const markup = (x, spans, sups = []) => {
    const ev = [];
    const m = []; spans.slice().sort((a, b) => a[0] - b[0]).forEach((s) => { const l = m[m.length - 1]; if (l && s[0] < l[1]) { l[1] = Math.max(l[1], s[1]); l[2].push(s[2]); } else m.push([s[0], s[1], [s[2]]]); });
    const cuts = new Set([0, x.length]); m.forEach((s) => { cuts.add(s[0]); cuts.add(s[1]); }); sups.forEach((s) => cuts.add(s[0]));
    const c = [...cuts].sort((a, b) => a - b); let h = '';
    const txt = (s) => esc(s).replace(/\[([^\]]*)\]/g, '<span class="var" title="في نسخة">[$1]</span>');
    for (let i = 0; i < c.length; i++) {
      const at = c[i];
      m.filter((s) => s[1] === at).forEach(() => { h += '</span>'; });
      sups.filter((s) => s[0] === at && at > 0).forEach((s) => { h += `<sup class="fn" data-fn="${s[1]}">${s[1]}</sup>`; });
      m.filter((s) => s[0] === at && s[0] < s[1]).forEach((s) => { h += `<span class="gl" role="button" tabindex="0" data-g="${s[2].join(',')}">`; });
      if (i + 1 < c.length) h += txt(x.slice(at, c[i + 1]));
    }
    return h;
  };
  /** ملاحظات الفقرة: من شرح عبده + المعجم المبسط */
  const notesFor = (e, pi) => {
    if (e.edited) return [];
    const out = [];
    (N.abduh[e.id] || []).forEach((n, i) => { if (n[0] === pi) out.push([n[1], n[2], 'a' + i]); });
    (N.extra.glo[e.id] || []).forEach((n, i) => { if (n[0] === pi) out.push([n[1], n[2], 'm' + i]); });
    return out;
  };
  const noteText = (e, key) => {
    if (key[0] === 'a') { const n = N.abduh[e.id][+key.slice(1)]; return { x: n[5], s: `محمد عبده، ج${n[6]} ص${n[7]}` }; }
    return { x: N.extra.glo[e.id][+key.slice(1)][3], s: 'المعجم المبسّط' };
  };
  const termOf = (e, n) => (n[0] >= 0 && e.p[n[0]] && !e.edited ? e.p[n[0]].x.slice(n[1], n[2]).replace(/\s*\[[^\]]*\]/g, '') : '');

  /* ---------- النافذة الصغيرة ---------- */
  const pop = $('#pop'); let popFor = null;
  const hidePop = () => { pop.hidden = true; if (popFor) popFor.classList.remove('on'); popFor = null; };
  const showPop = (el, title, items) => {
    if (popFor === el) { hidePop(); return; }
    hidePop(); popFor = el; el.classList.add('on');
    pop.innerHTML = `<button class="ib" data-act="pop-x" aria-label="إغلاق">${ic('x')}</button><h5>${esc(title)}</h5>` + items.map((n) => `<p>${esc(n.x)} <small>(${esc(n.s)})</small></p>`).join('');
    pop.hidden = false; const r = el.getBoundingClientRect(); const p = pop.getBoundingClientRect(); const W = document.documentElement.clientWidth;
    let top = r.bottom + 8; if (top + p.height > innerHeight - 76 && r.top > p.height + 80) top = r.top - p.height - 8;
    pop.style.top = top + scrollY + 'px'; pop.style.left = Math.max(12, Math.min(W - p.width - 12, r.left + r.width / 2 - p.width / 2)) + 'px';
  };

  /* ---------- النافذة السفلية ---------- */
  const sheet = $('#sheet'); let back = null;
  const openSheet = (html, label) => { if (sheet.hidden) back = document.activeElement; const b = $('.sheet-in'); b.innerHTML = html; b.setAttribute('aria-label', label); sheet.hidden = false; document.body.style.overflow = 'hidden'; const f = $('input,button', b); if (f) f.focus(); };
  const closeSheet = () => { if (sheet.hidden) return; N.deepStop(); sheet.hidden = true; document.body.style.overflow = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); };
  N.openSheet = openSheet; N.closeSheet = closeSheet;
  const head = (t) => `<h2><span>${t}</span><button class="ib" data-act="close" aria-label="إغلاق">${ic('x')}</button></h2>`;
  N.sheetHead = head;

  /* ---------- المظهر ---------- */
  const paint = () => {
    let t = S.theme; if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const r = document.documentElement; r.setAttribute('data-theme', t);
    r.style.setProperty('--rf', `'${S.font}',serif`); r.style.setProperty('--rs', S.size + 'px'); r.style.setProperty('--rl', S.lh);
  };
  const settings = () => openSheet(`${head('إعدادات القراءة')}
    <div class="g"><b>المظهر</b><div class="seg">${[['light', 'نهاري', 'sun'], ['dark', 'ليلي', 'moon'], ['warm', 'دافئ', 'paper'], ['auto', 'تلقائي', 'auto']].map((t) => `<button class="btn ${S.theme === t[0] ? 'on' : ''}" data-act="theme" data-v="${t[0]}" aria-pressed="${S.theme === t[0]}">${ic(t[2])}${t[1]}</button>`).join('')}</div></div>
    <div class="g"><b>خط النص</b><div class="seg">${[['Amiri', 'الأميري'], ['Cairo', 'القاهرة'], ['Tajawal', 'تجوال']].map((t) => `<button class="btn ${S.font === t[0] ? 'on' : ''}" style="font-family:${t[0]}" data-act="font" data-v="${t[0]}" aria-pressed="${S.font === t[0]}">${t[1]}</button>`).join('')}</div></div>
    <div class="g"><label class="f">حجم الخط: <span id="sz">${S.size}</span><input type="range" id="i-size" min="17" max="38" value="${S.size}"></label></div>
    <div class="g"><label class="f">تباعد الأسطر: <span id="lh">${(+S.lh).toFixed(1)}</span><input type="range" id="i-lh" min="1.6" max="2.7" step="0.1" value="${S.lh}"></label></div>
    <div class="g"><b>لغة الواجهة</b><div class="seg">${[['ar', 'العربية'], ['en', 'English']].map((t) => `<button class="btn ${S.lang === t[0] ? 'on' : ''}" data-act="lang" data-v="${t[0]}" aria-pressed="${S.lang === t[0]}">${t[1]}</button>`).join('')}</div></div>
    <div class="g"><b>صوت القراءة</b><div class="seg">${[['fus', 'فصحى'], ['iq', 'عراقي']].map((t) => `<button class="btn ${S.dial === t[0] ? 'on' : ''}" data-act="dial" data-v="${t[0]}" aria-pressed="${S.dial === t[0]}">${t[1]}</button>`).join('')}<button class="btn" data-act="say-try">${ic('sound')}جرّبه</button></div><p class="tag" id="dialn">${N.dialNote()}</p></div>
    <p class="matn" style="margin:.6rem 0">قِيمَةُ كُلِّ امْرِئٍ مَا يُحْسِنُهُ.</p>
    <div class="g row"><a class="btn" href="#/studio">${ic('image')}استوديو البطاقات</a><a class="btn" href="#/manage">${ic('pen')}لوحة الإضافة والاستيراد</a><a class="btn" href="#/about">${ic('info')}حول البرنامج</a></div>`, 'الإعدادات');

  /* ---------- الرئيسية ---------- */
  let dayShift = 0;
  const pool = () => N.entries.filter((e) => e.t === 'h' && !N.CONTEXT.has(e.id) && N.quote(e).length < 190 && N.quote(e).length > 24);
  const homeQuote = () => { const p = pool(); const d = new Date(); const k = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); return p[(k * 37 + dayShift * 101) % p.length]; };
  const vHome = () => {
    const e = homeQuote(); const a = (N.abduh[e.id] || [])[0]; const s = (N.extra.simple[e.id] || [])[0];
    const done = S.read.length; const pct = Math.round(done / N.total * 100); const last = S.last && N.byId[S.last];
    const LB = N.lib; const bk = S.lastbk && LB.b[S.lastbk]; const pages = LB.o.reduce((x, i) => x + LB.b[i].n, 0);
    view.innerHTML = `<div class="stack home">
      <form class="fb" id="hf"><input type="search" id="hq" placeholder="ابحث في النهج والشروح و${LB.o.length} كتابا" enterkeyhint="search" autocomplete="off" aria-label="ابحث في البرنامج"><button class="btn pri" type="submit">${ic('search')}<span>ابحث</span></button></form>
      <section class="hero"><span class="tag"><span>${dayShift ? 'حكمة' : 'حكمة اليوم'}</span><span>${N.label(e)}</span></span>
        <blockquote>${esc(N.quote(e))}</blockquote>
        ${s ? `<p>${esc(s[2])}</p>` : a ? `<p>${esc(a[5])} <small>(محمد عبده)</small></p>` : ''}
        <div class="row"><a class="btn" href="${link(e)}">${ic('book')}الشروح</a><button class="btn" data-act="card" data-id="${e.id}">${ic('image')}بطاقة</button><button class="btn" data-act="other">${ic('again')}غيرها</button></div></section>
      <section class="big">
        <a class="bigd b1" href="#/lib/k"><b>نهج البلاغة</b><p>${N.counts.k} خطبة، ${N.counts.l} كتابا، ${N.counts.h} حكمة، بشروحها وإعرابها وترجمتها</p><span>${ic('book')}</span></a>
        <a class="bigd b2" href="#/shelf"><b>مكتبة الإمام</b><p>${N.cnt(LB.o.length, N.W.bk)} بنصها: المستدرك، والمسانيد، والمناقب، وما نزل فيه، والسيرة</p><span>${ic('lib')}</span></a>
        <a class="bigd b3" href="#/desk"><b>مكتب الباحث والخطيب</b><p>اقتطع من أي مكان مع الهامش والصفحة، واكتب أفكارك، وصدّر Word أو PDF</p><span>${ic('cut')}</span></a></section>
      ${last || bk ? `<section class="two2">${last ? `<a class="card cont" href="${link(last)}"><span><span class="tag">متابعة القراءة</span><b>${N.label(last)}${'hg'.includes(last.t) ? '' : `: ${esc(last.title)}`}</b></span>${ic('left')}</a>` : ''}${bk ? `<a class="card cont" href="${N.bookUrl(S.lastbk, S.lastb[S.lastbk] || 0)}"><span><span class="tag">من المكتبة، ${N.pl(S.lastbk, S.lastb[S.lastbk] || 0)}</span><b>${esc(bk.t)}</b></span>${ic('left')}</a>` : ''}</section>` : ''}
      ${N.homeExtra()}
      <section><h2 class="sec">تصفح حسب الموضوع</h2><div class="doors">
        ${[['#/merits', 'star', 'مناقب الإمام', 'كل منقبة ومن ذكرها ومن هو'], ['#/verses', 'verse', 'ما نزل فيه من القرآن', 'الآيات ومواضعها في الكتب'], ['#/authors', 'people', 'المؤلفون', 'من كتب في الإمام'], ['#/guide', 'list', 'دليل الكتب', 'المؤلفات فيه ومصادرها'], ['#/topics', 'compass', 'مواضيع النهج', 'الصبر والعدل والدنيا وغيرها'], ['#/idx/people', 'people', 'الأعلام والأماكن', 'المذكورون في النهج'], ['#/book', 'book', 'الكتاب صفحة صفحة', 'مع الحواشي'], ['#/tools', 'tools', 'الأدوات', 'الختمة والحفظ والاختبار']].map((d) => `<a class="door" href="${d[0]}">${ic(d[1])}<b>${d[2]}</b><small>${d[3]}</small></a>`).join('')}</div></section>
      <section class="card"><div class="row" style="justify-content:space-between"><b>إنجاز قراءة النهج</b><span class="tag">${done} من ${N.total}</span></div><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="إنجاز القراءة"><i style="width:${pct}%"></i></div>
        <p class="tag">${['k', 'l', 'h'].map((t) => `${N.TYPES[t].many}: ${S.read.filter((i) => i[0] === t).length} من ${N.counts[t]}`).join(' · ')}</p></section>
      <section><h2 class="sec">الشروح</h2><div class="cms">${N.CMS.map((c) => { const n = N.entries.filter((x) => N.has(x.id, c.id)).length; return `<div class="card cmc" style="--c:${c.color}"><i></i><div><b>${esc(c.name)}</b><small>${esc(c.book)}</small><small>${n ? `متوفر لـ ${n} نصا. ` : ''}${esc(c.note)}</small></div></div>`; }).join('')}</div></section></div>`;
    $('#hf').onsubmit = (ev) => { ev.preventDefault(); const t = $('#hq').value.trim(); if (t) N.findGo(t); else go('#/find'); };
  };

  /* ---------- المكتبة ---------- */
  let libQ = ''; let io = null; let addMore = null;
  const lazy = (arr, box, fn, step = 40) => {
    let i = 0; if (io) io.disconnect();
    const add = addMore = () => { if (i >= arr.length) return false; box.insertAdjacentHTML('beforeend', arr.slice(i, i + step).map(fn).join('')); i += step; if (i >= arr.length) { io.disconnect(); tail.remove(); } return true; };
    const tail = document.createElement('div'); tail.style.height = '1px'; box.after(tail);
    io = new IntersectionObserver((x) => { if (x[0].isIntersecting) add(); }, { rootMargin: '900px' }); add(); if (i < arr.length) io.observe(tail);
  };
  const vLib = (t = 'k') => {
    if (!['k', 'l', 'h', 'g', 'all'].includes(t)) t = 'k';
    view.innerHTML = `<div class="pt"><h1>نهج البلاغة</h1></div><div class="chips">${[['k', 'الخطب'], ['l', 'الكتب والرسائل'], ['h', 'قصار الحكم'], ['g', 'غريب كلامه'], ['all', 'الكل']].concat([]).map((x) => `<a class="chip" href="#/lib/${x[0]}" aria-pressed="${x[0] === t}" ${x[0] === t ? 'style="background:var(--accent);color:var(--on);border-color:var(--accent)"' : ''}>${x[1]}</a>`).join('')}</div>
      <div class="row" style="margin:.2rem 0 .5rem"><a class="btn" href="#/book">${ic('book')}اقرأه صفحة صفحة</a><a class="btn" href="#/topics">${ic('compass')}المواضيع</a><a class="btn" href="#/find/nahj">${ic('search')}ابحث في النهج</a></div>
      <input type="search" id="lq" placeholder="رقم النص أو كلمة من عنوانه" value="${esc(libQ)}" aria-label="تصفية القائمة" style="margin:.3rem 0 .9rem"><div class="list two" id="ll"></div>`;
    const draw = () => {
      const q = N.norm(libQ); const l = $('#ll'); l.innerHTML = ''; l.nextElementSibling && l.nextElementSibling.remove();
      const a = N.entries.filter((e) => (t === 'all' || e.t === t) && (!q || String(e.n) === q || N.norm(e.title + ' ' + e.head).includes(q)));
      if (!a.length) { l.innerHTML = '<p class="empty">ما من نص بهذا الرقم أو العنوان في هذا الباب.</p>'; return; }
      lazy(a, l, (e) => card(e));
    };
    draw(); $('#lq').oninput = (ev) => { libQ = ev.target.value; draw(); };
  };

  /* ---------- المواضيع ---------- */
  const vTopics = (id) => {
    const t = N.extra.topics.find((x) => x.id === id);
    if (!t) { view.innerHTML = `<div class="pt"><h1>ماذا يقول نهج البلاغة عن…؟</h1><p>اختر موضوعا لتقرأ أقرب النصوص إليه من الكتاب كله.</p></div><div class="tg">${N.extra.topics.map((x) => `<a class="it" href="#/topics/${x.id}"><b>${x.label}</b><small>${x.desc}</small></a>`).join('')}</div>`; return; }
    view.innerHTML = `<div class="pt"><a class="btn" href="#/topics">${ic('right')}كل المواضيع</a><h1 style="margin-top:.6rem">${t.label}</h1><p>${t.desc}. النصوص مرتبة بحسب كثرة ورود كلمات الموضوع فيها.</p></div><div class="list two" id="ll"></div>`;
    lazy(t.hits, $('#ll'), ([i, p]) => { const e = N.byId[i]; const x = e.p[p] ? e.p[p].x : ''; return card(e, { pi: p, html: esc((e.t === 'h' && e.p.length < 3 ? N.quote(e) : x).slice(0, 300)) }); }, 20);
  };

  /* ---------- القارئ ---------- */
  let cur = null;
  const paraHtml = (e, p, pi, cms) => {
    const K = e.id + ':' + pi; const hl = S.hl[K];
    const spans = notesFor(e, pi); let h = '';
    if (p.k === 's') return `<h3 class="sub">${esc(p.x)}</h3>`;
    h = p.k === 'v' ? `<p class="matn">${markup(p.x, spans)}</p>` : `<p class="${p.k === 'r' ? 'radi' : 'intro'}">${markup(p.x, spans)}</p>`;
    if (S.en) { const t = enOf(e, pi); if (t) h += `<p class="en" lang="en" dir="ltr">${esc(t.replace(/ \|\| /g, ' / '))}</p>`; }
    const shx = (c) => sharh(e, pi, c).replace(/<h4>(.*?)<\/h4>/g, `<h4>$1</h4><button class="ib shs noprint" data-act="say-sh" aria-label="استمع إلى الشرح" title="استمع إلى الشرح">${ic('sound')}</button>`);
    if (S.mode === 'both') for (const c of cms) h += shx(c);
    if (S.mode === 'cmp') { const two = S.cmp.map(cmOf).filter(Boolean); const x = two.map(shx); if (x.some(Boolean)) h += `<div class="cmp">${two.map((c, i) => `<div>${x[i] || `<p class="sh no" style="--c:${c.color}"><b>${esc(c.name)}:</b> لا شرح له على هذه الفقرة.</p>`}</div>`).join('')}</div>`; }
    if (p.k === 'v') h += `<div class="tools"><span>تظليل</span>${[['a', 'تركوازي', '--hl-a', '#0E647D'], ['b', 'مرجاني', '--hl-b', '#FF6065'], ['c', 'ممزوج', '--hl-c', '#876271']].map((x) => `<button class="dot" data-act="hl" data-k="${K}" data-v="${x[0]}" aria-pressed="${hl === x[0]}" aria-label="تظليل ${x[1]}"><i style="background:${x[3]}"></i></button>`).join('')}<button class="btn" data-act="say" data-pi="${pi}" style="margin-inline-start:auto" aria-label="استمع من هذه الفقرة">${ic('sound')}استمع</button><button class="btn" data-act="clip-pa" data-pi="${pi}">${ic('cut')}اقتطع</button><button class="btn" data-act="tr-pa" data-pi="${pi}">${ic('globe')}ترجم</button><button class="btn" data-act="card" data-id="${e.id}" data-pi="${pi}">${ic('image')}بطاقة</button><button class="btn" data-act="copy" data-id="${e.id}" data-pi="${pi}">${ic('copy')}نسخ</button></div>`;
    return `<section class="pa ${hl ? 'hl-' + hl : ''}" id="p${pi}">${h}</section>`;
  };
  const sharh = (e, pi, c) => {
    let h = '';
    if (c.id === 'abduh') {
      const L = (N.abduh[e.id] || []).filter((n) => n[3] === pi || (pi === firstV(e) && n[3] < 0));
      if (L.length) h += `<div class="sh" style="--c:${c.color}"><h4>${c.name}</h4> <span class="src">ج${L[0][6]} ص${L[0][7]}${L[L.length - 1][7] !== L[0][7] ? '–' + L[L.length - 1][7] : ''}</span><ul>${L.map((n) => { const t = termOf(e, n); return `<li>${t ? `<b>${esc(t)}:</b> ` : ''}${esc(n[5])}</li>`; }).join('')}</ul></div>`;
    }
    if (c.id === 'simple') (N.extra.simple[e.id] || []).filter((n) => n[0] === pi).forEach((n) => { h += `<div class="sh" style="--c:${c.color}"><h4>${c.name}</h4> <span class="src">إعداد البرنامج</span><p>${n[1] ? `<span class="q">«${esc(n[1])}…»</span> ` : ''}${esc(n[2])}</p></div>`; });
    if (c.id === 'irab' && N.has(e.id, 'irab') && (S.cm === 'irab' || S.mode === 'cmp')) {
      const D = (N.raw.irab || {}).all; if (!D) { if (pi === firstV(e)) h += `<p class="tag ld">جاري تحميل الإعراب…</p>`; } else (D[e.id] || []).forEach((n) => { if (n[0] === pi) h += `<div class="sh" style="--c:${c.color}"><h4>${c.name}</h4> <span class="src">منهاج البراعة، ج${n[1]} ص${n[2]}</span>${n[3].map((l) => `<p>${pageMarks(l)}</p>`).join('')}</div>`; });
    }
    if (c.id === 'iraqi' && N.iraqi[e.id] && pi === firstV(e)) h += `<div class="sh iq" style="--c:${c.color}"><h4>${c.name}</h4> <span class="src">إعداد البرنامج</span><p>${esc(N.iraqi[e.id])}</p></div>`;
    if (c.id === 'dibaj') (N.dibaj.idx[e.id] || []).forEach((s, i) => { if (s[0] === pi) h += `<details class="sh long" style="--c:${c.color}" data-d="${e.id}|${i}"><summary><h4>${c.name}</h4><span class="src">الديباج الوضي، ج${s[1]} ص${s[2]} · ${N.cnt(s[4], N.W.ex)}</span>${ic('down')}</summary><div class="hb"></div></details>`; });
    if (c.id === 'hadid' || c.id === 'maytham' || c.id === 'khui') {
      const ix = N[c.id].idx[e.id]; const kk = N.LKR[c.id];
      if (Array.isArray(ix)) ix.forEach((s, i) => { if (s[0] === pi) h += `<details class="sh long" style="--c:${c.color}" data-${kk}="${e.id}|${i}"><summary><h4>${c.name}</h4><span class="src">ج${s[1]} ص${s[2]} · ${s[3] > 5000 ? 'نحو ' + Math.round(s[3] / 5 / 180) + ' دقيقة قراءة' : 'شرح قصير'}</span>${ic('down')}</summary><div class="hb"></div></details>`; });
      else if (ix && ix.see && pi === e.p.length - 1) { const o = N.byId[ix.see]; h += `<div class="sh" style="--c:${c.color}"><h4>${c.name}</h4><p>شرحه مدموج مع <a href="${link(o)}">${N.label(o)}</a>.</p></div>`; }
    }
    (N.custom[e.id] || []).filter((n) => n.cm === c.id && (n.para === pi || (n.para == null && pi === e.p.length - 1) || (n.para >= e.p.length && pi === e.p.length - 1))).forEach((n) => { h += `<div class="sh" style="--c:${c.color}"><h4>${esc(c.name)}</h4> <span class="src">${[n.v && 'ج' + esc(n.v), n.p && 'ص' + esc(n.p), n.kind === 'sum' ? 'ملخّص' : ''].filter(Boolean).join(' · ')}</span><p style="white-space:pre-line">${esc(n.x)}</p></div>`; });
    return h;
  };
  const enOf = (e, pi) => { const r = N.raw.en && N.raw.en.all[e.id]; const t = r && r[1].find((x) => x[0] === pi); return t ? t[1] : ''; };
  const firstV = (e) => { const i = e.p.findIndex((p) => p.k !== 's'); return i < 0 ? 0 : i; };
  const pageMarks = (l) => esc(l).replace(/⟦(\d+):(\d+)⟧/g, '<span class="pg">ج$1 ص$2</span>');
  const longSeg = (d) => { const k = 'hdmu'.split('').find((x) => x in d.dataset); const [id, i] = d.dataset[k].split('|'); const dir = N.LK[k]; const seg = N[dir].idx[id][+i]; return { dir, refs: seg[dir === 'dibaj' ? 5 : 4], size: seg[3], id }; };
  const longHtml = (dir, data, at) => (dir === 'dibaj'
    ? data.map(([ph, ps], n) => `<div class="di" data-l="${at}.${n}">${ph ? `<b>${esc(ph)}</b>` : ''}${ps.map((l) => `<p>${pageMarks(l).replace(/\{/g, '﴿').replace(/\}/g, '﴾')}</p>`).join('')}</div>`).join('')
    : data.map((l, n) => (l.startsWith('# ') ? `<h5 class="shh" data-l="${at}.${n}">${esc(l.slice(2))}</h5>` : `<p data-l="${at}.${n}">${pageMarks(l)}</p>`)).join(''));
  const fillHadid = async (d) => {
    if (d.dataset.busy) return; const { dir, refs } = longSeg(d); const box = $('.hb', d); const at = +(d.dataset.part || 0);
    if (at >= refs.length) return;
    d.dataset.busy = 1; $('.hm', d) && $('.hm', d).remove(); $('.er', d) && $('.er', d).remove(); box.insertAdjacentHTML('beforeend', '<p class="tag ld">جاري التحميل…</p>');
    try {
      const [f, k] = refs[at]; const data = await N.lazyFile(dir, f); $('.ld', d).remove(); d.dataset.part = at + 1;
      box.insertAdjacentHTML('beforeend', longHtml(dir, data[k], at) + (at + 1 < refs.length ? `<button class="btn hm" data-act="hmore" style="width:100%;margin-top:.7rem">تابع الشرح (${at + 1} من ${refs.length})</button>` : ''));
    } catch (er) { $('.ld', d).outerHTML = `<p class="er">تعذّر تحميل هذا الجزء. إذا كنت بدون إنترنت فنزّل الشرح كاملا من <a href="#/about">حول البرنامج</a>. <button class="btn" data-act="hmore">أعد المحاولة</button></p>`; }
    delete d.dataset.busy;
  };
  /** يفتح موضعا داخل شرح طويل: h.مقطع.جزء.سطر أو d.مقطع.جزء.عبارة */
  const openAt = async (id, tg) => {
    const [k, i, part, line] = tg.split('.'); const d = $$('details.long', view).find((x) => x.dataset[k] === `${id}|${i}`); if (!d) return;
    d.dataset.auto = 1; d.open = true; while (d.dataset.busy) await new Promise((r) => setTimeout(r, 30));
    for (let n = 0; n < 40 && d.isConnected && +(d.dataset.part || 0) <= +part; n++) { const was = d.dataset.part; await fillHadid(d); if (d.dataset.part === was) break; }
    const el = $(`[data-l="${part}.${line}"]`, d) || d; el.scrollIntoView({ block: 'center' }); el.classList.add('hit');
  };
  let cmpIo = null;
  const vRead = (id, pi, tg) => {
    const e = N.byId[id]; if (!e) { go('#/lib/k'); return; }
    if (tg) { const c = N.LK[tg[0]] || 'hadid'; if (S.mode !== 'both') S.mode = 'both'; if (S.cm !== 'all' && S.cm !== c) S.cm = 'all'; }
    if (S.en && !(N.raw.en || {}).all) N.need('en').then(() => { N.index = null; if (cur === e && location.hash.split('/')[2] === id) redraw(); }, () => { S.en = false; N.save(); toast('تعذّر تحميل الترجمة. تأكد من الاتصال.'); });
    if ((S.cm === 'irab' || (S.mode === 'cmp' && S.cmp.includes('irab'))) && !(N.raw.irab || {}).all) N.need('irab').then(() => { if (cur === e && location.hash.split('/')[2] === id) redraw(); }, () => toast('تعذّر تحميل الإعراب. تأكد من الاتصال.'));
    const same = cur === e; cur = e; if (e.t !== 'm') { S.last = e.id; N.save(); }
    const cms = S.cm === 'all' ? N.CMS : N.CMS.filter((c) => c.id === S.cm);
    const cx = N.extra.ctx[id]; const pv = N.entries[e.order - 1]; const nx = N.entries[e.order + 1];
    const isH = e.t === 'h' || e.t === 'g';
    const none = S.mode === 'both' && !cms.some((c) => N.has(id, c.id));
    const enT = S.en && N.raw.en && N.raw.en.all[id] ? N.raw.en.all[id][0] : '';
    view.innerHTML = `<article class="rd ${S.mode === 'cmp' ? 'wide' : ''}"><div class="rd-top"><button class="btn" data-act="back">${ic('right')}<span>رجوع</span></button><div class="row">
        <button class="ib" data-act="say" aria-label="استمع إلى النص" title="استماع">${ic('sound')}</button>
        <button class="ib tx" data-act="en" aria-pressed="${S.en}" aria-label="الترجمة الإنكليزية" title="الترجمة الإنكليزية">EN</button>
        ${isH ? `<button class="ib" data-act="memo" aria-pressed="${!!S.hifz[id]}" aria-label="أضفها إلى الحفظ" title="إلى الحفظ">${ic('brain')}</button>` : ''}
        <button class="ib" data-act="clip-all" aria-label="اقتطع النص كاملا لملفي" title="اقتطعه كاملا">${ic('cut')}</button>
        <button class="ib" data-act="mark" aria-pressed="${S.marks.includes(id)}" aria-label="أضفه إلى المفضلة" title="المفضلة">${ic('mark')}</button>
        <a class="ib" href="#/book/${(N.buildPages(), N.pageOf[id] + 1)}" aria-label="فتح في الكتاب" title="في الكتاب">${ic('book')}</a>
        <button class="ib" data-act="print" aria-label="طباعة أو حفظ PDF" title="طباعة">${ic('print')}</button></div></div>
      <header class="rd-h"><span class="tag" style="color:var(--warm)">${N.label(e)}${e.edited ? ' · نص معدّل من لوحتك' : ''}</span>${isH ? '' : `<h1>${esc(e.title)}</h1>`}${e.head && !isH ? `<p class="hd">${esc(e.head)}</p>` : ''}${enT && !isH ? `<p class="en" lang="en" dir="ltr">${esc(enT)}</p>` : ''}${S.en ? `<p class="tag">${N.raw.en ? 'الترجمة من مجموعة OpenShiaLib، ولم تُراجع. قد تتقدم جملة على فقرتها أو تتأخر عنها.' : 'جاري تحميل الترجمة…'}</p>` : ''}</header>
      ${cx ? `<details class="card ctx" open><summary>السياق في 30 ثانية <span class="tag">(إعداد البرنامج)</span></summary><dl><div><dt>متى؟</dt><dd>${esc(cx.when)}</dd></div><div><dt>لمن؟</dt><dd>${esc(cx.toWhom)}</dd></div><div><dt>المناسبة</dt><dd>${esc(cx.occasion)}</dd></div></dl></details>` : ''}
      <div class="lbl-row"><button class="btn ${S.mode === 'both' ? 'on' : ''}" data-act="mode" data-v="both" aria-pressed="${S.mode === 'both'}">مع الشروح</button><button class="btn ${S.mode === 'text' ? 'on' : ''}" data-act="mode" data-v="text" aria-pressed="${S.mode === 'text'}">النص فقط</button><button class="btn ${S.mode === 'cmp' ? 'on' : ''}" data-act="mode" data-v="cmp" aria-pressed="${S.mode === 'cmp'}">${ic('cols')}مقارنة</button></div>
      ${S.mode === 'cmp' ? `<div class="cmp-pick">${[0, 1].map((k) => `<label class="f">${k ? 'الشرح الثاني' : 'الشرح الأول'}<select data-cmp="${k}">${N.CMS.filter((c) => !c.add || N.has(id, c.id) || S.cmp[k] === c.id).map((c) => `<option value="${c.id}" ${S.cmp[k] === c.id ? 'selected' : ''} ${S.cmp[1 - k] === c.id ? 'disabled' : ''}>${esc(c.name)}${N.has(id, c.id) ? '' : ' (لا يوجد هنا)'}</option>`).join('')}</select></label>`).join('')}</div>` : ''}
      ${S.mode === 'both' ? `<div class="chips" role="group" aria-label="اختيار الشارح"><button class="chip" data-act="cm" data-v="all" aria-pressed="${S.cm === 'all'}">كل الشروح</button>${N.CMS.map((c) => `<button class="chip ${N.has(id, c.id) ? '' : 'dim'}" data-act="cm" data-v="${c.id}" aria-pressed="${S.cm === c.id}">${esc(c.name)}</button>`).join('')}</div>` : ''}
      ${none ? `<p class="card" style="margin:.4rem 0 .8rem">${S.cm === 'all' ? 'لا يوجد شرح لهذا النص في البرنامج بعد.' : `لا يوجد شرح لـ${esc(cmOf(S.cm) ? cmOf(S.cm).name : '')} على هذا النص بعد.`} <a href="#/manage/${id}">أضفه من اللوحة</a>.</p>` : ''}
      <p class="tag noprint">اضغط الكلمة المنقّطة لترى معناها.</p>
      <div id="paras">${e.p.map((p, i) => paraHtml(e, p, i, cms)).join('')}</div>
      <button class="btn ${S.read.includes(id) ? 'on' : 'pri'} noprint" data-act="read" style="width:100%;margin-top:.8rem">${ic('check')}${S.read.includes(id) ? 'مقروء، اضغط للإلغاء' : 'أتممت قراءته'}</button>
      <section class="card note" style="margin-top:1rem"><label class="f">ملاحظاتي على هذا النص<textarea id="note" rows="3" placeholder="تُحفظ تلقائيا على جهازك">${esc(S.notes[id] || '')}</textarea></label><span class="tag" id="ns"></span></section>
      <section class="card noprint" id="rec" style="margin-top:.8rem"></section>
      <nav class="pn" aria-label="التنقل بين النصوص">${pv ? `<a class="btn" href="${link(pv)}">${ic('right')}${N.label(pv)}</a>` : '<span></span>'}${nx ? `<a class="btn" href="${link(nx)}">${N.label(nx)}${ic('left')}</a>` : ''}</nav></article>`;
    paintMark();
    if (cmpIo) cmpIo.disconnect(); const wide = S.mode === 'cmp' && matchMedia('(min-width:760px)').matches;
    cmpIo = wide ? new IntersectionObserver((x) => x.forEach((v) => { if (v.isIntersecting) { cmpIo.unobserve(v.target); const d = v.target; if (!d.dataset.auto) { d.dataset.auto = 1; d.open = true; fillHadid(d); } } }), { rootMargin: '500px' }) : null;
    $$('details.long', view).forEach((d) => {
      if (wide) { cmpIo.observe(d); return; }
      d.addEventListener('toggle', () => { if (d.open && !d.dataset.part && !d.dataset.auto) fillHadid(d); });
      if ((S.mode === 'cmp' || (S.mode === 'both' && S.cm !== 'all')) && longSeg(d).size < 3500) { d.dataset.auto = 1; d.open = true; fillHadid(d); }
    });
    $$('[data-cmp]', view).forEach((x) => { x.onchange = () => { S.cmp[+x.dataset.cmp] = x.value; N.save(); redraw(); }; });
    if (N.recUI) N.recUI(e);
    let nt; $('#note').oninput = (ev) => { const v = ev.target.value; if (v.trim()) S.notes[id] = v; else delete S.notes[id]; clearTimeout(nt); nt = setTimeout(() => { N.save(); $('#ns') && ($('#ns').textContent = 'حُفظت'); }, 400); };
    if (tg) { scrollTo(0, 0); openAt(id, tg); return true; }
    if (pi != null && $('#p' + pi)) { const el = $('#p' + pi); requestAnimationFrame(() => { el.scrollIntoView(); el.classList.add('flash'); }); return true; }
    return same ? 'keep' : false;
  };
  const paintMark = () => { const b = $('[data-act=mark]'); if (b && cur) { const on = S.marks.includes(cur.id); b.setAttribute('aria-pressed', on); $('svg', b).style.fill = on ? 'var(--coral)' : 'none'; } };

  /* ---------- الكتاب ---------- */
  const pageHtml = (pg) => {
    let fn = 0; const notes = []; const wantA = S.foot && (S.cm === 'all' || S.cm === 'abduh'); let body = ''; const seen = [];
    if (pg.start) body += `<h2 class="bab">${N.TYPES[pg.chapter].chapter}</h2>`;
    pg.items.forEach((it) => {
      const { e, pi, first } = it; const p = e.p[pi]; const big = 'kl'.includes(e.t);
      if (first && big) body += `<div class="bk-h"><a href="${link(e)}">${N.label(e)}</a><p>${esc(e.head || e.title)}</p></div>`;
      if (p.k === 's') { body += `<h3 class="sub">${esc(p.x)}</h3>`; return; }
      const sups = [];
      if (wantA && !e.edited) (N.abduh[e.id] || []).forEach((n) => { if (n[3] === pi || (first && n[3] < 0)) { fn++; notes.push(`<p><b>(${fn})</b> ${esc(n[5])}</p>`); sups.push([n[3] < 0 ? 1 : n[4], fn]); } });
      const no = first && !big && e.t !== 'm' ? `<a class="bk-n" href="${link(e)}">${e.t === 'g' ? 'غريب ' : ''}${e.n}</a>` : '';
      body += p.k === 'v' ? `<p class="matn">${no}${markup(p.x, wantA ? [] : notesFor(e, pi).map((s) => [s[0], s[1], e.id + '.' + s[2]]), sups)}</p>` : `<p class="${p.k === 'r' && e.t !== 'm' ? 'radi' : p.k === 'r' ? 'matn' : 'intro'}">${no}${markup(p.x, [], sups)}</p>`;
      if (S.foot && S.cm !== 'all' && S.cm !== 'abduh') { const c = cmOf(S.cm); if (c) seen.push(sharh(e, pi, c)); }
    });
    const ex = seen.join('');
    return `<article class="sheet-pg"><div class="run"><span>نهج البلاغة</span><span>${N.TYPES[pg.chapter].many}</span></div>${body}${notes.length ? `<div class="fns" role="note" aria-label="حواشي محمد عبده">${notes.join('')}</div>` : ''}${ex ? `<div class="fns">${ex}</div>` : ''}<p class="pgno">${pg.n + 1}</p></article>`;
  };
  let flowIo = null;
  const vBook = (n) => {
    const P = N.buildPages(); if (n) S.page = Math.max(0, Math.min(P.length - 1, n - 1)); if (S.page >= P.length) S.page = 0; N.save();
    const cm = N.CMS.filter((c) => N.entries.some((e) => N.has(e.id, c.id)));
    view.innerHTML = `<h1 class="noprint" style="position:absolute;width:1px;height:1px;overflow:hidden">الكتاب</h1><div class="bk-bar rd"><button class="btn" data-act="toc">${ic('list')}الفهرس</button><button class="btn ${S.flow ? 'on' : ''}" data-act="flow" aria-pressed="${S.flow}">${S.flow ? 'قراءة متواصلة' : 'صفحة صفحة'}</button>
      <label><input type="checkbox" id="foot" ${S.foot ? 'checked' : ''}> الحواشي</label>${S.foot ? `<select id="fcm" aria-label="شارح الحواشي" style="width:auto;max-width:100%"><option value="abduh">محمد عبده</option>${cm.filter((c) => c.id !== 'abduh').map((c) => `<option value="${c.id}" ${S.cm === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : ''}</div>
      ${N.planBar(S.page)}<div id="pgs"></div>${S.flow ? '' : `<div class="pager"><button class="btn" data-act="pg" data-v="-1" ${S.page ? '' : 'disabled'} aria-label="الصفحة السابقة">${ic('right')}السابقة</button><input type="number" id="pn" min="1" max="${P.length}" value="${S.page + 1}" aria-label="رقم الصفحة"><span>من ${P.length}</span><button class="btn pri" data-act="pg" data-v="1" ${S.page < P.length - 1 ? '' : 'disabled'} aria-label="الصفحة التالية">التالية${ic('left')}</button></div>`}`;
    const box = $('#pgs'); const wire = (r) => $$('details.sh', r).forEach((d) => { if (!d._w) { d._w = 1; d.addEventListener('toggle', () => { if (d.open && !d.dataset.part) fillHadid(d); }); } });
    if (flowIo) flowIo.disconnect();
    if (!S.flow) { box.innerHTML = pageHtml(P[S.page]); wire(box); $('#pn').onchange = (ev) => { const v = parseInt(ev.target.value, 10); if (v) go('#/book/' + Math.max(1, Math.min(P.length, v))); }; } else {
      let i = S.page; const add = () => { for (let k = 0; k < 3 && i < P.length; k++, i++) { const d = document.createElement('div'); d.dataset.i = i; d.innerHTML = pageHtml(P[i]); box.appendChild(d); wire(d); see.observe(d); } if (i < P.length) box.appendChild(end); else end.remove(); };
      const see = new IntersectionObserver((x) => x.forEach((v) => { if (v.isIntersecting) { S.page = +v.target.dataset.i; clearTimeout(see.t); see.t = setTimeout(N.save, 500); } }), { rootMargin: '-45% 0px -45% 0px' });
      const end = document.createElement('div'); end.style.height = '2px'; add();
      flowIo = new IntersectionObserver((x) => { if (x[0].isIntersecting) { flowIo.unobserve(end); add(); if (end.isConnected) flowIo.observe(end); } }, { rootMargin: '1200px' }); flowIo.observe(end);
    }
    $('#foot').onchange = (ev) => { S.foot = ev.target.checked; vBook(); }; if ($('#fcm')) $('#fcm').onchange = (ev) => { S.cm = ev.target.value === 'abduh' ? 'all' : ev.target.value; vBook(); };
  };
  const toc = () => {
    N.buildPages();
    openSheet(`${head('فهرس الكتاب')}<div class="sr"><input type="search" id="tq" placeholder="رقم أو كلمة من العنوان" aria-label="بحث في الفهرس"></div><div class="toc" id="tl"></div>`, 'الفهرس');
    const draw = () => { const q = N.norm($('#tq').value); $('#tl').innerHTML = ['m', 'k', 'l', 'h', 'g'].map((t) => { const a = N.entries.filter((e) => e.t === t && (!q || String(e.n) === q || N.norm(e.title).includes(q))); return a.length ? `<h3 class="sub">${N.TYPES[t].many}</h3>` + a.map((e) => `<a href="#/book/${N.pageOf[e.id] + 1}">${t === 'm' ? '' : `<b>${e.n}</b>`}<span>${esc(e.title)}</span><small>${N.pageOf[e.id] + 1}</small></a>`).join('') : ''; }).join('') || '<p class="empty">ما من عنوان مطابق.</p>'; };
    draw(); $('#tq').oninput = draw;
  };

  /* ---------- الاستوديو ---------- */
  const BG = { teal: ['#0B4C5F', '#0E647D', '#FFFFFF', '#FFB3B5'], night: ['#041A21', '#0B3B49', '#E8F3F6', '#7CC4D6'], blend: ['#0E647D', '#FF6065', '#FFFFFF', '#FFFFFF'], paper: ['#FFF8F7', '#FCEDEC', '#0A2E39', '#C43B43'], coral: ['#D94A50', '#FF6065', '#FFFFFF', '#FFE3E4'] };
  const BGN = { teal: 'تركوازي', night: 'ليلي', blend: 'متدرج', paper: 'ورقي', coral: 'مرجاني' };
  const st = { q: '', ref: '', bg: 'teal', font: 'Amiri', ratio: 'sq', size: 88, sign: true };
  const setCard = (e, pi) => { const x = pi == null || (e.t === 'h' && e.p.length < 3) ? N.quote(e) : e.p[pi].x.replace(/\s*\[[^\]]*\]/g, ''); st.q = x.length > 420 ? x.slice(0, x.lastIndexOf(' ', 420)) + '…' : x; st.ref = `الإمام علي بن أبي طالب (ع) · نهج البلاغة، ${N.label(e)}`; st.size = 88; };
  const vStudio = () => {
    if (!st.q) setCard(homeQuote());
    view.innerHTML = `<div class="pt"><h1>استوديو البطاقات</h1></div><div class="stu"><div class="pvw"><canvas id="cv" width="1080" height="1080" role="img" aria-label="معاينة البطاقة"></canvas></div><div class="form">
      <label class="f">النص<textarea id="sq" rows="4">${esc(st.q)}</textarea></label><label class="f">المصدر<input type="text" id="sf" value="${esc(st.ref)}"></label>
      <div><b>الخلفية</b><div class="sw">${Object.keys(BG).map((k) => `<button data-act="bg" data-v="${k}" aria-label="${BGN[k]}" title="${BGN[k]}" aria-pressed="${st.bg === k}" style="background:linear-gradient(135deg,${BG[k][0]},${BG[k][1]})"></button>`).join('')}</div></div>
      <div class="two"><label class="f">الخط<select id="sn">${[['Amiri', 'الأميري'], ['Cairo', 'القاهرة'], ['Tajawal', 'تجوال']].map((f) => `<option value="${f[0]}" ${st.font === f[0] ? 'selected' : ''}>${f[1]}</option>`).join('')}</select></label><label class="f">الأبعاد<select id="sr"><option value="sq">مربع</option><option value="st" ${st.ratio === 'st' ? 'selected' : ''}>ستوري</option></select></label></div>
      <label class="f">أكبر حجم للخط<input type="range" id="ss" min="34" max="110" value="${st.size}"></label>
      <label><input type="checkbox" id="sg" ${st.sign ? 'checked' : ''}> توقيع البرنامج والمطوّر</label>
      <div class="row"><button class="btn pri" data-act="png">${ic('save')}تنزيل صورة</button><button class="btn" data-act="share" ${navigator.canShare ? '' : 'hidden'}>${ic('share')}مشاركة</button><button class="btn" data-act="rnd">${ic('again')}حكمة أخرى</button></div></div></div>`;
    [['sq', 'q'], ['sf', 'ref'], ['sn', 'font'], ['sr', 'ratio'], ['ss', 'size']].forEach(([i, k]) => { $('#' + i).oninput = (ev) => { st[k] = k === 'size' ? +ev.target.value : ev.target.value; draw(); }; });
    $('#sg').onchange = (ev) => { st.sign = ev.target.checked; draw(); }; draw();
  };
  const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  let logoI; let zainI; let drawN = 0;
  const draw = async () => {
    const cv = $('#cv'); if (!cv) return; const me = ++drawN;
    if (!logoI) logoI = await img('data:image/svg+xml,' + encodeURIComponent(LOGO));
    if (!zainI) zainI = await img('data:image/svg+xml,' + encodeURIComponent(ZAIN.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1154" height="325" ')));
    try { await Promise.all([document.fonts.load(`400 40px ${st.font}`, 'نهج'), document.fonts.load('600 24px Cairo', 'نهج')]); } catch (e) { /* الخط البديل */ }
    if (me !== drawN || !cv.isConnected) return;
    const W = 1080; const H = st.ratio === 'st' ? 1920 : 1080; cv.width = W; cv.height = H; const g = cv.getContext('2d'); const [a, b, ink, acc] = BG[st.bg];
    const gr = g.createLinearGradient(W, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // قوس باب الشعار خلفية خفيفة
    g.save(); g.globalAlpha = 0.09; g.fillStyle = ink; const as = (H * 0.96) / 290; g.translate(W / 2 - 256 * as, H - 398 * as); g.scale(as, as); g.fill(new Path2D('M256 108C268 152 312 172 312 236V398H200V236C200 172 244 152 256 108Z')); g.restore();
    g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = ink; const maxW = W - 200; const boxH = H - (st.sign ? 470 : 380); let size = st.size; let lines;
    for (; size >= 24; size -= 2) { g.font = `${st.font === 'Amiri' ? 400 : 600} ${size}px ${st.font}, Amiri, serif`; lines = []; let l = ''; st.q.split(/\s+/).filter(Boolean).forEach((w) => { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; }); if (l) lines.push(l); if (lines.length * size * 1.85 <= boxH) break; }
    const lh = size * 1.85; let y = (H - (st.sign ? 90 : 0)) / 2 - (lines.length * lh) / 2 + lh * 0.68 - 30; lines.forEach((l) => { g.fillText(l, W / 2, y); y += lh; });
    g.fillStyle = acc; g.fillRect(W / 2 - 45, y - lh * 0.35, 90, 5); g.font = '600 27px Cairo, sans-serif'; let rf = 27; while (g.measureText(st.ref).width > W - 140 && rf > 16) { rf--; g.font = `600 ${rf}px Cairo, sans-serif`; } g.fillText(st.ref, W / 2, y + 48);
    if (st.sign) {
      const by = H - 92; if (logoI) g.drawImage(logoI, W - 128, by - 30, 60, 60); g.fillStyle = ink; g.textAlign = 'right'; g.font = '600 23px Cairo, sans-serif'; g.fillText('نهج البلاغة التفاعلي', W - 142, by + 8);
      g.fillStyle = '#FFFFFF'; g.beginPath(); if (g.roundRect) g.roundRect(64, by - 24, 124, 48, 12); else g.rect(64, by - 24, 124, 48); g.fill(); if (zainI) g.drawImage(zainI, 76, by - 14, 100, 28);
      g.fillStyle = ink; g.textAlign = 'left'; g.font = '600 21px Cairo, sans-serif'; g.fillText('زين العابدين البهادلي · 07901327798', 202, by + 7);
    }
  };
  const png = () => new Promise((ok) => $('#cv').toBlob(ok, 'image/png'));

  /* ---------- مقتنياتي ---------- */
  N.mineList = (mt) => {
    const hl = Object.keys(S.hl); const nt = Object.keys(S.notes);
    if (mt === 'marks') return S.marks.map((i) => card(N.byId[i])).join('') || '<p class="empty">ما حفظت نصا بعد. افتح أي خطبة أو كتاب أو حكمة واضغط علامة المفضلة فوقها.</p>';
    if (mt === 'hl') return hl.map((k) => { const [i, p] = k.split(':'); const e = N.byId[i]; const x = e.p[+p]; return x ? `<div class="hl-${S.hl[k]}">${card(e, { pi: +p, html: `<span class="matn" style="font-size:1.12rem;line-height:2;display:inline">${esc(x.x.slice(0, 300))}</span>` })}</div>` : ''; }).join('') || '<p class="empty">ما من فقرات مظللة. اختر لونا أسفل أي فقرة أثناء القراءة.</p>';
    return nt.map((i) => card(N.byId[i], { html: esc(S.notes[i]), ui: 1 })).join('') || '<p class="empty">ما من ملاحظات. اكتبها في آخر أي نص.</p>';
  };
  N.importBackup = async (f) => {
    if (!f) return;
    try { const j = JSON.parse(await f.text()); const c = N.cleanState(j.state || j); if (!Object.keys(c).length && !Array.isArray(j.desk)) throw 0;
      S.marks = [...new Set([...S.marks, ...(c.marks || [])])]; S.read = [...new Set([...S.read, ...(c.read || [])])]; S.hl = { ...(c.hl || {}), ...S.hl }; S.notes = { ...(c.notes || {}), ...S.notes }; S.hifz = { ...(c.hifz || {}), ...S.hifz }; if (!S.plan && c.plan) S.plan = c.plan; if (c.quiz && c.quiz.n > S.quiz.n) S.quiz = c.quiz;
      const seen = new Set(S.favx.map((x) => x.x)); S.favx.push(...(c.favx || []).filter((x) => !seen.has(x.x))); const sp = new Set(S.favp.map(String)); S.favp.push(...(c.favp || []).filter((x) => !sp.has(String(x))));
      for (const d of (Array.isArray(j.desk) ? j.desk : [])) if (d && typeof d.id === 'string' && typeof d.t === 'string' && Array.isArray(d.blocks) && d.blocks.every((b) => b && typeof b.x === 'string')) { const old = await N.dbGet('desk', d.id); if (!old || old.m < d.m) await N.dbPut('desk', d); }
      N.save(); N.views.desk(); toast('أُضيفت النسخة إلى مكتبك');
    } catch (e) { toast('هذا الملف ليس نسخة احتياطية من البرنامج'); }
  };

  /* ---------- حول ---------- */
  const vAbout = () => {
    view.innerHTML = `<div class="rd prose"><div class="pt">${LOGO.replace(/nbg/g, 'lg3').replace('width="512" height="512"', 'width="84" height="84"')}<h1>نهج البلاغة التفاعلي</h1><p>الإصدار ${N.VERSION}</p></div>${N.old ? '<p class="card"><b>ملفاتك من إصدارين مختلفين.</b> صفحة index.html أقدم من بقية الملفات. احذف مجلد البرنامج، وفك الملف المضغوط الجديد بمجلد فارغ.</p>' : ''}
      <section class="card" style="display:flex;gap:1rem;align-items:center"><span class="zain" style="width:96px">${ZAIN}</span><span>${DEV}<br><a href="tel:${TEL}"><bdi dir="ltr">${TEL}</bdi></a></span></section>
      <h2>العمل بدون إنترنت</h2><p>النهج كله وحواشي محمد عبده والإعراب تُحفظ على جهازك من أول فتح. الشروح الطويلة وكتب المكتبة ينزل منها ما تفتحه، أو نزّلها كاملة من هنا.</p><div class="row"><button class="btn pri" data-act="lib-dl-all">${ic('save')}مكتبة الإمام كلها (37 ميغابايت)</button><button class="btn" data-act="dl" data-v="khui">${ic('save')}الخوئي (14)</button><button class="btn" data-act="dl" data-v="hadid">${ic('save')}ابن أبي الحديد (12)</button><button class="btn" data-act="dl" data-v="maytham">${ic('save')}ابن ميثم (6)</button><button class="btn" data-act="dl" data-v="dibaj">${ic('save')}الديباج (4)</button><span class="tag" id="dls" aria-live="polite"></span></div>
      <h2>مصادر النصوص</h2><ul><li>النص المشكّل: نسخة رقمية مفتوحة على GitHub (WWGTX/NahjulBalaghah)، قوبلت كلمة كلمة بنسخة OpenITI على ترقيم طبعة صبحي الصالح، وأُكملت منها النواقص.</li><li>حواشي محمد عبده وشرح ابن أبي الحديد والديباج الوضي وبعض كتب المكتبة: مجموعة OpenITI، مع رقم الجزء والصفحة.</li><li>شرح ابن ميثم، ومنهاج البراعة، ومستدرك نهج البلاغة، وأكثر كتب المكتبة: النسخ النصية لمكتبة أهل البيت، كما نشرتها OpenITI على GitHub (RAW_ABLibrary). حُذفت مقدمات المحققين المعاصرين وحواشيهم وفهارسهم، وبقي نص المؤلف بأرقام صفحات الطبعة.</li><li>منهاج البراعة: الأجزاء 1 إلى 14 فقط، وهي ما كتبه الميرزا الخوئي بنفسه. الأجزاء بعدها أكملها مؤلفون معاصرون.</li><li>دليل الكتب: وصف الشيخ آقا بزرك الطهراني في «الذريعة إلى تصانيف الشيعة».</li><li>«الشرح المبسّط» و«شرح بالعراقي» و«السياق في 30 ثانية» و«المعجم المبسّط» وتعريفات المؤلفين والأعلام: إعداد البرنامج، ولم يراجعها مختص بعد.</li><li>الترجمة الإنكليزية: مجموعة OpenShiaLib المفتوحة، ولم تُراجع.</li><li>نص الآيات: حزمة quran-json، برخصة CC BY 4.0.</li></ul>
      <h2>كيف جُمعت المناقب والآيات؟</h2><p>بالبحث الآلي عن عبارة كل حديث أو آية داخل نصوص المكتبة، ثم عُرضت مواضعها بالجزء والصفحة. فقد يفوت موضع كُتب بلفظ مختلف، وقد يظهر موضع ذُكرت فيه العبارة عرضا. ورود الخبر لا يعني الحكم بصحته، والكتب من مذاهب مختلفة وتنقل آراء أصحابها.</p>
      <h2>الترخيص</h2><p>النصوص الأصلية تراثية قديمة. نسخ OpenITI الرقمية منشورة برخصة <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="noopener">CC BY-NC-SA 4.0</a>: مع ذكر المصدر، ولغير الأغراض التجارية، وبنفس الرخصة. الكتب المعاصرة المحفوظة الحقوق موجود منها عناوينها وفهارسها فقط.</p><p>لتصحيح نص أو إضافة شرح استعمل <a href="#/manage">لوحة الإضافة والاستيراد</a>، ولإضافة كتاب كامل استعمل <a href="#/addbook">كتبي</a>.</p><h2>الخطوط</h2><p>الأميري والقاهرة وتجوال، برخصة OFL المفتوحة.</p></div>`;
  };
  const dlAll = async (b) => {
    const dir = b.dataset.v; const F = N[dir].files; const out = $('#dls'); b.disabled = true; let ok = 0; let bad = 0;
    const put = 'caches' in window && location.protocol.startsWith('http') ? await caches.open('nahj-hadid-1').catch(() => null) : null;
    if (!put) { out.textContent = 'الشرح موجود أصلا مع ملفات البرنامج على جهازك.'; b.disabled = false; return; }
    const q = F.slice(); const run = async () => { while (q.length) { const f = q.shift(); const u = `./data/${dir}/${f}.js`; try { if (!(await put.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await put.put(u, r); } ok++; } catch (e) { bad++; } out.textContent = `${Math.round((ok + bad) / F.length * 100)}%`; } };
    await Promise.all([run(), run(), run(), run()]); b.disabled = false; out.textContent = bad ? `نزل ${ok} من ${F.length} ملفا. اضغط الزر لإكمال الباقي.` : 'نزل الشرح كاملا، ويعمل بدون إنترنت.';
  };

  /* ---------- التوجيه ---------- */
  const NAV = [['home', 'الرئيسية', 'home'], ['lib', 'النهج', 'book'], ['shelf', 'المكتبة', 'lib'], ['find', 'البحث', 'search'], ['desk', 'مكتبي', 'cut']];
  const TOP = [['home', 'الرئيسية'], ['lib', 'نهج البلاغة'], ['shelf', 'مكتبة الإمام'], ['merits', 'المناقب'], ['verses', 'الآيات'], ['find', 'البحث'], ['desk', 'مكتبي']];
  const PARENT = { book: 'lib', topics: 'lib', idx: 'lib', plan: 'home', hifz: 'home', tools: 'home', studio: 'home', manage: 'home', about: 'home', b: 'shelf', merits: 'shelf', verses: 'shelf', authors: 'shelf', guide: 'shelf', toc: 'shelf', addbook: 'shelf', r: 'lib' };
  const navs = (v) => {
    const low = NAV.some((x) => x[0] === v) ? v : PARENT[v] || 'home'; const hi = TOP.some((x) => x[0] === v) ? v : low; const cp = (x, on) => (x === on ? 'aria-current="page"' : '');
    $('#nav-bot').innerHTML = NAV.map((x) => `<a href="#/${x[0]}" ${cp(x[0], low)}>${ic(x[2])}<span>${x[1]}</span></a>`).join('');
    $('#nav-top').innerHTML = TOP.map((x) => `<a href="#/${x[0]}" ${cp(x[0], hi)}><span>${x[1]}</span></a>`).join('') + `<a href="#/tools" ${cp('tools', v)} aria-label="كل الأدوات" title="كل الأدوات">${ic('tools')}</a>`;
  };
  let depth = 0; const pos = {}; let lastHash = null;
  const route = () => {
    if (lastHash != null) pos[lastHash] = scrollY; hidePop(); closeSheet();
    const h = location.hash || '#/home'; const [, v = 'home', a, b, c] = h.split('/').map((x) => { try { return decodeURIComponent(x); } catch (er) { return x; } }); N.onRoute(v, a);
    if (io) io.disconnect(); if (flowIo) flowIo.disconnect(); addMore = null;
    let keep = false;
    if (v === 'book') vBook(parseInt(a, 10) || 0); else if (v === 'lib') vLib(a); else if (v === 'topics') vTopics(a); else if (v === 'r') keep = vRead(a, b == null ? null : +b, c); else if (N.views[v]) N.views[v](a, b, c);
    else if (v === 'studio') vStudio(); else if (v === 'mine') { go('#/desk'); return; } else if (v === 'manage') N.vManage(a); else if (v === 'about') vAbout(); else vHome();
    navs(v); if (N.trUI) N.trUI(document.body); if (keep !== true) scrollTo(0, route.back && pos[h] ? pos[h] : 0); if (route.back && pos[h] && N.views[v]) { const y = pos[h]; setTimeout(() => { if (location.hash === h && scrollY < 40) scrollTo(0, y); }, 260); }
    lastHash = h; document.title = v === 'r' && cur ? `${N.label(cur)} · نهج البلاغة` : 'نهج البلاغة التفاعلي';
  };
  N.route = route;
  // كل خطوة جديدة تاخذ رقما، فنعرف الرجوع من التقدم ونعيد موضع التمرير
  const step = (first) => { const st0 = history.state; route.back = !first && !!st0 && st0.i != null; if (route.back) depth = st0.i; else { depth = first ? 0 : depth + 1; try { history.replaceState({ i: depth }, ''); } catch (e) { /* إطار مقيّد */ } } };
  addEventListener('hashchange', () => { step(false); route(); });

  /* ---------- الأحداث ---------- */
  const redraw = N.redraw = () => { const y = scrollY; const h = location.hash.split('/'); if (h[1] === 'r') vRead(h[2]); else if (h[1] === 'book') vBook(); if (N.trUI) N.trUI(view); scrollTo(0, y); };
  const ACT = {
    search: () => go('#/find'), settings, ...N.acts, close: closeSheet, 'pop-x': hidePop, toc,
    lang: (b) => { S.lang = b.dataset.v; N.save(); location.reload(); }, dial: (b) => { S.dial = b.dataset.v; S.voice = ''; N.save(); settings(); }, 'say-try': () => N.sayText(S.dial === 'iq' ? 'قيمة كل امرئ ما يحسنه. يعني قيمة الواحد بالشي اللي يعرفه ويتقنه.' : 'قِيمَةُ كُلِّ امْرِئٍ مَا يُحْسِنُهُ.', 'تجربة الصوت'),
    theme: (b) => { S.theme = b.dataset.v; N.save(); paint(); settings(); }, font: (b) => { S.font = b.dataset.v; N.save(); paint(); settings(); },
    other: () => { dayShift++; vHome(); }, back: () => { if (depth > 0) { history.back(); } else go('#/lib/' + (cur ? cur.t : 'k')); },
    en: async () => { S.en = !S.en; N.save(); redraw(); if (!S.en) N.index = null; },
    mode: (b) => { S.mode = b.dataset.v; N.save(); redraw(); }, cm: (b) => { S.cm = b.dataset.v; N.save(); redraw(); },
    hmore: (b) => fillHadid(b.closest('details')),
    hl: (b) => { const k = b.dataset.k; if (S.hl[k] === b.dataset.v) delete S.hl[k]; else S.hl[k] = b.dataset.v; N.save(); const s = b.closest('.pa'); s.classList.remove('hl-a', 'hl-b', 'hl-c'); if (S.hl[k]) s.classList.add('hl-' + S.hl[k]); $$('.dot', s).forEach((d) => d.setAttribute('aria-pressed', d.dataset.v === S.hl[k])); },
    mark: () => { const i = S.marks.indexOf(cur.id); if (i < 0) S.marks.unshift(cur.id); else S.marks.splice(i, 1); N.save(); paintMark(); toast(i < 0 ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة'); },
    read: (b) => { const i = S.read.indexOf(cur.id); if (i < 0) S.read.push(cur.id); else S.read.splice(i, 1); N.save(); b.className = `btn ${i < 0 ? 'on' : 'pri'} noprint`; b.innerHTML = ic('check') + (i < 0 ? 'مقروء، اضغط للإلغاء' : 'أتممت قراءته'); if (i < 0) toast(`أتممت ${S.read.length} من ${N.total}`); },
    print: () => { $$('details.ctx').forEach((d) => { d.open = true; }); window.print(); },
    copy: async (b) => { const e = N.byId[b.dataset.id]; const t = `${e.p[+b.dataset.pi].x}\n(نهج البلاغة، ${N.label(e)})`; try { await navigator.clipboard.writeText(t); toast('نُسخ النص مع مصدره'); } catch (x) { toast('المتصفح منع النسخ. حدّد النص يدويا.'); } },
    card: (b) => { setCard(N.byId[b.dataset.id], b.dataset.pi == null ? null : +b.dataset.pi); if (location.hash === '#/studio') vStudio(); else go('#/studio'); },
    flow: () => { S.flow = !S.flow; vBook(); scrollTo(0, 0); }, pg: (b) => go('#/book/' + (S.page + 1 + +b.dataset.v)),
    bg: (b) => { st.bg = b.dataset.v; $$('[data-act=bg]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); },
    rnd: () => { const p = pool(); setCard(p[Math.floor(Math.random() * p.length)]); vStudio(); },
    png: async () => { N.download(`nahj-${Date.now()}.png`, await png()); toast('نزلت البطاقة'); },
    share: async () => { const f = new File([await png()], 'nahj.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { /* ألغى */ } } else toast('جهازك لا يدعم مشاركة الصور. نزّلها بدلا من ذلك.'); },
    exp: async () => { const { marks, read, hl, notes, plan, hifz, quiz, favx, favp } = S; N.download(`nahj-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'nahj', v: 4, state: { marks, read, hl, notes, plan, hifz, quiz, favx, favp }, desk: await N.dbAll('desk') }, null, 1), 'application/json'); },
    dl: dlAll
  };
  N.ACT = ACT;
  const glossary = (el) => {
    let e = cur; const keys = el.dataset.g.split(',').map((k) => { if (k.includes('.')) { const [i, r] = k.split('.'); e = N.byId[i]; return r; } return k; });
    showPop(el, el.textContent.replace(/\s*\[[^\]]*\]/g, ''), keys.map((k) => noteText(e, k)));
  };
  const start = async () => {
    // صفحة index.html من إصدار أقدم ما تطلب الملفات الجديدة، فنطلبها من هنا
    N.old = document.documentElement.dataset.v !== N.VERSION;
    if (!N.raw.dibajIndex || !N.views) {
      const get = (f) => new Promise((ok) => { const s = document.createElement('script'); s.src = './' + f; s.onload = s.onerror = ok; document.head.appendChild(s); });
      if (!N.raw.dibajIndex) await get('data/dibaj-index.js'); if (N.raw.dibajIndex) N.dibaj = N.raw.dibajIndex.all;
      if (!N.views) await get('js/plus.js');
      if (!N.views) { const m = $('.splash-in small'); if (m) m.textContent = 'ملف js/plus.js ناقص. احذف المجلد القديم وفك الملف المضغوط من جديد.'; return; }
    }
    if (!N.findGo) { const m = $('.splash-in small'); if (m) m.textContent = 'ملفاتك من إصدارين مختلفين. احذف المجلد القديم وفك الملف المضغوط بمجلد فارغ.'; return; }
    S = N.load(); await N.loadPacks(); icons(); paint();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
    document.addEventListener('click', (ev) => {
      const g = ev.target.closest('.gl'); if (g) { glossary(g); return; }
      const f = ev.target.closest('sup.fn'); if (f) { const n = $$('.fns p', f.closest('.sheet-pg'))[+f.dataset.fn - 1]; if (n) showPop(f, `حاشية ${f.dataset.fn}`, [{ x: n.textContent.replace(/^\(\d+\)\s*/, ''), s: 'محمد عبده' }]); return; }
      const b = ev.target.closest('[data-act]'); const act = b && (ACT[b.dataset.act] || N.acts[b.dataset.act]); if (act) { act(b, ev); return; }
      if (ev.target === sheet) closeSheet(); if (!ev.target.closest('#pop')) hidePop();
      if (ev.target.closest('.sheet a')) closeSheet();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { hidePop(); closeSheet(); }
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.gl,label.btn,span[role=button]')) { ev.preventDefault(); ev.target.click(); }
      if (location.hash.startsWith('#/book') && !S.flow && sheet.hidden && !/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) { if (ev.key === 'ArrowLeft') go('#/book/' + Math.min(N.pages.length, S.page + 2)); if (ev.key === 'ArrowRight' && S.page) go('#/book/' + S.page); }
      if (ev.key === 'Tab' && !sheet.hidden) { const f = $$('a,button,input,select,textarea', sheet).filter((x) => !x.disabled && x.offsetParent); if (f.length) { if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); } } }
    });
    document.addEventListener('input', (ev) => {
      if (ev.target.id === 'i-size') { S.size = +ev.target.value; $('#sz').textContent = S.size; paint(); N.save(); }
      if (ev.target.id === 'i-lh') { S.lh = +ev.target.value; $('#lh').textContent = S.lh.toFixed(1); paint(); N.save(); }
    });
    // سحب لتقليب الصفحات
    let tx = null; view.addEventListener('touchstart', (ev) => { tx = ev.touches.length === 1 ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, { passive: true });
    view.addEventListener('touchend', (ev) => { if (!tx || S.flow || !location.hash.startsWith('#/book')) return; const dx = ev.changedTouches[0].clientX - tx[0]; const dy = ev.changedTouches[0].clientY - tx[1]; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && !String(getSelection())) { if (dx > 0) go('#/book/' + Math.min(N.pages.length, S.page + 2)); else if (S.page) go('#/book/' + S.page); } }, { passive: true });
    step(true); route(); if (N.old) toast('صفحة index.html من إصدار أقدم. التفاصيل في «حول البرنامج».');
    const sp = $('#splash'); const out = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 520); };
    sp.addEventListener('click', out, { once: true }); setTimeout(() => sp.isConnected && out(), 5000);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('وصل تحديث جديد. أعد فتح البرنامج لتطبيقه.'); }); navigator.serviceWorker.register('./sw.js').catch(() => {}); }
  };
  Object.assign(N, { card, link, head, lazy, pool, fillLong: fillHadid, cur: () => cur });
  N.start = start;
})();
