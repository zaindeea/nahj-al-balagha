/* نهج البلاغة التفاعلي — التصدير: Word بحواش سفلية حقيقية، وPDF، وطباعة، وExcel */
(() => {
  'use strict';
  const N = window.NAHJ; const { esc } = N;
  const CREDIT = 'أُعد ببرنامج نهج البلاغة التفاعلي · تصميم وتطوير: زين العابدين البهادلي · 07901327798';
  const X = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fname = (t) => (t.replace(/[^\p{L}\p{N} ._-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'ملف'); N.fname = fname;
  /** يحوّل الملف إلى سلسلة فقرات مرقمة الحواشي */
  const flow = (d) => {
    const out = []; let n = 0; const src = new Map();
    out.push({ y: 'title', x: d.t }); const by = [N.KIND && N.KIND[d.kind], N.state.me && `إعداد: ${N.state.me}`, new Date().toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean); out.push({ y: 'by', x: by.join(' · ') });
    for (const b of d.blocks) {
      if (b.k === 'clip') {
        const f = [N.cite(b.src), ...(b.src.fns || [])].filter(Boolean).map((x) => ({ n: ++n, x })); const ps = b.x.split('\n').filter((x) => x.trim()); ps.forEach((x, i) => out.push({ y: 'quote', x, fn: i === ps.length - 1 ? f : null }));
        if ((b.n || '').trim()) b.n.split('\n').filter((x) => x.trim()).forEach((x) => out.push({ y: 'p', x }));
        if (b.src.b && b.src.a !== 'إعداد البرنامج') src.set(b.src.b + '|' + b.src.a, b.src);
      } else if (b.x && b.x.trim()) b.x.split('\n').filter((x) => x.trim()).forEach((x) => out.push({ y: b.k === 'h' ? 'h' : b.k === 'idea' ? 'idea' : 'p', x }));
    }
    if (src.size) { out.push({ y: 'h', x: 'المصادر' }); [...src.values()].sort((a, b) => (+String(a.d).replace(/\D/g, '') || 9999) - (+String(b.d).replace(/\D/g, '') || 9999)).forEach((s) => out.push({ y: 'src', x: `${s.b}، ${s.a}${s.d && s.ty !== 'matn' ? ` (ت ${s.d}هـ)` : ''}.` })); }
    return out;
  };

  /* ---------- Word ---------- */
  const docx = (d) => {
    const F = flow(d); const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'; const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const r = (x, p = '') => `<w:r><w:rPr>${p}<w:rtl/></w:rPr><w:t xml:space="preserve">${X(x)}</w:t></w:r>`; const P = (st, inner) => `<w:p><w:pPr><w:pStyle w:val="${st}"/></w:pPr>${inner}</w:p>`; const notes = [];
    const ST = { title: 'Title', by: 'Byline', h: 'Heading1', p: 'Normal', idea: 'Idea', quote: 'Quote', src: 'Source' };
    const body = F.map((f) => P(ST[f.y], r(f.x) + (f.fn || []).map((n) => { notes.push(n); return `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/><w:rtl/></w:rPr><w:footnoteReference w:id="${n.n}"/></w:r>`; }).join(r(' ')))).join('');
    const sty = (id, name, ppr, rpr, based = 'Normal') => `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}><w:name w:val="${name}"/>${id === 'Normal' ? '' : `<w:basedOn w:val="${based}"/>`}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
    const sz = (n) => `<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`; const B = '<w:b/><w:bCs/>'; const C = (c) => `<w:color w:val="${c}"/>`;
    const styles = `${H}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Traditional Arabic"/>${sz(30)}<w:lang w:val="en-US" w:bidi="ar-IQ"/></w:rPr></w:rPrDefault></w:docDefaults>
${sty('Normal', 'Normal', '<w:bidi/><w:spacing w:after="140" w:line="360" w:lineRule="auto"/><w:jc w:val="both"/>', '')}${sty('Title', 'Title', '<w:keepNext/><w:spacing w:before="120" w:after="60" w:line="300" w:lineRule="auto"/><w:jc w:val="center"/>', B + C('0E647D') + sz(48))}${sty('Byline', 'Byline', '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="8" w:color="FF6065"/></w:pBdr><w:spacing w:after="320"/><w:jc w:val="center"/>', C('466B77') + sz(26))}${sty('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="320" w:after="100"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/>', B + C('0E647D') + sz(36))}${sty('Quote', 'Quote', '<w:pBdr><w:right w:val="single" w:sz="18" w:space="10" w:color="FF6065"/></w:pBdr><w:ind w:left="340" w:right="340"/>', sz(32))}${sty('Idea', 'Idea', '<w:shd w:val="clear" w:color="auto" w:fill="E2EFF3"/><w:ind w:left="200" w:right="200"/>', '')}${sty('Source', 'Source', '<w:spacing w:after="40"/><w:jc w:val="left"/>', sz(28))}${sty('FootnoteText', 'footnote text', '<w:spacing w:after="0" w:line="280" w:lineRule="auto"/><w:jc w:val="both"/>', sz(24))}${sty('Footer', 'footer', '<w:spacing w:after="0"/><w:jc w:val="center"/>', C('466B77') + sz(18))}
<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr>${C('C43B43')}<w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>`;
    const fx = `${H}<w:footnotes ${NS}><w:footnote w:type="separator" w:id="-1"><w:p><w:pPr><w:bidi/></w:pPr><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:bidi/></w:pPr><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>${notes.map((n) => `<w:footnote w:id="${n.n}">${P('FootnoteText', `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/><w:rtl/></w:rPr><w:footnoteRef/></w:r>${r(' ' + n.x)}`)}</w:footnote>`).join('')}</w:footnotes>`;
    const foot = `${H}<w:ftr ${NS}>${P('Footer', `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`)}${P('Footer', r(CREDIT))}</w:ftr>`;
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const M = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    const files = {
      '[Content_Types].xml': `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${M}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${M}styles+xml"/><Override PartName="/word/footnotes.xml" ContentType="${M}footnotes+xml"/><Override PartName="/word/footer1.xml" ContentType="${M}footer+xml"/><Override PartName="/word/settings.xml" ContentType="${M}settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
      '_rels/.rels': `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
      'word/document.xml': `${H}<w:document ${NS}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1247" w:right="1247" w:bottom="1134" w:left="1247" w:header="600" w:footer="500" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`,
      'word/_rels/document.xml.rels': `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/footnotes" Target="footnotes.xml"/><Relationship Id="rId3" Type="${R}/footer" Target="footer1.xml"/><Relationship Id="rId4" Type="${R}/settings" Target="settings.xml"/></Relationships>`,
      'word/styles.xml': styles, 'word/footnotes.xml': fx, 'word/footer1.xml': foot,
      'word/settings.xml': `${H}<w:settings ${NS}><w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr><w:themeFontLang w:val="en-US" w:bidi="ar-IQ"/></w:settings>`,
      'docProps/core.xml': `${H}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${X(d.t)}</dc:title><dc:creator>${X(N.state.me || 'نهج البلاغة التفاعلي')}</dc:creator></cp:coreProperties>`
    };
    return new Blob([N.xlsx.zip(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  };

  /* ---------- PDF ---------- */
  const PW = 1488; const PH = 2105; const MX = 150; const TOP = 140; const BOT = PH - 150;
  const pdf = async (d) => {
    const F = flow(d); await Promise.all(['700 60px Amiri', '400 40px Amiri', '600 28px Cairo', '400 28px Cairo'].map((f) => document.fonts.load(f, 'نهج'))).catch(() => {});
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d'); g.direction = 'rtl'; const jpg = [];
    const ST = { title: ['700 62px Amiri', 92, '#0E647D', 0, 6, 'c'], by: ['400 29px Cairo', 48, '#466B77', 0, 30, 'c'], h: ['700 47px Amiri', 74, '#0E647D', 26, 8, 'r'], p: ['400 40px Amiri', 72, '#0A2E39', 0, 16, 'j'], idea: ['400 40px Amiri', 72, '#0A2E39', 8, 22, 'j', 'box'], quote: ['400 42px Amiri', 78, '#0A2E39', 4, 14, 'j', 'bar'], src: ['400 37px Amiri', 62, '#0A2E39', 0, 4, 'r'] };
    const NF = '400 31px Amiri'; const NH = 48;
    const wrap = (x, font, w) => { g.font = font; const sp = g.measureText(' ').width; const out = []; let l = []; let lw = 0; for (const word of x.split(/\s+/).filter(Boolean)) { const ww = g.measureText(word).width; if (l.length && lw + sp + ww > w) { out.push({ w: l, lw }); l = []; lw = 0; } lw += (l.length ? sp : 0) + ww; l.push([word, ww]); } if (l.length) out.push({ w: l, lw, last: 1 }); return out; };
    const line = (l, font, col, x1, w, y, al) => { g.font = font; g.fillStyle = col; const sp = g.measureText(' ').width; if (al === 'c') { g.textAlign = 'center'; g.fillText(l.w.map((z) => z[0]).join(' '), PW / 2, y); return; } g.textAlign = 'right'; const ex = al === 'j' && !l.last && l.w.length > 1 ? Math.min(26, (w - l.lw) / (l.w.length - 1)) : 0; if (!ex) { g.fillText(l.w.map((z) => z[0]).join(' '), x1, y); return; } let x = x1; for (const [t, ww] of l.w) { g.fillText(t, x, y); x -= ww + sp + ex; } };
    let y; let fh; let fl; let carry = []; let no = 0;
    const open = () => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, PW, PH); y = TOP; fl = []; fh = 0; no++; const c = carry; carry = []; if (c.length) putNotes(c); };
    const putNotes = (L) => { const room = Math.floor((BOT - y - 20 - fh - (fl.length ? 0 : 26)) / NH); const take = L.slice(0, Math.max(0, Math.min(L.length, room))); if (!fl.length && take.length) fh += 26; fl.push(...take); fh += take.length * NH; carry.push(...L.slice(take.length)); };
    const close = async () => {
      if (fl.length) { let fy = BOT - fh + 26; g.fillStyle = '#9CC1CC'; g.fillRect(PW - MX - 420, fy - 16, 420, 3); fl.forEach((l) => { fy += NH; line(l, NF, '#243840', PW - MX, PW - 2 * MX, fy - 12, 'j'); }); }
      g.textAlign = 'center'; g.font = '600 26px Cairo'; g.fillStyle = '#0E647D'; g.fillText(String(no), PW / 2, PH - 84); g.font = '400 20px Cairo'; g.fillStyle = '#7C98A1'; g.fillText(CREDIT, PW / 2, PH - 46);
      const u = await new Promise((ok) => cv.toBlob(async (b) => ok(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', 0.86)); jpg.push(u);
    };
    open();
    for (const f of F) {
      const [font, lh, col, before, after, al, deco] = ST[f.y]; const inX = deco ? 34 : 0; const w = PW - 2 * MX - inX * (deco === 'box' ? 2 : 1); const L = wrap(f.x, font, w); y += y > TOP ? before : 0;
      const nl = (f.fn || []).flatMap((n) => wrap(`(${n.n}) ${n.x}`, NF, PW - 2 * MX));
      for (let i = 0; i < L.length; i++) {
        const isLast = i === L.length - 1; const want = isLast ? Math.min(nl.length, 12) * NH + (nl.length && !fl.length ? 26 : 0) : 0; const keep = f.y === 'h' ? lh * 1.6 : 0;
        if (y + lh + want + keep > BOT - fh - 10) { await close(); open(); }
        if (deco === 'box') { g.fillStyle = '#E2EFF3'; g.fillRect(MX, y, PW - 2 * MX, lh + 2); }
        if (deco === 'bar') { g.fillStyle = '#FF6065'; g.fillRect(PW - MX - 6, y + 4, 6, lh - 4); }
        line(L[i], font, col, PW - MX - inX, w, y + lh * 0.7, al); 
        if (isLast && f.fn && f.fn.length) { g.font = font; let x = PW - MX - inX - L[i].lw - 8; g.font = '600 24px Cairo'; g.fillStyle = '#C43B43'; g.textAlign = 'right'; const t = f.fn.map((n) => `(${n.n})`).join(' '); const tw = g.measureText(t).width; if (x - tw < MX) { x = PW - MX - inX; y += lh * 0.7; } g.fillText(t, x, y + lh * 0.48); }
        y += lh; if (isLast && nl.length) putNotes(nl);
      }
      y += after; if (f.y === 'by') { g.fillStyle = '#FF6065'; g.fillRect(PW / 2 - 90, y - 16, 180, 4); y += 18; }
    }
    await close(); while (carry.length) { open(); await close(); }
    // كتابة ملف PDF بسيط: صورة لكل صفحة
    const enc = new TextEncoder(); const parts = []; const off = []; let pos = 0; const put = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); pos += u.length; }; const obj = (n, head, stream) => { off[n] = pos; put(`${n} 0 obj\n${head}`); if (stream) { put('\nstream\n'); put(stream); put('\nendstream'); } put('\nendobj\n'); };
    put('%PDF-1.4\n%\u00e2\u00e3\n'); const n = jpg.length; const hex = '<FEFF' + [...d.t].flatMap((c) => c.length > 1 ? [c.charCodeAt(0), c.charCodeAt(1)] : [c.charCodeAt(0)]).map((c) => c.toString(16).padStart(4, '0')).join('') + '>';
    obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</Direction/R2L/DisplayDocTitle true>>/Lang(ar)>>'); obj(2, `<</Type/Pages/Count ${n}/Kids[${jpg.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}]>>`); obj(3, `<</Title ${hex}/Creator(Nahj al-Balagha)>>`);
    jpg.forEach((u, i) => { const a = 4 + i * 3; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`); obj(a + 1, `<</Type/XObject/Subtype/Image/Width ${PW}/Height ${PH}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${u.length}>>`, u); const c = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(a + 2, `<</Length ${c.length}>>`, c); });
    const at = pos; const tot = 4 + n * 3; put(`xref\n0 ${tot}\n0000000000 65535 f \n${Array.from({ length: tot - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${tot}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${at}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  };

  /* ---------- طباعة ونص ---------- */
  const html = (d) => { const T = { title: 'h1', by: 'h6', h: 'h2', p: 'p', idea: 'p', quote: 'blockquote', src: 'p' }; return flow(d).map((f) => `<${T[f.y]} class="x-${f.y}">${esc(f.x)}${(f.fn || []).map((n) => `<sup>(${n.n})</sup>`).join('')}</${T[f.y]}>${f.fn && f.fn.length ? `<div class="x-fn">${f.fn.map((n) => `<p><b>(${n.n})</b> ${esc(n.x)}</p>`).join('')}</div>` : ''}`).join(''); };
  const text = (d) => { const F = flow(d); const notes = []; const b = F.map((f) => { (f.fn || []).forEach((n) => notes.push(`(${n.n}) ${n.x}`)); return (f.y === 'h' ? '\n' : '') + f.x + (f.fn || []).map((n) => ` (${n.n})`).join(''); }).join('\n'); return `${b}${notes.length ? '\n\nالهوامش\n' + notes.join('\n') : ''}`; };
  N.exportDoc = async (d, how) => {
    if (!d.blocks.length) { N.toast('الملف فارغ. أضف مقطعا أو فقرة أولا.'); return; }
    const f = fname(d.t);
    if (how === 'docx') { N.download(f + '.docx', docx(d)); N.toast('نزل ملف Word والهوامش أسفل الصفحات'); }
    if (how === 'pdf') { N.toast('يجهّز صفحات PDF…'); N.download(f + '.pdf', await pdf(d)); N.toast('نزل ملف PDF'); }
    if (how === 'share') { const file = new File([await pdf(d)], f + '.pdf', { type: 'application/pdf' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: d.t }); } catch (e) { /* ألغى */ } } else N.toast('جهازك لا يدعم مشاركة الملفات. نزّله ثم أرسله.'); }
    if (how === 'txt') { try { await navigator.clipboard.writeText(text(d)); N.toast('نُسخ الملف كاملا مع هوامشه'); } catch (e) { N.download(f + '.txt', '\ufeff' + text(d), 'text/plain'); } }
    if (how === 'print') { let b = document.getElementById('pdoc'); if (!b) { b = document.createElement('div'); b.id = 'pdoc'; document.body.appendChild(b); } b.innerHTML = html(d); document.body.classList.add('printing'); const off = () => { document.body.classList.remove('printing'); b.innerHTML = ''; removeEventListener('afterprint', off); }; addEventListener('afterprint', off); const t = document.title; document.title = f; window.print(); document.title = t; setTimeout(off, 60000); }
  };
  N._docx = docx; N._pdf = pdf;
  /** نتائج البحث إلى Excel */
  N.exportXlsx = (name, head, rows, widths) => N.download(fname(name) + '.xlsx', N.xlsx.write([{ name: 'النتائج', widths, rows: [head, ...rows] }]));
})();
