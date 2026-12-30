/* لوحة الإضافة والاستيراد */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc, ic, $, $$ } = N;
  let tab = 'add'; let pend = null; let keep = { cm: '', kind: 'full' };
  const SEC = [['k', 'خطبة'], ['l', 'كتاب'], ['h', 'حكمة'], ['g', 'غريب كلامه'], ['m', 'المقدمة']];
  const secOf = (v) => { const n = N.norm(v); if (/^[klhgm]$/.test(n)) return n; if (/خطب|كلام$|^كلام/.test(n) && !/غريب/.test(n)) return 'k'; if (/كتاب|كتب|رسال|وصي|عهد/.test(n)) return 'l'; if (/غريب/.test(n)) return 'g'; if (/حكم|قصار/.test(n)) return 'h'; if (/مقدم/.test(n)) return 'm'; return null; };
  const num = (v) => { const m = N.norm(v).match(/\d+/); return m ? +m[0] : null; };
  /** يفحص صفا واحدا ويرجع {ok,row} أو {err} */
  const check = (r) => {
    const s = secOf(r.section); if (!s) return { err: 'القسم غير معروف' };
    const n = s === 'm' ? 1 : num(r.number); const e = N.byId[s + n]; if (!e) return { err: `لا يوجد ${SEC.find((x) => x[0] === s)[1]} برقم ${r.number || 'فارغ'}` };
    const x = String(r.text || '').trim(); const title = String(r.title || '').trim();
    if (r.type === 't') return x || title ? { row: { type: 't', e: e.id, title, x } } : { err: 'النص فارغ' };
    if (!x) return { err: 'الشرح فارغ' }; const cm = String(r.commentator || '').trim(); if (!cm) return { err: 'اسم الشارح فارغ' };
    let para = null; if (String(r.para == null ? '' : r.para).trim()) { para = num(r.para); if (!para || para > e.p.length) return { err: `رقم الفقرة خارج النص (فيه ${e.p.length})` }; }
    return { row: { type: 'c', e: e.id, cm, book: String(r.book || '').trim(), para, x, v: String(r.vol || '').trim(), p: String(r.page || '').trim(), kind: /ملخص|sum/.test(N.norm(r.kind || '')) ? 'sum' : 'full' } };
  };
  const COLS = { 'القسم': 'section', 'الرقم': 'number', 'الفقره': 'para', 'الشارح': 'commentator', 'المفسر': 'commentator', 'اسم الكتاب': 'book', 'الشرح': 'text', 'النص': 'text', 'العنوان': 'title', 'الجزء': 'vol', 'الصفحه': 'page', 'النوع': 'kind' };
  const template = () => N.download('nahj-template.xlsx', N.xlsx.write([
    { name: 'الشروح', widths: [14, 9, 9, 26, 26, 80, 9, 10, 14], rows: [['القسم', 'الرقم', 'الفقرة', 'الشارح', 'اسم الكتاب', 'الشرح', 'الجزء', 'الصفحة', 'النوع']] },
    { name: 'النصوص', widths: [14, 9, 40, 90], rows: [['القسم', 'الرقم', 'العنوان', 'النص']] },
    { name: 'طريقة التعبئة', widths: [22, 90], rows: [['العمود', 'ماذا تكتب'], ['القسم', 'خطبة، أو كتاب، أو حكمة، أو غريب كلامه، أو المقدمة'], ['الرقم', 'رقم النص على ترقيم صبحي الصالح، كما يظهر في البرنامج'], ['الفقرة', 'اختياري. رقم الفقرة داخل النص حتى يظهر الشرح تحتها، واتركه فارغا ليظهر في آخر النص'], ['الشارح', 'مثل: ابن ميثم البحراني، أو الميرزا حبيب الله الخوئي'], ['الشرح', 'الصق النص كما هو في الكتاب'], ['الجزء والصفحة', 'اختياري، ويظهران بجانب اسم الشارح'], ['النوع', 'نقل، أو ملخص. الملخص تظهر عليه كلمة «ملخّص»'], ['ورقة النصوص', 'لتصحيح نص موجود: اكتب القسم والرقم والنص كاملا، وكل سطر يصير فقرة. حواشي الكلمات لا تظهر على النص المعدّل']] }
  ]));
  const parseFile = async (f) => {
    const rows = [];
    if (/\.json$/i.test(f.name)) {
      const j = JSON.parse(await f.text()); const packs = Array.isArray(j) ? [{ rows: j }] : j.packs || [j];
      for (const p of packs) for (const r of p.rows || []) rows.push(r.e ? { type: r.type, section: r.e[0], number: r.e.slice(1), para: r.para, commentator: r.cm, book: r.book, text: r.x, title: r.title, vol: r.v, page: r.p, kind: r.kind } : r);
    } else {
      for (const s of await N.xlsx.read(await f.arrayBuffer())) {
        const hi = s.rows.findIndex((r) => { const h = r.map((c) => N.norm(c)); return h.includes('القسم') && h.includes('الرقم'); }); if (hi < 0) continue;
        const map = s.rows[hi].map((c) => COLS[N.norm(c)]); const isT = !map.includes('commentator');
        s.rows.slice(hi + 1).forEach((r, i) => { if (!r.some((c) => String(c).trim())) return; const o = { type: isT ? 't' : 'c', _at: `${s.name}، صف ${hi + i + 2}` }; map.forEach((k, c) => { if (k) o[k] = r[c]; }); rows.push(o); });
      }
    }
    if (!rows.length) throw new Error('empty');
    return rows;
  };
  const cmList = () => N.CMS.filter((c) => !['simple'].includes(c.id)).map((c) => `<option value="${esc(c.name)}">`).join('');

  const vAdd = (id) => {
    const e = id && N.byId[id];
    return `<form class="form card" id="af"><div class="two"><label class="f">القسم<select id="a-s">${SEC.map((s) => `<option value="${s[0]}" ${e && e.t === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></label><label class="f">الرقم<input type="number" id="a-n" min="1" value="${e ? e.n : ''}" required></label></div>
      <p class="tag" id="a-t" aria-live="polite"></p>
      <label class="f">الفقرة<select id="a-p"><option value="">النص كله</option></select></label>
      <label class="f">الشارح<input type="text" id="a-c" list="cms" value="${esc(keep.cm)}" placeholder="مثلا: ابن ميثم البحراني" required></label><datalist id="cms">${cmList()}</datalist>
      <label class="f">الشرح<textarea id="a-x" rows="6" required></textarea></label>
      <div class="two"><label class="f">الجزء<input type="text" id="a-v" inputmode="numeric"></label><label class="f">الصفحة<input type="text" id="a-g" inputmode="numeric"></label></div>
      <label class="f">النوع<select id="a-k"><option value="full">نقل حرفي من الكتاب</option><option value="sum" ${keep.kind === 'sum' ? 'selected' : ''}>ملخّص</option></select></label>
      <button class="btn pri" type="submit">${ic('check')}أضف الشرح</button></form>`;
  };
  const wireAdd = () => {
    const show = () => {
      const e = N.byId[$('#a-s').value + ($('#a-s').value === 'm' ? 1 : +$('#a-n').value)]; const p = $('#a-p').value;
      $('#a-t').textContent = e ? `${N.label(e)}: ${e.title}` : $('#a-n').value ? 'لا يوجد نص بهذا الرقم في هذا القسم.' : '';
      $('#a-p').innerHTML = '<option value="">النص كله</option>' + (e ? e.p.map((x, i) => (x.k === 's' ? '' : `<option value="${i + 1}">${i + 1}: ${esc(N.bare(x.x).slice(0, 46))}…</option>`)).join('') : ''); $('#a-p').value = p; if ($('#a-p').selectedIndex < 0) $('#a-p').value = '';
    };
    $('#a-s').onchange = show; $('#a-n').oninput = show; show();
    $('#af').onsubmit = async (ev) => {
      ev.preventDefault(); const c = check({ type: 'c', section: $('#a-s').value, number: $('#a-n').value, para: $('#a-p').value, commentator: $('#a-c').value, text: $('#a-x').value, vol: $('#a-v').value, page: $('#a-g').value, kind: $('#a-k').value });
      if (c.err) { N.toast(c.err); return; }
      keep = { cm: c.row.cm, kind: c.row.kind };
      try { await N.addPack({ name: `${c.row.cm}، ${N.label(N.byId[c.row.e])}`, rows: [c.row] }); } catch (e) { N.toast('المتصفح منع الحفظ على هذا الجهاز. صدّر إضافاتك أو جرّب متصفحا آخر.'); return; }
      const [s, n] = [$('#a-s').value, +$('#a-n').value]; draw(); $('#a-s').value = s; const nx = N.byId[s + (n + 1)]; $('#a-n').value = nx ? n + 1 : n; $('#a-s').onchange(); $('#a-x').focus({ preventScroll: true });
      N.toast(`أُضيف الشرح إلى ${N.label(N.byId[c.row.e])}`);
    };
  };
  const vFile = () => {
    let h = `<div class="card form"><p>عبّئ نموذج Excel ثم ارفعه هنا. يقبل أيضا ملف JSON مصدّرا من هذه اللوحة.</p><div class="row"><button class="btn" data-act="tpl">${ic('save')}تنزيل نموذج Excel</button><label class="btn pri" tabindex="0">${ic('up')}اختيار ملف<input type="file" id="ff" accept=".xlsx,.json" hidden></label></div><p class="tag" id="fs" aria-live="polite"></p></div>`;
    if (pend) {
      const ok = pend.r.filter((x) => x.row); const bad = pend.r.filter((x) => x.err);
      h += `<div class="card" style="margin-top:.9rem"><b>${esc(pend.name)}</b><p>${ok.length} صف جاهز${bad.length ? `، و${bad.length} فيه خطأ ولن يُضاف` : ''}.</p>
        ${bad.length ? `<div class="wrapx"><table class="pv"><tr><th>المكان</th><th>الخطأ</th></tr>${bad.slice(0, 30).map((b) => `<tr><td>${esc(b.at)}</td><td class="bad">${esc(b.err)}</td></tr>`).join('')}</table></div>${bad.length > 30 ? `<p class="tag">و${bad.length - 30} صفا آخر.</p>` : ''}` : ''}
        ${ok.length ? `<div class="wrapx"><table class="pv"><tr><th>النص</th><th>الشارح</th><th>المحتوى</th></tr>${ok.slice(0, 8).map((o) => `<tr><td>${N.label(N.byId[o.row.e])}</td><td>${o.row.type === 't' ? 'تعديل نص' : esc(o.row.cm)}</td><td>${esc((o.row.x || o.row.title).slice(0, 90))}</td></tr>`).join('')}</table></div>` : ''}
        <div class="row" style="margin-top:.8rem"><button class="btn pri" data-act="imp-ok" ${ok.length ? '' : 'disabled'}>أضف ${ok.length} صف</button><button class="btn" data-act="imp-no">إلغاء</button></div></div>`;
    }
    return h;
  };
  const wireFile = () => {
    $('#ff').onchange = async (ev) => {
      const f = ev.target.files[0]; if (!f) return; $('#fs').textContent = 'جاري القراءة…';
      try { const rows = await parseFile(f); pend = { name: f.name, r: rows.map((r, i) => ({ ...check(r), at: r._at || `صف ${i + 1}` })) }; draw(); } catch (e) { $('#fs').textContent = e.message === 'empty' ? 'الملف لا يحتوي على صفوف. تأكد أن صف العناوين موجود كما في النموذج.' : 'تعذّرت قراءة الملف. استعمل نموذج Excel (xlsx) أو ملف JSON مصدّرا من هنا.'; }
    };
  };
  const vMine = () => {
    const own = N.packs.filter((p) => !p.built); const built = N.packs.filter((p) => p.built); const rows = own.reduce((a, p) => a + p.rows.length, 0);
    return `${N.memPacks ? '<p class="card">هذا المتصفح لا يسمح بالحفظ الدائم هنا، فإضافاتك تبقى حتى تغلق الصفحة. صدّرها قبل الإغلاق.</p>' : ''}<div class="list" style="margin:.4rem 0 1rem">${own.map((p) => `<div class="it row" style="justify-content:space-between;flex-wrap:nowrap"><span><b style="font:600 1rem/1.6 var(--ui)">${esc(p.name)}</b><span class="tag">${p.rows.length} صف · ${new Date(p.date).toLocaleDateString('ar-IQ')}</span></span><button class="ib" data-act="pk-del" data-id="${p.id}" aria-label="حذف ${esc(p.name)}">${ic('trash')}</button></div>`).join('') || '<p class="empty">ما أضفت شيئا بعد.</p>'}</div>
      ${built.length ? `<p class="tag">ومع البرنامج نفسه ${built.reduce((a, p) => a + p.rows.length, 0)} صف من ملف custom.js.</p>` : ''}
      ${own.length ? `<div class="card form"><b>نشر الإضافات</b><p>إضافاتك تظهر على هذا الجهاز فقط. حتى تظهر لكل المستخدمين نزّل ملف custom.js وضعه مكان الملف الموجود في مجلد data، ثم ارفع البرنامج من جديد.</p><div class="row"><button class="btn pri" data-act="pk-js">${ic('save')}custom.js للنشر</button><button class="btn" data-act="pk-json">${ic('save')}ملف JSON</button></div><span class="tag">${rows} صف</span></div>` : ''}`;
  };
  let at = null;
  const draw = () => {
    N.view.innerHTML = `<div class="rd"><div class="pt"><h1>لوحة الإضافة والاستيراد</h1><p>أضف شرحا أو صحّح نصا بدون لمس الكود.</p></div><div class="chips">${[['add', 'إدخال يدوي'], ['file', 'استيراد ملف'], ['mine', `إضافاتي ${N.packs.filter((p) => !p.built).length}`]].map((t) => `<button class="chip" data-act="mg" data-v="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}</div><div style="margin-top:.6rem">${tab === 'add' ? vAdd(at) : tab === 'file' ? vFile() : vMine()}</div></div>`;
    if (tab === 'add') wireAdd(); if (tab === 'file') wireFile();
  };
  N.vManage = (id) => { at = id; if (id) tab = 'add'; draw(); };
  const own = () => N.packs.filter((p) => !p.built).map((p) => ({ name: p.name, rows: p.rows }));
  Object.assign(N.ACT, {
    mg: (b) => { tab = b.dataset.v; draw(); }, tpl: template,
    'imp-no': () => { pend = null; draw(); },
    'imp-ok': async () => { const rows = pend.r.filter((x) => x.row).map((x) => x.row); try { await N.addPack({ name: pend.name, rows }); } catch (e) { N.toast('المتصفح منع الحفظ على هذا الجهاز.'); return; } pend = null; tab = 'mine'; draw(); N.toast(`أُضيف ${rows.length} صف`); },
    'pk-del': (b) => { const p = N.packs.find((x) => x.id === b.dataset.id); N.openSheet(`${N.sheetHead('حذف الإضافة')}<p>سيُحذف «${esc(p.name)}» وفيه ${p.rows.length} صف من هذا الجهاز، ولا يمكن التراجع.</p><div class="row" style="margin-top:1rem"><button class="btn pri" data-act="pk-yes" data-id="${p.id}">احذف</button><button class="btn" data-act="close">إبقاء</button></div>`, 'حذف الإضافة'); },
    'pk-yes': async (b) => { await N.delPack(b.dataset.id); N.closeSheet(); draw(); N.toast('حُذفت الإضافة'); },
    'pk-js': () => N.download('custom.js', `NAHJ_PUT("custom","all",${JSON.stringify(((N.raw.custom || {}).all || []).concat(own())).replace(/</g, '\\u003c')});\n`, 'text/javascript'),
    'pk-json': () => N.download('nahj-additions.json', JSON.stringify({ app: 'nahj', packs: own() }, null, 1), 'application/json')
  });
  N._check = check; N._parse = parseFile;
})();
