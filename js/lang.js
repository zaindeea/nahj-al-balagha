/* نهج البلاغة التفاعلي — الترجمة، ولغة الواجهة، والتسجيل بصوت المستخدم */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic } = N; const A = N.acts; const S = () => N.state;
  const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- ترجمة أي نص ---------- */
  const TL = [['en', 'الإنكليزية'], ['fa', 'الفارسية'], ['ur', 'الأردية'], ['tr', 'التركية'], ['ckb', 'الكردية (سوراني)'], ['az', 'الأذربيجانية'], ['fr', 'الفرنسية'], ['de', 'الألمانية'], ['es', 'الإسبانية'], ['ru', 'الروسية'], ['hi', 'الهندية'], ['id', 'الإندونيسية'], ['zh-CN', 'الصينية']];
  let cur = '';
  const auto = async (x, tl) => { // مترجم المتصفح نفسه إذا كان موجودا، يعمل على الجهاز
    if (!('Translator' in window)) return null; const o = { sourceLanguage: 'ar', targetLanguage: tl.split('-')[0] };
    try { const a = await window.Translator.availability(o); if (a === 'unavailable') return null; const t = await window.Translator.create(o); const out = []; for (const p of x.split('\n')) out.push(p.trim() ? await t.translate(p) : ''); return out.join('\n'); } catch (e) { return null; }
  };
  N.translate = (x) => {
    cur = N.bare(x).slice(0, 4500); const tl = S().tl;
    N.openSheet(`${N.sheetHead('ترجمة النص')}<p class="lp trs">${esc(x.length > 420 ? x.slice(0, 420) + '…' : x)}</p><label class="f">إلى<select id="trl">${TL.map((t) => `<option value="${t[0]}" ${t[0] === tl ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label><div id="tro" aria-live="polite" style="margin-top:.8rem"></div>`, 'ترجمة النص');
    $('#trl').onchange = (e) => { S().tl = e.target.value; N.save(); show(); }; show();
  };
  const show = async () => {
    const tl = S().tl; const box = $('#tro'); const u = `https://translate.google.com/?sl=ar&tl=${tl}&op=translate&text=${encodeURIComponent(cur.slice(0, 1800))}`;
    const btn = `<a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener" style="width:100%">${ic('globe')}افتح الترجمة في Google</a><p class="tag" style="margin-top:.5rem">يحتاج إنترنت، ويرسل هذا المقطع إلى خدمة الترجمة. الترجمة الآلية لا تغني عن مراجعة مختص.</p>`;
    box.innerHTML = btn; if (N.trUI) N.trUI(box); if (!('Translator' in window)) return;
    const r = await auto(cur, tl); if (!r || !$('#tro') || S().tl !== tl) return;
    box.innerHTML = r ? `<p class="en" dir="auto" lang="${tl}" style="white-space:pre-line">${esc(r)}</p><p class="tag">ترجمة آلية من المتصفح، لم تُراجع.</p>${btn}` : btn; if (N.trUI) N.trUI(box);
  };
  A['tr-pa'] = (b) => N.translate(N.cur().p[+b.dataset.pi].x);
  A['tr-page'] = () => N.translate($$('.lb .lp, .lb .lh').map((p) => p.textContent).join('\n'));
  N.dialNote = () => { const v = N.voiceInfo(); if (!v.n) return 'ما لقينا صوتا عربيا على هذا الجهاز. أضفه من إعدادات الجهاز.'; if (S().dial !== 'iq') return `الصوت الحالي: ${esc(v.cur ? v.cur.name : '')}`; return v.iq ? `صوت عراقي: ${esc(v.cur.name)}` : 'ما كو صوت عراقي على هذا الجهاز، فيقرأ بالصوت العربي الموجود. الصوتان العراقيان «رنا» و«باسل» يتوفران بمتصفح Edge. أو سجّل أي نص بصوتك من آخر صفحته.'; };

  /* ---------- التسجيل بصوت المستخدم ---------- */
  let mr = null; let t0 = 0; let iv = null;
  N.recUI = async (e) => {
    const box = $('#rec'); if (!box) return; const r = await N.dbGet('audio', e.id); if (N.cur() !== e || !box.isConnected) return;
    box.innerHTML = `<div class="row" style="justify-content:space-between"><b>النص بصوتك</b><span class="tag" id="rct"></span></div><p class="tag" style="margin:.2rem 0 .6rem">سجّل قراءتك أو شرحك بلهجتك، ويُحفظ مع هذا النص على جهازك.</p>${r ? '<audio controls id="rca" style="width:100%"></audio>' : ''}<div class="row" style="margin-top:.5rem"><button class="btn ${r ? '' : 'pri'}" data-act="rec-go">${ic('mic')}${r ? 'سجّل من جديد' : 'سجّل'}</button><label class="btn" tabindex="0">${ic('up')}من ملف صوتي<input type="file" id="rcf" accept="audio/*" hidden></label>${r ? `<button class="btn" data-act="rec-dl">${ic('save')}نزّله</button><button class="btn" data-act="rec-del">${ic('trash')}احذفه</button>` : ''}</div>`;
    if (r) $('#rca', box).src = URL.createObjectURL(r.blob);
    $('#rcf', box).onchange = async (ev) => { const f = ev.target.files[0]; if (f) { await N.dbPut('audio', { id: e.id, blob: f, d: Date.now() }); N.recUI(e); N.toast('حُفظ الصوت مع النص'); } };
    if (N.trUI) N.trUI(box);
  };
  A['rec-go'] = async (b) => {
    const e = N.cur(); if (mr) { mr.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { N.toast('التسجيل المباشر يحتاج فتح البرنامج من رابط https. استعمل «من ملف صوتي».'); return; }
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (x) { N.toast('المتصفح ما سمح بالمايكروفون. اسمح له من إعدادات الموقع.'); return; }
    const parts = []; mr = new MediaRecorder(s); mr.ondataavailable = (ev) => { if (ev.data.size) parts.push(ev.data); };
    mr.onstop = async () => { clearInterval(iv); s.getTracks().forEach((t) => t.stop()); const type = mr.mimeType || 'audio/mp4'; mr = null; await N.dbPut('audio', { id: e.id, blob: new Blob(parts, { type }), d: Date.now() }); N.recUI(e); N.toast('حُفظ تسجيلك مع النص'); };
    mr.start(); t0 = Date.now(); b.innerHTML = `${ic('stop')}أوقف واحفظ`; b.classList.add('on'); iv = setInterval(() => { const o = $('#rct'); if (o) { const z = Math.floor((Date.now() - t0) / 1000); o.textContent = `${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')}`; } else if (mr) mr.stop(); }, 500);
  };
  A['rec-del'] = async () => { const e = N.cur(); await N.dbDel('audio', e.id); N.recUI(e); };
  A['rec-dl'] = async () => { const e = N.cur(); const r = await N.dbGet('audio', e.id); if (r) N.download(`${N.fname(N.label(e))}.${/mp4|m4a|aac/.test(r.blob.type) ? 'm4a' : /mpeg|mp3/.test(r.blob.type) ? 'mp3' : /wav/.test(r.blob.type) ? 'wav' : 'webm'}`, r.blob); };

  /* ---------- الواجهة بالإنكليزية ---------- */
  const SKIP = '.matn,.hb,.lb,.sheet-pg,.dx,.ayt,.lp,.en,.blk [data-f],blockquote,.sh>p,.sh ul,.zain,audio,textarea,.cite,.fns,.rd-h h1,.hd,.crumb,.x-title,bdi';
  let D = null;
  /** يطابق النص بعد إبدال أرقامه بالرمز # ثم يعيد الأرقام مكانها */
  const tr = (s) => { const k = s.replace(/\s+/g, ' ').trim(); if (!k || !/[\u0621-\u064A]/.test(k)) return null; const nums = []; const t = k.replace(/\d[\d,.]*\d|\d/g, (n) => { nums.push(n); return '#'; }); const v = D[t]; if (v == null) return null; let i = 0; let o = v.replace(/#/g, () => nums[i++] || ''); if (/[A-Za-z]/.test(o)) o = `\u2066${o}\u2069`; return s.replace(/\S[\s\S]*\S|\S/, () => o); };
  N.trUI = (root) => {
    if (S().lang !== 'en') return; if (!D) { const E = N.raw.ui && N.raw.ui.all; if (!E) { N.need('ui').then(() => N.trUI(document.body), () => {}); return; } D = E.d; document.documentElement.dataset.ui = 'en'; new MutationObserver((m) => { const n = m.flatMap((x) => [...x.addedNodes]).filter((x) => x.nodeType === 1); n.forEach(walk); }).observe(document.body, { childList: true, subtree: true }); }
    walk(root);
  };
  const walk = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest(SKIP) || /SCRIPT|STYLE/.test(p.tagName)) continue; const t = tr(n.nodeValue); if (t != null) n.nodeValue = t; }
    const at = (el) => ['placeholder', 'aria-label', 'title'].forEach((a) => { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t != null) el.setAttribute(a, t); } }); if (root.getAttribute) at(root); $$('[placeholder],[aria-label],[title]', root).forEach(at);
  };
})();
