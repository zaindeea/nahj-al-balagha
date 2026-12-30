/* نهج البلاغة التفاعلي — التشغيل: يحمّل الملفات بالترتيب، ويعيد المحاولة، ويسمّي الملف الناقص بدل الشاشة الواقفة */
(() => {
  'use strict';
  const N = window.NAHJ = window.NAHJ || { raw: {} };
  const has = (ch) => () => !!(N.raw[ch] && N.raw[ch].all);
  const FILES = [
    ['data/text.js', has('text')], ['data/abduh.js', has('abduh')], ['data/extra.js', has('extra')], ['data/hadid-index.js', has('hadidIndex')], ['data/dibaj-index.js', has('dibajIndex')], ['data/maytham-index.js', has('maythamIndex')], ['data/khui-index.js', has('khuiIndex')], ['data/libix.js', has('libix')], ['data/iraqi.js', has('iraqi'), 'opt'], ['data/custom.js', has('custom'), 'opt'],
    ['js/icons.js', () => !!N.ic], ['js/core.js', () => !!N.load], ['js/xlsx-lite.js', () => !!N.xlsx], ['js/plus.js', () => !!N.views], ['js/shelf.js', () => !!N.bookUrl], ['js/export.js', () => !!N.exportDoc], ['js/desk.js', () => !!N.addBlock], ['js/find.js', () => !!N.findGo], ['js/lang.js', () => !!N.translate], ['js/app.js', () => !!N.start], ['js/manage.js', () => !!N.vManage]
  ];
  const one = (f, n) => new Promise((ok) => {
    const s = document.createElement('script'); s.async = false; s.src = './' + f + (n ? '?r=' + n : '');
    s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s);
  });
  const fail = (bad) => {
    const b = document.querySelector('.splash-in') || document.body; const d = document.createElement('div'); d.className = 'boot-err'; d.setAttribute('role', 'alert');
    d.innerHTML = '<b>البرنامج ناقصه ملف، فما اشتغل</b><p></p><p>احذف مجلد البرنامج القديم، وفك الملف المضغوط من جديد بمجلد فارغ، ثم افتحه.</p><button type="button">أعد المحاولة</button>';
    d.querySelector('p').textContent = bad.join('، '); d.querySelector('p').dir = 'ltr'; d.querySelector('button').onclick = (e) => { e.stopPropagation(); location.reload(); };
    const bar = b.querySelector('.splash-bar'); if (bar) bar.replaceWith(d); else b.prepend(d);
  };
  N.boot = async () => {
    // المحاولة الأولى لكل الملفات سوية، ثم إعادة الناقص وما بعده بالترتيب
    await Promise.all(FILES.map(([f, ok]) => (ok() ? true : one(f, 0))));
    for (let n = 1; n <= 3; n++) {
      const i = FILES.findIndex(([, ok]) => !ok()); if (i < 0) break; // الشاشات تعتمد على ما قبلها، فنعيدها كلها بعد أي نقص
      await new Promise((r) => setTimeout(r, 250 * n));
      for (const [f, ok] of FILES.slice(i)) if (!ok() || f.startsWith('js/')) await one(f, n);
    }
    const bad = FILES.filter(([, ok, opt]) => !ok() && !opt).map((x) => x[0]);
    if (bad.length) { fail(bad); return; }
    N.start();
  };
})();
