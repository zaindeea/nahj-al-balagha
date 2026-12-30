/* نهج البلاغة التفاعلي — الأدوات: الاستماع، الختمة، الحفظ والاختبار، الفهارس، البحث داخل الشروح */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic, cnt, W } = N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = () => N.state; const A = {}; const V = {};
  N.acts = A; N.views = V;
  const pt = (t, p) => `<div class="pt"><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const arDate = (d) => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString('ar-IQ-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); };

  /* ================= الاستماع ================= */
  const synth = window.speechSynthesis; const hasTTS = !!synth && 'SpeechSynthesisUtterance' in window;
  const T = { e: null, q: [], i: 0, tok: 0, on: false, u: null };
  const voices = () => (hasTTS ? synth.getVoices() : []);
  const isIQ = (v) => /^ar[-_]IQ/i.test(v.lang);
  const arVoices = () => voices().filter((v) => /^ar\b|^ar[-_]/i.test(v.lang)).sort((a, b) => isIQ(b) - isIQ(a));
  const pick = () => { const vs = arVoices(); const s = S(); return vs.find((v) => v.voiceURI === s.voice) || (s.dial === 'iq' && vs.find(isIQ)) || vs.find((v) => /SA/i.test(v.lang)) || vs[0]; };
  const NOIQ = 'ما كو صوت عراقي على هذا الجهاز، فالقراءة بالصوت العربي الموجود. الصوتان العراقيان «رنا» و«باسل» يتوفران بمتصفح Edge.';
  const cutSay = (raw, extra) => { const out = []; const x = raw.replace(/⟨\d+⟩|⟦\d+:\d+⟧/g, '').replace(/\s*\[[^\]]*\]/g, '').replace(/["«»“”﴿﴾*]/g, '').replace(/\(ع\)/g, 'عليه السلام').replace(/\(ص\)/g, 'صلى الله عليه وآله').replace(/\s+/g, ' ').trim(); let b = ''; const push = () => { if (b.trim()) out.push({ ...extra, x: b.trim() }); b = ''; }; (x.match(/[^.؟!؛،:]+[.؟!؛،:]*/g) || [x]).forEach((s) => { if (b && (b + s).length > 170) push(); if (s.length > 200) { let l = ''; s.split(' ').forEach((w) => { if ((l + ' ' + w).length > 170) { b = l; push(); l = w; } else l = l ? l + ' ' + w : w; }); b = l; } else b += s; }); push(); return out; };
  const pieces = (e) => {
    const out = [];
    e.p.forEach((p, pi) => {
      if (p.k === 's' || (p.k === 'r' && e.t !== 'm')) return;
      const x = p.x.replace(/\s*\[[^\]]*\]/g, '').replace(/["«»“”﴿﴾]/g, '').replace(/\s+/g, ' ').trim();
      let b = ''; const push = () => { if (b.trim()) out.push({ pi, x: b.trim() }); b = ''; };
      // مقاطع قصيرة: بعض المتصفحات تقطع الجملة الطويلة
      (x.match(/[^.؟!؛،:]+[.؟!؛،:]*/g) || [x]).forEach((s) => {
        if (b && (b + s).length > 170) push();
        if (s.length > 200) { let l = ''; s.split(' ').forEach((w) => { if ((l + ' ' + w).length > 170) { b = l; push(); l = w; } else l = l ? l + ' ' + w : w; }); b = l; } else b += s;
      });
      push();
    });
    return out;
  };
  const bar = () => {
    let b = $('#tts');
    if (!T.e) { if (b) b.remove(); document.body.classList.remove('has-tts'); return; }
    if (!b) { b = document.createElement('div'); b.id = 'tts'; b.className = 'tts noprint'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'مشغّل القراءة الصوتية'); document.body.appendChild(b); document.body.classList.add('has-tts'); }
    const vs = arVoices(); const s = S();
    b.innerHTML = `<div class="tts-r"><b>${esc(T.lab || N.label(T.e))}</b><span class="tag">المقطع ${T.i + 1} من ${T.q.length}</span><button class="ib" data-act="tts-x" aria-label="إيقاف وإغلاق">${ic('x')}</button></div>
      <div class="tts-r"><button class="ib" data-act="tts-p" data-v="-1" aria-label="الفقرة السابقة">${ic('bwd')}</button><button class="ib go" data-act="tts-go" aria-label="${T.on ? 'إيقاف مؤقت' : 'تشغيل'}">${ic(T.on ? 'pause' : 'play')}</button><button class="ib" data-act="tts-p" data-v="1" aria-label="الفقرة التالية">${ic('fwd')}</button>
      <select id="tts-r" aria-label="السرعة">${[0.6, 0.75, 0.9, 1, 1.15, 1.3].map((r) => `<option value="${r}" ${s.rate === r ? 'selected' : ''}>السرعة ${r}</option>`).join('')}</select>
      <select id="tts-d" aria-label="اللهجة"><option value="fus" ${s.dial !== 'iq' ? 'selected' : ''}>فصحى</option><option value="iq" ${s.dial === 'iq' ? 'selected' : ''}>عراقي</option></select>
      ${vs.length > 1 ? `<select id="tts-v" aria-label="الصوت">${vs.map((v) => `<option value="${esc(v.voiceURI)}" ${pick() === v ? 'selected' : ''}>${esc(v.name)}${isIQ(v) ? ' (عراقي)' : ''}</option>`).join('')}</select>` : ''}
      <label><input type="checkbox" id="tts-c" ${s.cont ? 'checked' : ''}> تابع للنص التالي</label></div>${T.msg ? `<p class="tts-m">${T.msg}</p>` : ''}`;
    $('#tts-r').onchange = (ev) => { s.rate = +ev.target.value; N.save(); if (T.on) speak(); };
    $('#tts-d').onchange = (ev) => { s.dial = ev.target.value; s.voice = ''; N.save(); const no = s.dial === 'iq' && !arVoices().some(isIQ); if (T.on) speak(); if (no) { T.msg = NOIQ; } bar(); };
    const v = $('#tts-v'); if (v) v.onchange = () => { s.voice = v.value; N.save(); if (T.on) speak(); };
    $('#tts-c').onchange = (ev) => { s.cont = ev.target.checked; N.save(); };
  };
  const light = () => {
    $$('.pa.say').forEach((x) => x.classList.remove('say'));
    $$('.saying').forEach((x) => x.classList.remove('saying')); const c = T.q[T.i]; if (c && c.el) { if (c.el.isConnected) { c.el.classList.add('saying'); const z = c.el.getBoundingClientRect(); if (z.top < 70 || z.bottom > innerHeight - 170) c.el.scrollIntoView({ block: 'center' }); } return; } const el = c && N.cur() === T.e && $('#p' + c.pi); if (!el) return;
    el.classList.add('say'); const r = el.getBoundingClientRect();
    if (T.lp !== c.pi && (r.top < 70 || r.top > innerHeight * 0.55)) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    T.lp = c.pi;
  };
  const NOVOICE = 'ما وجدت صوتا عربيا على هذا الجهاز. أضف صوتا عربيا من إعدادات الجهاز (تسهيلات الاستخدام، ثم الأصوات)، وبعدها أعد فتح البرنامج.';
  const speak = () => {
    const tok = ++T.tok; T.on = true; T.msg = ''; synth.cancel(); const c = T.q[T.i]; if (!c) { stop(); return; }
    const vo = pick();
    if (!vo && voices().length) { T.on = false; T.msg = NOVOICE; bar(); return; }
    const u = (T.u = new SpeechSynthesisUtterance(c.x)); u.lang = vo ? vo.lang : 'ar-SA'; if (vo) u.voice = vo; u.rate = S().rate;
    let began = false; u.onstart = () => { began = true; };
    u.onend = () => { if (tok === T.tok && T.on) next(); };
    u.onerror = (ev) => { if (tok !== T.tok || /interrupted|canceled/.test(ev.error || '')) return; T.on = false; T.msg = ev.error === 'not-allowed' ? 'المتصفح ينتظر ضغطتك. اضغط زر التشغيل.' : 'توقف الصوت على هذا الجهاز. اضغط زر التشغيل للمحاولة من جديد.'; bar(); };
    setTimeout(() => { if (tok === T.tok) synth.speak(u); }, 60); // سفاري يحتاج مهلة بعد cancel
    setTimeout(() => { if (tok === T.tok && T.on && !began && !synth.speaking) { T.on = false; T.msg = voices().length ? 'الصوت ما اشتغل على هذا الجهاز. تأكد من مستوى الصوت ووضع الصامت، ثم اضغط زر التشغيل.' : NOVOICE; bar(); } }, 5000);
    bar(); light();
  };
  const next = () => {
    if (T.i + 1 < T.q.length) { T.i++; speak(); return; }
    if (T.lab) { if (T.nx && S().cont) { const f = T.nx; T.nx = null; f(); return; } T.on = false; T.i = 0; T.msg = 'انتهى النص.'; bar(); return; }
    const nx = N.entries[T.e.order + 1];
    if (S().cont && nx && N.cur() === T.e) { T.jump = nx.id; load(nx, 0); N.go(N.link(nx)); setTimeout(speak, 350); } else { T.on = false; T.i = 0; T.lp = null; T.msg = 'انتهى النص.'; bar(); $$('.pa.say').forEach((x) => x.classList.remove('say')); }
  };
  const load = (e, pi) => { T.lab = ''; T.nx = null; T.e = e; T.q = pieces(e); T.i = Math.max(0, T.q.findIndex((c) => c.pi >= (pi || 0))); T.lp = null; T.msg = ''; };
  const stop = () => { T.tok++; T.on = false; if (hasTTS) synth.cancel(); T.e = null; T.lab = ''; T.nx = null; $$('.saying').forEach((x) => x.classList.remove('saying')); bar(); $$('.pa.say').forEach((x) => x.classList.remove('say')); };
  N.tts = T;
  A.say = (b) => {
    if (!hasTTS) { N.toast('هذا المتصفح لا يدعم القراءة الصوتية. جرّب Safari أو Chrome.'); return; }
    const e = N.cur(); const pi = b.dataset.pi == null ? null : +b.dataset.pi;
    if (pi == null && T.e === e) { stop(); return; }
    load(e, pi || 0); if (!T.q.length) { T.e = null; return; } speak();
  };
  const NOTTS = () => { if (hasTTS) return false; N.toast('هذا المتصفح لا يدعم القراءة الصوتية. جرّب Safari أو Chrome.'); return true; };
  /** قراءة أي نص خارج المتن: شرح، صفحة كتاب، مقطع محدد */
  N.sayText = (x, lab) => { if (NOTTS()) return; T.e = { id: '-' }; T.lab = lab || 'النص المحدد'; T.nx = null; T.q = cutSay(x, {}); T.i = 0; T.msg = ''; if (T.q.length) speak(); };
  const sayEls = (els, lab, nx) => { if (NOTTS()) return; const q = els.flatMap((el) => { const c = el.cloneNode(true); $$('sup,.pg,button,.src,summary .tag', c).forEach((z) => z.remove()); return cutSay(c.textContent, { el }); }); if (!q.length) return; T.e = { id: '-' }; T.lab = lab; T.nx = nx || null; T.q = q; T.i = 0; T.msg = ''; speak(); };
  A['say-sh'] = async (b) => { const sh = b.closest('.sh'); if (T.e && T.shEl === sh && T.on) { stop(); return; } if (sh.tagName === 'DETAILS' && !sh.dataset.part) { sh.dataset.auto = 1; sh.open = true; await N.fillLong(sh); } T.shEl = sh; sayEls($$('.hb p, .hb b, .hb h5, li, :scope > p', sh).filter((e) => !e.closest('.tag')), `${/شرح|الإعراب/.test($('h4', sh).textContent) ? '' : 'شرح '}${$('h4', sh).textContent}، ${N.label(N.cur())}`); };
  A['say-page'] = () => { const c = N.curPage(); if (T.e && T.pk === location.hash && T.on) { stop(); return; } T.pk = location.hash; const b = N.lib.b[c.id]; sayEls($$('.lb .lp, .lb .lh'), `${b.t}، ${N.pl(c.id, c.k)}`, c.k < b.n - 1 ? () => { N.sayNext = true; N.go(N.bookUrl(c.id, c.k + 1)); } : null); };
  N.afterPage = () => { if (N.sayNext) { N.sayNext = false; setTimeout(() => A['say-page'](), 200); } };
  N.voiceInfo = () => { const v = arVoices(); return { n: v.length, iq: v.some(isIQ), cur: pick() }; };
  A['tts-x'] = stop;
  A['tts-go'] = () => { if (T.on) { T.tok++; T.on = false; synth.cancel(); bar(); } else speak(); };
  A['tts-p'] = (b) => { const d = +b.dataset.v; const g = (x) => x.el || x.pi; const c = g(T.q[T.i]); let k; if (T.lab && !T.q[T.i].el) k = Math.max(0, Math.min(T.q.length - 1, T.i + d)); else if (d > 0) k = T.q.findIndex((x, i) => i > T.i && g(x) !== c); else { const pv = T.q.slice(0, T.i).map(g).filter((p) => p !== c).pop(); k = T.q.findIndex((x) => g(x) === (pv == null ? c : pv)); } if (k >= 0) { T.i = k; T.on ? speak() : (bar(), light()); } };
  if (hasTTS) { voices(); try { synth.addEventListener('voiceschanged', () => { if (T.e) bar(); }); } catch (e) { synth.onvoiceschanged = () => { if (T.e) bar(); }; } addEventListener('pagehide', () => synth.cancel()); }
  N.onRoute = (v, a) => { if (T.e && !N.sayNext && !(v === 'r' && a === T.e.id)) stop(); T.jump = null; };

  /* ================= خطة الختمة ================= */
  const total = () => N.buildPages().length;
  const info = () => {
    const p = S().plan; if (!p) return null; const t = N.today(); const end = total(); const tod = p.log[t] || 0; const before = p.done - tod;
    const passed = Math.max(0, N.diffDays(p.start, t)); const left = Math.max(1, p.days - passed); const portion = Math.ceil((end - before) / left);
    const from = before + 1; const to = Math.min(end, before + portion);
    return { p, t, end, tod, before, passed, left, portion, from, to, rest: Math.max(0, to - p.done), fin: p.done >= end, late: passed >= p.days && p.done < end, pct: Math.round((p.done - p.from) / Math.max(1, end - p.from) * 100) };
  };
  const setDone = (n) => { const p = S().plan; const t = N.today(); n = Math.max(p.from, Math.min(total(), n)); const before = p.done - (p.log[t] || 0); p.done = n; const d = n - before; if (d > 0) p.log[t] = d; else delete p.log[t]; if (n < before) p.done = n; N.save(); };
  const mins = (n) => `نحو ${cnt(Math.max(1, Math.round(n * 1.15)), W.min)}`;
  const range = (a, b) => (a >= b ? `الصفحة ${b}` : `الصفحات ${a} إلى ${b}`);
  V.plan = () => {
    const i = info(); const end = total();
    if (!i) {
      const pg = S().page + 1;
      N.view.innerHTML = `${pt('خطة الختمة', `الكتاب ${cnt(end, W.page)} في هذا البرنامج. اختر المدة، ويحسب لك وردا يوميا. إذا فاتك يوم يتوزع الباقي على الأيام المتبقية.`)}
        <div class="tg pl">${[30, 60, 90].map((d) => `<button class="it" data-act="plan-new" data-v="${d}"><b>${cnt(d, W.day)}</b><small>${cnt(Math.ceil(end / d), W.page)} باليوم، ${mins(Math.ceil(end / d))}</small></button>`).join('')}</div>
        <section class="card form" style="margin-top:1rem"><b>مدة أخرى</b><div class="two"><label class="f">عدد الأيام<input type="number" id="pl-d" min="1" max="730" inputmode="numeric" value="120"></label><label class="f">أبدأ من الصفحة<input type="number" id="pl-p" min="1" max="${end}" inputmode="numeric" value="1"></label></div>${pg > 1 ? `<p class="tag">أنت الآن في الصفحة ${pg} من الكتاب.</p>` : ''}<button class="btn pri" data-act="plan-new">ابدأ الخطة</button></section>`;
      return;
    }
    const n = Math.min(i.p.days, 366); const cells = Array.from({ length: n }, (_, k) => { const d = N.addDays(i.p.start, k); const r = i.p.log[d] || 0; const c = r ? 'ok' : d < i.t ? 'miss' : d === i.t ? '' : 'next'; return `<i class="${c} ${d === i.t ? 'now' : ''}" title="${arDate(d)}${r ? `: ${cnt(r, W.page)}` : ''}">${k + 1}</i>`; }).join('');
    N.view.innerHTML = `${pt('خطة الختمة', `${cnt(i.p.days, W.day)}، بدأت ${arDate(i.p.start)}.`)}
      <section class="hero"><span class="tag"><span>${i.fin ? 'الختمة' : i.late ? 'انتهت المدة وبقي من الكتاب' : `اليوم ${Math.min(i.passed + 1, i.p.days)} من ${i.p.days}`}</span><span>${i.pct}%</span></span>
        ${i.fin ? '<blockquote>أتممت الكتاب كله.</blockquote><p>تقبّل الله منك.</p><div class="row"><button class="btn" data-act="plan-del">ابدأ خطة جديدة</button></div>'
      : i.rest ? `<blockquote>${range(i.p.done + 1, i.to)}</blockquote><p>${i.tod ? `قرأت اليوم ${cnt(i.tod, W.page)}، وبقي ` : 'ورد اليوم '}${cnt(i.rest, W.page)}، ${mins(i.rest)}.</p><div class="row"><a class="btn" href="#/book/${i.p.done + 1}">${ic('book')}افتح الورد</a><button class="btn" data-act="plan-done">${ic('check')}أتممته</button></div>`
        : `<blockquote>أتممت ورد اليوم.</blockquote><p>ورد الغد يبدأ من الصفحة ${i.p.done + 1}. تقدر تكمل القراءة، ويُحسب لك.</p><div class="row"><a class="btn" href="#/book/${i.p.done + 1}">${ic('book')}أكمل القراءة</a></div>`}</section>
      <section class="card" style="margin-top:1rem"><div class="row" style="justify-content:space-between"><b>التقدم</b><span class="tag">${i.p.done} من ${cnt(end, W.page)}</span></div><div class="bar" role="progressbar" aria-valuenow="${i.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="تقدم الختمة"><i style="width:${i.pct}%"></i></div>
        <div class="days">${cells}</div><p class="tag lg"><span><i class="ok"></i>يوم قرأت فيه</span><span><i class="miss"></i>يوم فات</span><span><i class="now"></i>اليوم</span></p></section>
      <section class="card form" style="margin-top:1rem"><label class="f">وصلت إلى الصفحة<input type="number" id="pl-at" min="${i.p.from}" max="${end}" inputmode="numeric" value="${i.p.done}"></label><div class="row"><button class="btn" data-act="plan-set">${ic('save')}احفظ موضعي</button><button class="btn" data-act="plan-del" id="pl-x">${ic('trash')}إلغاء الخطة</button></div></section>`;
  };
  A['plan-new'] = (b) => {
    const d = Math.round(+(b.dataset.v || $('#pl-d').value)); const p = b.dataset.v ? 1 : Math.round(+$('#pl-p').value); const end = total();
    if (!(d >= 1 && d <= 730)) { N.toast('اكتب عدد أيام بين 1 و730'); return; } if (!(p >= 1 && p <= end)) { N.toast(`رقم الصفحة بين 1 و${end}`); return; }
    S().plan = { days: d, start: N.today(), from: p - 1, done: p - 1, log: {} }; N.save(); V.plan(); scrollTo(0, 0);
  };
  A['plan-done'] = () => { setDone(info().to); const i = info(); N.toast(i.fin ? 'أتممت الكتاب كله' : 'سُجّل ورد اليوم'); N.route(); };
  A['plan-set'] = () => { const n = Math.round(+$('#pl-at').value); const i = info(); if (!(n >= i.p.from && n <= i.end)) { N.toast(`رقم الصفحة بين ${i.p.from} و${i.end}`); return; } setDone(n); V.plan(); N.toast('حُفظ موضعك'); };
  A['plan-del'] = (b) => { if (!info().fin && !b.dataset.sure) { b.dataset.sure = 1; b.lastChild.textContent = 'اضغط مرة ثانية للتأكيد'; return; } S().plan = null; N.save(); V.plan(); scrollTo(0, 0); };
  A['plan-here'] = () => { setDone(S().page + 1); const i = info(); N.toast(i.fin ? 'أتممت الكتاب كله' : i.rest ? `بقي من ورد اليوم ${cnt(i.rest, W.page)}` : 'أتممت ورد اليوم'); N.redraw(); };
  N.planBar = (page) => {
    const i = info(); if (!i || i.fin) return ''; const pg = page + 1;
    return `<div class="plbar noprint">${ic('plan')}<a href="#/plan">${i.rest ? `ورد اليوم: ${range(i.p.done + 1, i.to)}` : 'أتممت ورد اليوم'}</a>${S().flow ? '' : pg > i.p.done ? `<button class="btn" data-act="plan-here">${ic('check')}قرأت إلى هنا</button>` : '<span class="tag">مقروءة</span>'}</div>`;
  };

  /* ================= الحفظ والاختبار ================= */
  const INT = [1, 3, 7, 16, 30, 60]; let tab = 'hifz'; let ses = null; let qz = null;
  const due = () => Object.keys(S().hifz).filter((k) => S().hifz[k].d <= N.today()).sort((a, b) => (S().hifz[a].d < S().hifz[b].d ? -1 : 1));
  const words = (e) => N.quote(e).split(/\s+/).filter(Boolean);
  const mask = (e, l) => {
    const w = words(e); let h = 0;
    return w.map((x, i) => { const hide = i > 0 && (l >= 2 || (l === 1 ? i % 3 !== 0 : i % 3 === 2)); if (!hide) return esc(x); h++; return `<span class="bl" role="button" tabindex="0" data-act="unhide" aria-label="كلمة مخفية">${esc(x)}</span>`; }).join(' ') + (h ? '' : ' ');
  };
  A.memo = (b) => { const id = N.cur().id; const h = S().hifz; const on = !h[id]; if (on) h[id] = { l: 0, d: N.today() }; else delete h[id]; N.save(); b.setAttribute('aria-pressed', on); N.toast(on ? 'أُضيفت إلى قائمة الحفظ' : 'أُزيلت من قائمة الحفظ'); };
  A.unhide = (b) => { b.classList.add('sh1'); b.removeAttribute('role'); b.removeAttribute('tabindex'); b.removeAttribute('aria-label'); };
  A['hz-all'] = () => { $$('.bl').forEach(A.unhide); const g = $('#hz-g'); if (g) g.hidden = false; const s = $('#hz-s'); if (s) s.hidden = true; };
  A['hz-tab'] = (b) => { tab = b.dataset.v; ses = null; V.hifz(); };
  A['hz-start'] = () => { ses = { q: due(), i: 0, ok: 0, again: new Set() }; V.hifz(); scrollTo(0, 0); };
  A['hz-stop'] = () => { ses = null; V.hifz(); };
  A['hz-g'] = (b) => {
    const id = ses.q[ses.i]; const h = S().hifz[id]; const good = b.dataset.v === '1';
    if (good) { if (!ses.again.has(id)) { h.d = N.addDays(N.today(), INT[Math.min(h.l, INT.length - 1)]); h.l = Math.min(9, h.l + 1); ses.ok++; } else h.d = N.addDays(N.today(), 1); } else { h.l = Math.max(0, h.l - 1); h.d = N.today(); ses.again.add(id); ses.q.push(id); }
    N.save(); ses.i++; V.hifz(); scrollTo(0, 0);
  };
  A['hz-add'] = () => {
    const h = S().hifz; const p = shuffle(N.pool().filter((e) => !h[e.id] && words(e).length <= 14)).slice(0, 5); p.forEach((e) => { h[e.id] = { l: 0, d: N.today() }; }); N.save(); V.hifz(); N.toast(p.length ? `أُضيفت ${cnt(p.length, W.hk)}` : 'أضفت كل الحكم القصيرة');
  };
  A['hz-del'] = (b) => { delete S().hifz[b.dataset.id]; N.save(); const y = scrollY; V.hifz(); scrollTo(0, y); };
  const vMemo = () => {
    const h = S().hifz; const ids = Object.keys(h).sort((a, b) => (h[a].d < h[b].d ? -1 : 1)); const d = due();
    if (ses) {
      if (ses.i >= ses.q.length) { const n = ses.ok; ses = null; return `<section class="card" style="text-align:center"><h2 style="font:700 1.5rem 'Amiri',serif">انتهت مراجعة اليوم</h2><p>حفظت من أول مرة ${n ? cnt(n, W.hk) : 'صفرا، وكل تكرار يثبّتها أكثر'}.</p><div class="row" style="justify-content:center;margin-top:.8rem"><button class="btn pri" data-act="hz-tab" data-v="quiz">${ic('brain')}اختبر نفسك</button><button class="btn" data-act="hz-stop">قائمة الحفظ</button></div></section>`; }
      const e = N.byId[ses.q[ses.i]]; const l = h[e.id].l;
      return `<section class="card memo"><div class="row" style="justify-content:space-between"><span class="tag">${ses.i + 1} من ${ses.q.length} · ${N.label(e)}</span><button class="btn" data-act="hz-stop">إنهاء</button></div><p class="matn">${mask(e, l)}</p>
        <p class="tag">${l >= 2 ? 'اقرأها كاملة من حفظك، ثم أظهرها وتأكد.' : 'أكمل الكلمات المخفية من حفظك. اضغط أي فراغ لتظهر كلمته.'}</p>
        <button class="btn pri" id="hz-s" data-act="hz-all" style="width:100%">${ic('eye')}أظهر النص</button><div id="hz-g" hidden><div class="two2"><button class="btn pri" data-act="hz-g" data-v="1">${ic('check')}حفظتها</button><button class="btn" data-act="hz-g" data-v="0">${ic('again')}أعيدها بعد قليل</button></div></div></section>`;
    }
    return `${d.length ? `<section class="hero"><span class="tag"><span>مراجعة اليوم</span></span><blockquote>${cnt(d.length, W.hk)}</blockquote><div class="row"><button class="btn" data-act="hz-start">${ic('play')}ابدأ المراجعة</button></div></section>` : ids.length ? `<p class="card">ما عليك مراجعة اليوم. أقرب مراجعة ${arDate(h[ids[0]].d)}.</p>` : ''}
      <div class="row" style="margin:1rem 0"><button class="btn ${ids.length ? '' : 'pri'}" data-act="hz-add">${ic('plus')}أضف خمس حكم قصيرة</button><a class="btn" href="#/lib/h">${ic('list')}اختر من قصار الحكم</a></div>
      ${ids.length ? `<div class="list">${ids.map((i) => { const e = N.byId[i]; const x = h[i]; return `<div class="it hz"><div><span class="tag"><em>${N.label(e)}</em><span>${x.d <= N.today() ? 'للمراجعة اليوم' : `المراجعة ${arDate(x.d)}`}</span></span><a href="${N.link(e)}"><p>${esc(N.quote(e))}</p></a><span class="lv" role="img" aria-label="مستوى الحفظ ${Math.min(x.l, 6)} من 6">${[0, 1, 2, 3, 4, 5].map((k) => `<i class="${x.l > k ? 'on' : ''}"></i>`).join('')}</span></div><button class="ib" data-act="hz-del" data-id="${i}" aria-label="إزالة من الحفظ">${ic('trash')}</button></div>`; }).join('')}</div>` : '<p class="empty">قائمتك فارغة. أضف خمس حكم قصيرة، أو افتح أي حكمة واضغط علامة الحفظ فوقها.</p>'}
      <p class="tag" style="margin-top:.8rem">تعود الحكمة للمراجعة بعد يوم، ثم 3 أيام، ثم 7، ثم 16، ثم 30.</p>`;
  };
  /* ---------- الاختبار ---------- */
  const TWIN = new Set(['h341', 'h471', 'h389', 'h477', 'h444', 'h279', 'h41', 'h197', 'h80', 'h469', 'h423', 'h414', 'h462', 'h260', 'h412', 'h475', 'h340', 'h438']); // حكم مكررة المعنى
  const bank = () => {
    const seen = new Set(); return N.pool().filter((e) => { if (TWIN.has(e.id)) return false; const k = N.norm(N.quote(e)).slice(0, 26); if (seen.has(k)) return false; seen.add(k); const s = (N.extra.simple[e.id] || []).find((n) => !n[1]) || (N.extra.simple[e.id] || [])[0]; return !!s; });
  };
  const simp = (e) => { const L = N.extra.simple[e.id]; return (L.find((n) => !n[1]) || L[0])[2]; };
  const halves = (e) => { const q = N.quote(e).replace(/["«»]/g, ''); const cut = [...q.matchAll(/[،؛:]\s/g)].map((m) => m.index).filter((i) => i > 10 && q.length - i > 12); if (!cut.length) return null; const i = cut.reduce((a, b) => (Math.abs(b - q.length / 2) < Math.abs(a - q.length / 2) ? b : a)); return [q.slice(0, i + 1), q.slice(i + 1).trim().replace(/[.!،؛]+$/, '')]; };
  const makeQuiz = () => {
    const B = shuffle(bank()); const H = B.filter(halves); const out = []; const used = new Set();
    const near = (e, L, f) => { const n = f(e).length; const t = new Set([N.norm(f(e))]); return shuffle(L).filter((x) => { const k = N.norm(f(x)); if (x === e || t.has(k)) return false; t.add(k); return true; }).sort((a, b) => Math.abs(f(a).length - n) - Math.abs(f(b).length - n)).slice(0, 9); };
    const mk = (type) => {
      const L = type === 'end' ? H : B; const e = L.find((x) => !used.has(x.id)); if (!e) return; used.add(e.id);
      const f = type === 'end' ? (x) => halves(x)[1] : type === 'mean' ? simp : (x) => N.quote(x); const o = shuffle(near(e, L, f)).slice(0, 3);
      out.push({ e, type, q: type === 'end' ? halves(e)[0] : type === 'mean' ? N.quote(e) : simp(e), o: shuffle([[f(e), 1], ...o.map((x) => [f(x), 0])]) });
    };
    ['end', 'mean', 'end', 'say', 'end', 'mean', 'end', 'say', 'mean', 'end'].forEach(mk); return { L: out, i: 0, ok: 0, bad: [], pick: null };
  };
  const ASK = { end: 'أكمل الحكمة', mean: 'ما معنى هذه الحكمة؟', say: 'أي حكمة تحمل هذا المعنى؟' };
  A['qz-new'] = () => { qz = makeQuiz(); V.hifz(); scrollTo(0, 0); };
  A['qz-pick'] = (b) => {
    if (qz.pick != null) return; const x = qz.L[qz.i]; qz.pick = +b.dataset.v; const ok = !!x.o[qz.pick][1]; const s = S().quiz; s.n++; if (ok) { s.right++; qz.ok++; } else qz.bad.push(x.e.id); N.save(); V.hifz(); const f = $('#qz-n'); if (f) f.focus({ preventScroll: true });
  };
  A['qz-next'] = () => { qz.i++; qz.pick = null; V.hifz(); scrollTo(0, 0); };
  A['qz-add'] = (b) => { const h = S().hifz; qz.bad.forEach((i) => { if (!h[i]) h[i] = { l: 0, d: N.today() }; }); N.save(); b.disabled = true; N.toast('أُضيفت إلى قائمة الحفظ'); };
  const vQuiz = () => {
    const s = S().quiz;
    if (!qz) return `<section class="card" style="text-align:center;padding:1.6rem 1.2rem"><h2 style="font:700 1.5rem/1.6 'Amiri',serif">عشرة أسئلة من قصار الحكم</h2><p style="margin:.4rem 0 1rem">إكمال الحكمة، ومعناها، واختيار الحكمة من معناها. الأسئلة تتغير كل مرة.</p><button class="btn pri" data-act="qz-new">${ic('play')}ابدأ الاختبار</button>${s.n ? `<p class="tag" style="margin-top:1rem">أجبت حتى الآن عن ${cnt(s.n, W.q)}، والصحيح منها ${Math.round(s.right / s.n * 100)}%.</p>` : ''}</section>`;
    if (qz.i >= qz.L.length) return `<section class="hero"><span class="tag"><span>النتيجة</span></span><blockquote>${qz.ok} من ${qz.L.length}</blockquote><div class="row"><button class="btn" data-act="qz-new">${ic('again')}اختبار جديد</button>${qz.bad.length ? `<button class="btn" data-act="qz-add">${ic('plus')}أضف ما أخطأت فيه إلى الحفظ</button>` : ''}</div></section>${qz.bad.length ? `<h2 class="sec" style="margin-top:1.3rem">راجع هذه</h2><div class="list">${qz.bad.map((i) => N.card(N.byId[i], { html: esc(N.quote(N.byId[i])) })).join('')}</div>` : ''}`;
    const x = qz.L[qz.i]; const p = qz.pick; const am = (t) => `<span class="${t === 'mean' ? '' : 'am'}">`;
    return `<section class="card qz"><div class="row" style="justify-content:space-between"><b>${ASK[x.type]}</b><span class="tag">${qz.i + 1} من ${qz.L.length}</span></div><p class="${x.type === 'say' ? 'mean' : 'matn'}">${esc(x.q)}${x.type === 'end' ? ' …' : ''}</p>
      <div class="opts">${x.o.map((o, i) => `<button class="${p != null ? (o[1] ? 'yes' : p === i ? 'no' : 'off') : ''}" data-act="qz-pick" data-v="${i}" ${p != null ? 'disabled' : ''}>${am(x.type)}${esc(o[0])}</span>${p != null && (o[1] || p === i) ? ic(o[1] ? 'check' : 'x') : ''}</button>`).join('')}</div>
      ${p != null ? `<div class="row" role="status" style="justify-content:space-between;margin-top:.9rem"><span><b>${x.o[p][1] ? 'صحيح.' : 'ليست هذه.'}</b> <a href="${N.link(x.e)}">${N.label(x.e)}</a></span><button class="btn pri" id="qz-n" data-act="qz-next">${qz.i + 1 < qz.L.length ? 'السؤال التالي' : 'النتيجة'}${ic('left')}</button></div>` : ''}</section>`;
  };
  V.hifz = (t) => {
    if (t === 'quiz' || t === 'hifz') tab = t;
    N.view.innerHTML = `<div class="rd">${pt('الحفظ والاختبار')}<div class="chips"><button class="chip" data-act="hz-tab" data-v="hifz" aria-pressed="${tab === 'hifz'}">الحفظ</button><button class="chip" data-act="hz-tab" data-v="quiz" aria-pressed="${tab === 'quiz'}">الاختبار</button></div><div style="margin-top:.6rem">${tab === 'quiz' ? vQuiz() : vMemo()}</div></div>`;
  };

  /* ================= الفهارس ================= */
  const TABS = [['people', 'الأعلام', ['p', 's', 'o']], ['tribes', 'القبائل والأقوام', ['g']], ['places', 'الأماكن', ['l']], ['events', 'المعارك والوقائع', ['w']], ['ayat', 'الآيات القرآنية', null]];
  let iq = '';
  const span = (x, a, b, w = 90) => { let s = Math.max(0, a - w); let e = Math.min(x.length, b + w); if (s) s = x.indexOf(' ', s) + 1; if (s > a) s = a; if (e < x.length) e = x.lastIndexOf(' ', e); if (e < b) e = b; return (s ? '…' : '') + esc(x.slice(s, a)) + '<mark>' + esc(x.slice(a, b)) + '</mark>' + esc(x.slice(b, e)) + (e < x.length ? '…' : ''); };
  V.idx = async (t = 'people', g, k) => {
    if (!TABS.some((x) => x[0] === t)) t = 'people';
    if (!N.raw.names) { N.view.innerHTML = '<p class="empty">جاري التحميل…</p>'; try { await N.need('names'); } catch (e) { N.view.innerHTML = '<p class="empty">تعذّر تحميل الفهرس. تأكد من الاتصال ثم أعد فتح الصفحة.</p>'; return; } if (!location.hash.startsWith('#/idx')) return; }
    const D = N.raw.names.all; const top = `<div class="chips">${TABS.map((x) => `<a class="chip" href="#/idx/${x[0]}" aria-pressed="${x[0] === t}">${x[1]}</a>`).join('')}</div>`;
    if (g != null && k != null && t !== 'ayat') {
      const G = D.groups.find((x) => x.id === g); const it = G && G.items[+k]; if (!it) { N.go('#/idx/' + t); return; }
      N.view.innerHTML = `<div class="pt"><a class="btn" href="#/idx/${t}">${ic('right')}${TABS.find((x) => x[0] === t)[1]}</a><h1 style="margin-top:.6rem">${esc(it[0])}</h1><p>${esc(it[1])}. ورد في ${cnt(it[2].length, W.txt)}.</p></div><div class="list two" id="ll"></div>`;
      N.lazy(it[2], $('#ll'), ([i, pi, n, a, b]) => { const e = N.byId[i]; const x = e.p[pi].x; return N.card(e, { pi, src: n > 1 ? cnt(n, W.time) : a == null ? 'في العنوان' : '', html: a == null || e.edited ? esc((e.head || x).slice(0, 220)) : span(x, a, b) }); }, 24); return;
    }
    N.view.innerHTML = `${pt('الفهارس', t === 'ayat' ? 'الآيات التي استشهد بها النص أو اقتبس من لفظها، مرتبة بترتيب السور. اضغط الموضع لتفتحه.' : 'اضغط الاسم لترى مواضعه في الكتاب. التعريفات القصيرة من إعداد البرنامج.')}${top}<input type="search" id="iq" placeholder="${t === 'ayat' ? 'اسم السورة أو كلمة من الآية' : 'ابحث بالاسم'}" value="${esc(iq)}" aria-label="تصفية الفهرس" style="margin:.3rem 0 .9rem"><div id="il"></div>`;
    const draw = () => {
      const q = N.norm(iq); let h = '';
      if (t === 'ayat') {
        const by = {}; D.ayat.hits.forEach((x) => { (by[x[0]] = by[x[0]] || {})[x[1]] = (by[x[0]][x[1]] || []).concat([x]); });
        for (const s of Object.keys(by).map(Number).sort((a, b) => a - b)) {
          const nm = D.ayat.s[s]; const vs = Object.keys(by[s]).map(Number).sort((a, b) => a - b).filter((v) => !q || N.norm(nm).includes(q) || by[s][v].some((x) => N.norm(N.byId[x[2]].p[x[3]].x.slice(x[4], x[5])).includes(q))); if (!vs.length) continue;
          h += `<h2 class="sec" style="margin-top:1.2rem">سورة ${esc(nm)}</h2><div class="list">${vs.map((v) => { const L = by[s][v]; const ft = D.ayat.v[`${s}:${v}`]; const f = N.byId[L[0][2]]; const part = f.p[L[0][3]].x.slice(L[0][4], L[0][5]); return `<article class="it ay"><span class="tag"><em>الآية ${v}</em></span><p class="ayt">${esc(part)}</p><details><summary>الآية كاملة${ic('down')}</summary><p class="quran">﴿${esc(ft)}﴾</p></details><div class="row">${[...new Map(L.map((x) => [x[2], x])).values()].map((x) => `<a class="chip" href="#/r/${x[2]}/${x[3]}">${N.label(N.byId[x[2]])}</a>`).join('')}</div></article>`; }).join('')}</div>`;
        }
      } else {
        const gs = TABS.find((x) => x[0] === t)[2];
        for (const G of D.groups.filter((x) => gs.includes(x.id))) {
          const L = G.items.map((x, i) => [x, i]).filter(([x]) => !q || N.norm(x[0] + ' ' + x[1]).includes(q)); if (!L.length) continue;
          h += `${gs.length > 1 ? `<h2 class="sec" style="margin-top:1.2rem">${G.label}</h2>` : ''}<div class="tg nm">${L.map(([x, i]) => `<a class="it" href="#/idx/${t}/${G.id}/${i}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small><span class="tag">${cnt(x[2].length, W.txt)}</span></a>`).join('')}</div>`;
        }
      }
      $('#il').innerHTML = h || `<p class="empty">ما من نتيجة لـ «${esc(iq)}» في هذا الفهرس.</p>`;
    };
    draw(); $('#iq').oninput = (ev) => { iq = ev.target.value; draw(); };
  };

  /* ================= الأدوات ================= */
  V.tools = () => {
    N.view.innerHTML = `${pt('الأدوات')}<div class="tg tl">${[['plan', 'plan', 'خطة الختمة', 'ورد يومي خلال 30 أو 60 أو 90 يوما'], ['hifz', 'brain', 'الحفظ والاختبار', 'مراجعة متباعدة وأسئلة اختيار'], ['idx/people', 'people', 'الأعلام', 'من ذُكر في الكتاب وأين'], ['idx/places', 'compass', 'الأماكن', 'المدن والمواضع'], ['idx/events', 'clock', 'المعارك والوقائع', 'من بدر إلى النهروان'], ['idx/ayat', 'verse', 'الآيات القرآنية', 'مرتبة بترتيب السور'], ['topics', 'list', 'المواضيع', 'ماذا يقول نهج البلاغة عن…؟'], ['studio', 'image', 'استوديو البطاقات', 'صورة جاهزة للمشاركة'], ['manage', 'pen', 'لوحة الإضافة', 'إضافة شرح أو استيراد Excel'], ['about', 'info', 'حول البرنامج', 'المصادر والتنزيل بدون إنترنت']].map((d) => `<a class="it" href="#/${d[0]}">${ic(d[1])}<b>${d[2]}</b><small>${d[3]}</small></a>`).join('')}</div>`;
  };
  N.homeExtra = () => {
    const i = info(); const d = due().length; let h = '';
    if (i && !i.fin) h += `<a class="card cont" href="#/plan"><span><span class="tag">خطة الختمة${i.late ? '' : `، اليوم ${Math.min(i.passed + 1, i.p.days)} من ${i.p.days}`}</span><b>${i.rest ? `ورد اليوم: ${range(i.p.done + 1, i.to)}` : 'أتممت ورد اليوم'}</b></span>${ic('left')}</a>`;
    if (d) h += `<a class="card cont" href="#/hifz/hifz"><span><span class="tag">الحفظ</span><b>${cnt(d, W.hk)} للمراجعة اليوم</b></span>${ic('left')}</a>`;
    return h;
  };

  /* ================= البحث داخل الشروح الطويلة ================= */
  let run = 0; N.deepStop = () => { run++; };
  const MK = '[\\u064B-\\u065F\\u0670\\u0640\\u0621]*'; const CL = { 'ا': '[اأإآٱ]', 'ه': '[هة]', 'ي': '[يىئ]', 'و': '[وؤ]' };
  const wrx = (w) => [...w].map((c) => (CL[c] || c.replace(/[^\u0621-\u064A0-9a-z]/, '')) + MK).join('');
  const NL = '[^\\u0621-\\u064A]'; const PRE = `(^|[^\\u0621-\\u065F\\u0670])((?:[وف]${MK})?(?:[بلك]${MK})?(?:ا${MK}ل${MK}|ل${MK})?`;
  N.deepRx = (q) => { const w = N.norm(q).split(' ').filter(Boolean); return { one: new RegExp(`${PRE}${w.map(wrx).join(`${NL}+`)})`), all: w.length > 1 ? w.filter((x) => x.length > 2).map((x) => new RegExp(`${PRE}${wrx(x)})`)) : [] }; };
  const maps = {};
  const fileMap = (dir) => { if (maps[dir]) return maps[dir]; const m = {}; const X = N[dir].idx; for (const id of Object.keys(X)) if (Array.isArray(X[id])) X[id].forEach((s, i) => s[dir === 'dibaj' ? 5 : 4].forEach(([f, k], pt2) => { m[f + '|' + k] = [id, i, pt2, s]; })); return (maps[dir] = m); };
  N.deep = async (q, dir, box) => {
    const me = ++run; const nq = N.norm(q); const alive = () => me === run && box.isConnected;
    if (nq.length < 3) { box.innerHTML = '<p class="empty">اكتب ثلاثة أحرف على الأقل للبحث داخل الشرح.</p>'; return; }
    const F = N[dir].files; const M = fileMap(dir); const R = N.deepRx(q); const hits = []; const weak = []; let shown = 0; let bad = 0; const k0 = dir === 'dibaj' ? 'd' : 'h';
    box.innerHTML = '<div class="bar"><i id="dp" style="width:0"></i></div><p class="tag" id="dn" role="status">يبحث…</p><div class="list" id="dl"></div><div id="dm"></div>';
    const row = (h) => { let s = Math.max(0, h.a - 70); if (s) s = Math.min(h.a, h.x.indexOf(' ', s) + 1); let e = Math.min(h.x.length, h.b + 130); if (e < h.x.length) e = Math.max(h.b, h.x.lastIndexOf(' ', e)); return `<a class="it" href="#/r/${h.id}/${h.pi}/${k0}.${h.i}.${h.part}.${h.line}"><span class="tag"><em>${N.label(N.byId[h.id])}</em><span>ج${h.v} ص${h.p}</span></span><p class="dx">${(s ? '…' : '') + esc(h.x.slice(s, h.a))}<mark>${esc(h.x.slice(h.a, h.b))}</mark>${esc(h.x.slice(h.b, e))}${e < h.x.length ? '…' : ''}</p></a>`; };
    const more = (n) => { const L = hits; $('#dl', box).insertAdjacentHTML('beforeend', L.slice(shown, shown + n).map(row).join('')); shown = Math.min(L.length, shown + n); $('#dm', box).innerHTML = shown < L.length ? '<button class="btn" data-act="deep-more" style="width:100%;margin-top:.7rem">المزيد من النتائج</button>' : ''; };
    A['deep-more'] = () => more(40);
    const scan = (x, ctx, line) => {
      const clean = x; let m = R.one.exec(clean); let L = hits;
      if (!m) { if (!R.all.length || !R.all.every((r) => r.test(clean))) return; m = R.all[0].exec(clean); L = weak; }
      const a0 = m.index + m[1].length; const b0 = m.index + m[0].length; let [v, p] = ctx.pg; const mk = /⟦(\d+):(\d+)⟧/g; let z; while ((z = mk.exec(clean)) && z.index < a0) { v = z[1]; p = z[2]; }
      const cut = clean.replace(/⟦\d+:\d+⟧/g, (t) => ' '.repeat(t.length)); L.push({ id: ctx.id, pi: ctx.pi, i: ctx.i, part: ctx.part, line, x: cut, a: a0, b: b0, v, p });
    };
    const last = {};
    for (let n = 0; n < F.length; n++) {
      for (let j = n; j < Math.min(F.length, n + 8); j++) N.lazyFile(dir, F[j]).catch(() => {});
      let data; try { data = await N.lazyFile(dir, F[n]); } catch (e) { bad++; if (bad > 6 && n < 8) { bad = F.length; break; } continue; }
      if (!alive()) return;
      data.forEach((part, k) => {
        const t = M[F[n] + '|' + k]; if (!t) return; const [id, i, pn, s] = t; const key = id + '|' + i; const ctx = { id, pi: s[0], i, part: pn, pg: (pn && last[key]) || [s[1], s[2]] };
        part.forEach((l, ln) => { const x = dir === 'dibaj' ? (l[0] ? l[0] + ': ' : '') + l[1].join(' ') : l; scan(x, ctx, ln); const ms = x.match(/⟦\d+:\d+⟧/g); if (ms) ctx.pg = ms[ms.length - 1].slice(1, -1).split(':'); }); last[key] = ctx.pg;
      });
      if (n % 6 === 0 || n === F.length - 1) { $('#dp', box).style.width = `${Math.round((n + 1) / F.length * 100)}%`; $('#dn', box).textContent = `يبحث… ${cnt(hits.length, W.res)}`; if (shown < 20 && hits.length > shown) more(20 - shown); await new Promise((r) => setTimeout(r)); if (!alive()) return; }
    }
    if (!alive()) return;
    const exact = hits.length; if (!exact) hits.push(...weak);
    $('.bar', box).remove(); $('#dn', box).textContent = bad === F.length ? 'تعذّر تحميل الشرح. تأكد من الاتصال، أو نزّله كاملا من «حول البرنامج» للبحث بدون إنترنت.' : bad ? `${cnt(hits.length, W.res)}، وتعذّر تحميل ${bad} من ${F.length} ملفا. نزّل الشرح كاملا من «حول البرنامج» للبحث بدون إنترنت.` : hits.length ? (exact ? cnt(hits.length, W.res) : `العبارة نفسها غير موجودة. هذه ${cnt(hits.length, W.res)} تجمع كلماتها.`) : '';
    if (!hits.length && !bad) $('#dl', box).innerHTML = `<p class="empty">ما من نتيجة لـ «${esc(q)}» في هذا الشرح. جرّب كلمة أقصر.</p>`; else more(Math.max(0, 40 - shown));
  };
})();
