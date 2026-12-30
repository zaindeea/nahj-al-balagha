/* نهج البلاغة التفاعلي — النواة: تحميل البيانات، التطبيع، التخزين */
(() => {
  'use strict';
  const N = (window.NAHJ = window.NAHJ || {});
  N.VERSION = '4.1.0';

  /* ---------- البيانات ---------- */
  const raw = N.raw;
  N.TYPES = {
    m: { one: 'المقدمة', many: 'المقدمة', chapter: 'مقدمة الكتاب' },
    k: { one: 'الخطبة', many: 'الخطب', chapter: 'باب المختار من خطب أمير المؤمنين (ع) وأوامره' },
    l: { one: 'الكتاب', many: 'الكتب والرسائل', chapter: 'باب المختار من كتب أمير المؤمنين (ع) ورسائله' },
    h: { one: 'الحكمة', many: 'قصار الحكم', chapter: 'باب المختار من حكم أمير المؤمنين (ع) ومواعظه' },
    g: { one: 'غريب كلامه', many: 'غريب كلامه', chapter: 'باب المختار من حكم أمير المؤمنين (ع) ومواعظه' }
  };
  N.CMS = [
    { id: 'abduh', name: 'الشيخ محمد عبده', book: 'شرح نهج البلاغة', note: 'حواشٍ لغوية وأدبية موجزة، منقولة بنصها مع الجزء والصفحة.', color: 'var(--c1)' },
    { id: 'hadid', name: 'ابن أبي الحديد المعتزلي', book: 'شرح نهج البلاغة — 20 جزءا', note: 'شرح تاريخي وأدبي موسوعي، منقول بنصه مع الجزء والصفحة.', color: 'var(--c2)' },
    { id: 'dibaj', name: 'الإمام يحيى بن حمزة', book: 'الديباج الوضي — 6 أجزاء', note: 'شرح عبارة بعبارة من القرن الثامن الهجري، منقول بنصه مع الجزء والصفحة.', color: 'var(--c6)' },
    { id: 'maytham', name: 'ابن ميثم البحراني', book: 'شرح نهج البلاغة (الشرح الكبير) — 5 أجزاء', note: 'شرح كلامي وبلاغي من القرن السابع الهجري، منقول بنصه مع الجزء والصفحة.', color: 'var(--c4)' },
    { id: 'khui', name: 'الميرزا حبيب الله الخوئي', book: 'منهاج البراعة — الأجزاء 1 إلى 14', note: 'شرح موسوعي للخطب: اللغة والإعراب والمعنى، منقول بنصه مع الجزء والصفحة. توقف المؤلف عند الخطبة 230.', color: 'var(--c5)' },
    { id: 'irab', name: 'الإعراب', book: 'من منهاج البراعة للميرزا الخوئي', note: 'أبواب «الإعراب» وحدها، لكل خطبة شرحها المؤلف.', color: 'var(--c3)' },
    { id: 'simple', name: 'الشرح المبسّط', book: 'إعداد البرنامج', note: 'خلاصة بلغة اليوم لكل الحكم ولمقاطع من الخطب والكتب، وليست نقلا عن أحد الشرّاح.', color: 'var(--c3)' },
    { id: 'iraqi', name: 'شرح بالعراقي', book: 'إعداد البرنامج', note: 'توضيح باللهجة العراقية لحكم مختارة، وليس نقلا عن أحد الشرّاح.', color: 'var(--c2)' }
  ];

  N.entries = raw.text.all.map((r, i) => ({
    id: r[0], t: r[0][0], n: +r[0].slice(1), title: r[1], head: r[2], order: i,
    p: r[3].map((x) => ({ k: 'vsri'[x[0]], x: x[1] }))
  }));
  N.byId = Object.fromEntries(N.entries.map((e) => [e.id, e]));
  N.counts = { k: 0, l: 0, h: 0, g: 0 };
  N.entries.forEach((e) => { if (e.t in N.counts) N.counts[e.t]++; });
  N.total = N.entries.length - 1;
  N.label = (e) => (e.t === 'm' ? 'المقدمة' : `${N.TYPES[e.t].one} ${e.n}`);
  N.abduh = raw.abduh.all;
  N.extra = raw.extra.all;
  N.hadid = raw.hadidIndex.all;
  N.dibaj = raw.dibajIndex ? raw.dibajIndex.all : { idx: {}, files: [] };
  /** الشروح الطويلة: تُحمّل أجزاؤها عند الفتح */
  N.LONG = ['hadid', 'maytham', 'khui', 'dibaj'];
  ['maytham', 'khui'].forEach((x) => { N[x] = raw[x + 'Index'] ? raw[x + 'Index'].all : { idx: {}, files: [] }; });
  N.LK = { h: 'hadid', d: 'dibaj', m: 'maytham', u: 'khui' }; N.LKR = { hadid: 'h', dibaj: 'd', maytham: 'm', khui: 'u' };
  N.lib = raw.libix ? raw.libix.all : { b: {}, o: [], au: {} };
  N.iraqi = (raw.iraqi && raw.iraqi.all) || {};

  /* ---------- النص ---------- */
  const MARK = /[\u064B-\u065F\u0670\u0640\u0610-\u061A\u06D6-\u06ED]/;
  const MAP = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي' };
  /** تطبيع مع خريطة مواضع حتى نظلل النتيجة داخل النص المشكّل */
  N.normMap = (s) => {
    let out = ''; const map = []; let sp = true;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (MARK.test(c) || c === 'ء') continue;
      const m = MAP[c] || c;
      if (/[\u0621-\u064A0-9A-Za-z]/.test(m)) { out += m.toLowerCase(); map.push(i); sp = false; }
      else if (/[\u0660-\u0669]/.test(m)) { out += String(m.charCodeAt(0) - 0x660); map.push(i); sp = false; }
      else if (!sp) { out += ' '; map.push(i); sp = true; }
    }
    return { n: out, map };
  };
  N.norm = (s) => N.normMap(String(s || '')).n.trim();
  N.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  N.bare = (s) => s.replace(/[\u064B-\u0652\u0670]/g, '');
  /** نص الحكمة بدون «وقال عليه السلام» */
  N.quote = (e) => {
    const v = e.p.filter((p) => p.k === 'v').map((p) => p.x).join(' ');
    return v.replace(/^و?َ?ق[^\s]*\s+\(عليه السلام\)\s*:\s*/, '').replace(/\s*\[[^\]]*\]/g, '').trim();
  };

  /* ---------- الحالة ---------- */
  const KEY = 'nahj_state_v3';
  const DEF = {
    theme: 'light', font: 'Amiri', size: 23, lh: 2.1, mode: 'both', cm: 'all', read: [], marks: [], hl: {}, notes: {},
    last: null, page: 0, flow: false, foot: true, seenSplash: 0,
    en: false, cmp: ['abduh', 'dibaj'], rate: 0.9, voice: '', dial: 'fus', lang: 'ar', tl: 'fa', favx: [], favp: [], lastb: {}, desk: '', me: '', sc: [], cont: true, plan: null, hifz: {}, quiz: { n: 0, right: 0 }
  };
  let mem = null;
  N.load = () => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    N.state = { ...DEF, ...N.cleanState(s) };
    return N.state;
  };
  N.cleanState = (s) => {
    const o = {};
    if (!s || typeof s !== 'object') return o;
    for (const k of Object.keys(DEF)) if (k in s && (DEF[k] === null || typeof s[k] === typeof DEF[k]) && Array.isArray(s[k]) === Array.isArray(DEF[k])) o[k] = s[k];
    if (o.read) o.read = [...new Set(o.read.filter((i) => N.byId[i]))];
    if (o.marks) o.marks = [...new Set(o.marks.filter((i) => N.byId[i]))];
    for (const f of ['hl', 'notes']) if (o[f]) for (const k of Object.keys(o[f])) if (!N.byId[k.split(':')[0]] || typeof o[f][k] !== 'string') delete o[f][k];
    if (o.last && !N.byId[o.last]) o.last = null;
    if (o.favx) o.favx = o.favx.filter((x) => x && typeof x.x === 'string' && x.src && typeof x.src.b === 'string');
    if (o.favp) o.favp = o.favp.filter((x) => Array.isArray(x) && typeof x[0] === 'string' && Number.isInteger(x[1]));
    const day = (d) => /^\d{4}-\d\d-\d\d$/.test(d);
    if (o.hifz) for (const k of Object.keys(o.hifz)) { const h = o.hifz[k]; if (!N.byId[k] || !h || !(h.l >= 0 && h.l <= 9) || !day(h.d)) delete o.hifz[k]; }
    if (o.plan) { const p = o.plan; const num = (n, a, b) => Number.isInteger(n) && n >= a && n <= b; o.plan = num(p.days, 1, 3650) && day(p.start) && num(p.done, 0, 5000) && num(p.from, 0, 5000) ? { days: p.days, start: p.start, from: p.from, done: p.done, log: Object.fromEntries(Object.entries(p.log && typeof p.log === 'object' ? p.log : {}).filter(([d, n]) => day(d) && num(n, 0, 5000))) } : null; }
    if (o.quiz && !(o.quiz.n >= 0 && o.quiz.right >= 0)) delete o.quiz;
    if (o.cmp && (o.cmp.length !== 2 || o.cmp.some((x) => typeof x !== 'string'))) delete o.cmp;
    return o;
  };
  N.save = () => {
    mem = JSON.stringify(N.state);
    try { localStorage.setItem(KEY, mem); } catch (e) { /* وضع خاص أو ملف محلي */ }
    if (N.onSave) N.onSave();
  };

  /* ---------- تحميل الملفات الكبيرة عند الحاجة ---------- */
  const wait = {};
  const script = (src, get) => {
    const v = get(); if (v) return Promise.resolve(v);
    if (wait[src]) return wait[src];
    wait[src] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src;
      s.onload = () => { s.remove(); delete wait[src]; get() ? ok(get()) : no(new Error('empty')); };
      s.onerror = () => { s.remove(); delete wait[src]; no(new Error('load')); };
      document.head.appendChild(s);
    });
    return wait[src];
  };
  /** جزء من شرح طويل: hadid أو dibaj */
  N.lazyFile = (dir, f) => script(`./data/${dir}/${f}.js`, () => (raw[dir] || {})[f]);
  /** ملف كامل عند أول استعمال: en أو names */
  N.need = (ch) => script(`./data/${ch}.js`, () => (raw[ch] || {}).all);

  /* ---------- الإضافات (IndexedDB) ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    let r; try { r = indexedDB.open('nahj', 2); } catch (e) { no(e); return; }
    r.onupgradeneeded = () => ['packs', 'desk', 'books', 'audio'].forEach((n) => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = (mode, fn) => db().then((d) => new Promise((ok, no) => {
    const t = d.transaction('packs', mode); const q = fn(t.objectStore('packs'));
    t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
  }));
  /** مخازن عامة: desk للملفات، books لكتب المستخدم، audio للتسجيلات. إذا منعها المتصفح نحفظ بالذاكرة */
  const memS = { desk: new Map(), books: new Map(), audio: new Map() };
  const sx = (st, mode, fn) => db().then((d) => new Promise((ok, no) => { const t = d.transaction(st, mode); const q = fn(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error); }));
  const slow = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
  N.dbMem = false;
  N.dbAll = async (st) => { try { const r = await slow(sx(st, 'readonly', (s) => s.getAll())); return r.concat([...memS[st].values()].filter((x) => !r.some((y) => y.id === x.id))); } catch (e) { N.dbMem = true; return [...memS[st].values()]; } };
  N.dbGet = async (st, id) => { try { return (await slow(sx(st, 'readonly', (s) => s.get(id)))) || memS[st].get(id); } catch (e) { N.dbMem = true; return memS[st].get(id); } };
  N.dbPut = async (st, o) => { try { await slow(sx(st, 'readwrite', (s) => s.put(o))); memS[st].delete(o.id); return true; } catch (e) { N.dbMem = true; memS[st].set(o.id, o); return false; } };
  N.dbDel = async (st, id) => { memS[st].delete(id); try { await slow(sx(st, 'readwrite', (s) => s.delete(id))); } catch (e) { N.dbMem = true; } };
  N.uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  /** جزء من كتاب في المكتبة */
  N.libChunk = (b, k) => script(`./data/lib/${b}/${k}.js`, () => (raw.lib || {})[`${b}.${k}`]);
  N.libDrop = (b, k) => { if (raw.lib) delete raw.lib[`${b}.${k}`]; };
  N.packs = [];
  N.memPacks = false;
  N.loadPacks = async () => {
    const built = ((raw.custom && raw.custom.all) || []).map((p, i) => ({ ...p, id: 'built-' + i, built: true }));
    let own = [];
    try { own = await Promise.race([tx('readonly', (s) => s.getAll()), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500))]); } catch (e) { N.memPacks = true; }
    N.packs = built.concat((own || []).sort((a, b) => a.date - b.date));
    N.applyPacks();
  };
  N.addPack = async (p) => {
    p.id = 'p' + Date.now() + Math.random().toString(36).slice(2, 6); p.date = Date.now();
    if (!N.memPacks) await tx('readwrite', (s) => s.put(p));
    N.packs.push(p); N.applyPacks();
  };
  N.delPack = async (id) => {
    if (!N.memPacks) await tx('readwrite', (s) => s.delete(id));
    N.packs = N.packs.filter((p) => p.id !== id); N.applyPacks();
  };
  const KNOWN = [['dibaj', /يحيي بن حمزه|ديباج/], ['maytham', /ميثم/], ['khui', /خوي/], ['abduh', /عبده/], ['hadid', /ابي الحديد/]];
  N.cmId = (name) => { const n = N.norm(name); const k = KNOWN.find((x) => x[1].test(n)); return k ? k[0] : 'x-' + n.replace(/\s+/g, '-'); };
  const orig = {};
  N.applyPacks = () => {
    for (const id of Object.keys(orig)) { Object.assign(N.byId[id], orig[id]); delete N.byId[id].edited; }
    N.custom = {}; // entryId -> [{cm,para,x,v,p,kind}]
    N.CMS = N.CMS.filter((c) => !c.dyn);
    for (const pk of N.packs) for (const r of pk.rows) {
      const e = N.byId[r.e]; if (!e) continue;
      if (r.type === 't') {
        if (!orig[r.e]) orig[r.e] = { title: e.title, p: e.p };
        if (r.title) e.title = r.title;
        if (r.x) e.p = r.x.split(/\n\s*\n|\n/).map((x) => x.trim()).filter(Boolean).map((x) => ({ k: 'v', x }));
        e.edited = true;
      } else {
        const id = N.cmId(r.cm);
        if (!N.CMS.some((c) => c.id === id)) N.CMS.push({ id, name: r.cm, book: r.book || '', note: 'مضاف من لوحة الإدخال.', color: 'var(--c4)', dyn: true });
        (N.custom[r.e] = N.custom[r.e] || []).push({ cm: id, para: r.para ? r.para - 1 : null, x: r.x, v: r.v, p: r.p, kind: r.kind });
      }
    }
    N.index = null; N.pages = null;
  };

  /* ---------- توفر الشروح ---------- */
  N.has = (id, cm) => {
    if ((N.custom[id] || []).some((c) => c.cm === cm)) return true;
    if (cm === 'abduh') return !!N.abduh[id];
    if (cm === 'hadid') return !!N.hadid.idx[id];
    if (N.LONG.includes(cm)) return !!N[cm].idx[id];
    if (cm === 'irab') return (N.khui.irab || []).includes(id);
    if (cm === 'iraqi') return !!N.iraqi[id];
    if (cm === 'simple') return !!N.extra.simple[id];
    return false;
  };

  /* ---------- البحث ---------- */
  N.buildIndex = () => {
    if (N.index) return N.index;
    const ix = [];
    for (const e of N.entries) {
      if (e.t !== 'h' && e.t !== 'g') ix.push({ e, w: 3, src: 'العنوان', pi: 0, x: e.title + (e.head ? ' · ' + e.head : '') });
      e.p.forEach((p, pi) => { if (p.k !== 's') ix.push({ e, w: p.k === 'v' ? 2 : 1.5, src: p.k === 'v' ? 'النص' : p.k === 'r' ? 'تعليق الرضي' : 'المناسبة', pi, x: p.x }); });
      (N.abduh[e.id] || []).forEach((n) => ix.push({ e, w: 1, src: 'محمد عبده', pi: Math.max(0, n[3]), x: n[5], ref: `ج${n[6]} ص${n[7]}`, cm: 1 }));
      if (N.iraqi[e.id]) ix.push({ e, w: 1, src: 'شرح بالعراقي', pi: 0, x: N.iraqi[e.id], cm: 1 });
      (N.extra.simple[e.id] || []).forEach((n) => ix.push({ e, w: 1, src: 'الشرح المبسّط', pi: n[0], x: n[2], cm: 1 }));
      if (raw.en && raw.en.all[e.id]) raw.en.all[e.id][1].forEach((n) => ix.push({ e, w: 1, src: 'الترجمة', pi: n[0], x: n[1], cm: 1 }));
      (N.custom[e.id] || []).forEach((n) => ix.push({ e, w: 1, src: (N.CMS.find((c) => c.id === n.cm) || {}).name, pi: n.para || 0, x: n.x, cm: 1 }));
    }
    ix.forEach((r) => { r.n = ' ' + N.norm(r.x) + ' '; });
    return (N.index = ix);
  };
  N.search = (q, scope) => {
    const nq = N.norm(q); if (nq.length < 2 && !/^\d+$/.test(nq)) return [];
    const res = [];
    const num = nq.match(/^(?:(?:ال)?(خطبه|كتاب|رساله|حكمه|غريب)\s*)?(?:رقم\s*)?(\d+)$/);
    if (num) {
      const t = { 'خطبه': 'k', 'كتاب': 'l', 'رساله': 'l', 'حكمه': 'h', 'غريب': 'g' }[num[1]];
      ['k', 'l', 'h', 'g'].filter((x) => !t || x === t).forEach((x) => { const e = N.byId[x + num[2]]; if (e) res.push({ e, src: 'الرقم', pi: 0, x: (e.p.find((p) => p.k === 'v') || e.p[0]).x, s: 99 }); });
      return res;
    }
    const words = nq.split(' ').filter((w) => w.length > 1);
    for (const r of N.buildIndex()) {
      if (scope === 'matn' && r.cm) continue;
      if (scope === 'sharh' && !r.cm) continue;
      let s = 0;
      if (r.n.includes(' ' + nq + ' ')) s = 4; else if (r.n.includes(nq)) s = 3;
      else if (words.length > 1 && words.every((w) => r.n.includes(w))) s = 1;
      if (s) res.push({ ...r, s: s * r.w - r.n.length / 4000 });
    }
    return res.sort((a, b) => b.s - a.s);
  };
  /** مقطع قصير حول الكلمة مع تظليلها */
  N.snippet = (x, q, len = 150) => {
    const m = N.normMap(x); const nq = N.norm(q); let at = m.n.indexOf(nq); let L = nq.length;
    if (at < 0) { const w = nq.split(' ').filter((z) => z.length > 1).find((z) => m.n.includes(z)); if (w) { at = m.n.indexOf(w); L = w.length; } }
    if (at < 0) return N.esc(x.slice(0, len)) + (x.length > len ? '…' : '');
    const a = m.map[at]; const b = (m.map[at + L] === undefined ? x.length : m.map[at + L]);
    let s = Math.max(0, a - 60); let e = Math.min(x.length, b + len);
    if (s) s = x.indexOf(' ', s) + 1; if (s > a) s = a;
    if (e < x.length) e = x.lastIndexOf(' ', e); if (e < b) e = b;
    return (s ? '…' : '') + N.esc(x.slice(s, a)) + '<mark>' + N.esc(x.slice(a, b)) + '</mark>' + N.esc(x.slice(b, e)) + (e < x.length ? '…' : '');
  };

  /* ---------- صفحات الكتاب ---------- */
  N.buildPages = () => {
    if (N.pages) return N.pages;
    const CAP = 880; const pages = []; let cur = null; let chap = null; let w = 0;
    const open = (c) => { cur = { chapter: c, items: [] }; pages.push(cur); w = 0; };
    for (const e of N.entries) {
      const c = e.t === 'g' ? 'h' : e.t; const big = c === 'k' || c === 'l' || c === 'm';
      if (c !== chap) { chap = c; open(c); cur.start = true; w = 200; }
      e.p.forEach((p, pi) => {
        const len = N.bare(p.x).length * (p.k === 'v' ? 1 : 0.8) + 30; const head = pi === 0 ? (big ? 130 : 20) : 0;
        if (cur.items.length && (w + len + head > CAP || (pi === 0 && big && w > CAP - 260) || (p.k === 's' && w > CAP - 160))) open(c);
        cur.items.push({ e, pi, first: pi === 0 }); w += len + head;
      });
    }
    pages.forEach((p, i) => { p.n = i; });
    N.pageOf = {}; pages.forEach((p, i) => p.items.forEach((t) => { if (!(t.e.id in N.pageOf)) N.pageOf[t.e.id] = i; }));
    return (N.pages = pages);
  };
  N.custom = {};

  /** حكم يحتاج فهمها إلى سياق أو شرح: تبقى في الكتاب كما هي ولا تُختار عشوائيا للبطاقات والاختبار */
  N.CONTEXT = new Set(['h61', 'h102', 'h120', 'h124', 'h200', 'h234', 'h238', 'h259', 'h400', 'h420']);
  N.today = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  N.addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  N.diffDays = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  /** عدد مع معدوده: 1 صفحة واحدة، 2 صفحتان، 3-10 صفحات، 11+ صفحة */
  N.cnt = (n, w) => { const r = n % 100; return n === 1 ? w[1] : n === 2 ? w[2] : r >= 3 && r <= 10 ? `${n} ${w[3]}` : `${n} ${w[0]}`; };
  /** بعد حرف الجر: كتابين بدل كتابان */
  N.cntg = (n, w) => (n === 2 ? w[2].replace(/ان( |$)/g, 'ين$1') : N.cnt(n, w));
  N.W = { page: ['صفحة', 'صفحة واحدة', 'صفحتان', 'صفحات'], day: ['يوما', 'يوم واحد', 'يومان', 'أيام'], q: ['سؤالا', 'سؤال واحد', 'سؤالان', 'أسئلة'], hk: ['حكمة', 'حكمة واحدة', 'حكمتان', 'حكم'], min: ['دقيقة', 'دقيقة واحدة', 'دقيقتان', 'دقائق'], res: ['نتيجة', 'نتيجة واحدة', 'نتيجتان', 'نتائج'], time: ['مرة', 'مرة واحدة', 'مرتان', 'مرات'], bk: ['كتابا', 'كتاب واحد', 'كتابان', 'كتب'], plc: ['موضعا', 'موضع واحد', 'موضعان', 'مواضع'], it: ['مقطعا', 'مقطع واحد', 'مقطعان', 'مقاطع'], txt: ['نصا', 'نص واحد', 'نصان', 'نصوص'], ex: ['عبارة مشروحة', 'عبارة مشروحة واحدة', 'عبارتان مشروحتان', 'عبارات مشروحة'] };
})();
