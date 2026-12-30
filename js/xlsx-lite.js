/* قراءة وكتابة ملفات xlsx بسيطة بدون مكتبات خارجية */
(() => {
  'use strict';
  const dec = new TextDecoder(); const enc = new TextEncoder();
  const inflate = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const unzip = async (buf) => {
    const v = new DataView(buf); const u = new Uint8Array(buf); let i = buf.byteLength - 22; const min = Math.max(0, i - 65536);
    while (i >= min && v.getUint32(i, true) !== 0x06054b50) i--;
    if (i < min) throw new Error('not-zip');
    let p = v.getUint32(i + 16, true); const n = v.getUint16(i + 10, true); const out = {};
    for (let k = 0; k < n; k++) {
      const m = v.getUint16(p + 10, true); const cs = v.getUint32(p + 20, true); const nl = v.getUint16(p + 28, true); const lo = v.getUint32(p + 42, true);
      const name = dec.decode(u.subarray(p + 46, p + 46 + nl)); const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true); const d = u.subarray(s, s + cs);
      if (/\.(xml|rels)$/.test(name)) out[name] = dec.decode(m === 8 ? await inflate(d) : d);
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return out;
  };
  const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
  const kids = (e, n) => [...e.getElementsByTagNameNS('*', n)];
  const text = (e) => kids(e, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('');
  /** يرجع [{name, rows:[[...]]}] */
  const read = async (buf) => {
    const z = await unzip(buf); if (!z['xl/workbook.xml']) throw new Error('not-xlsx');
    const sst = z['xl/sharedStrings.xml'] ? kids(xml(z['xl/sharedStrings.xml']), 'si').map(text) : [];
    const rel = {}; kids(xml(z['xl/_rels/workbook.xml.rels']), 'Relationship').forEach((r) => { rel[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/'); });
    return kids(xml(z['xl/workbook.xml']), 'sheet').map((s) => {
      const f = z[rel[s.getAttribute('r:id')] || rel[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')]]; const rows = [];
      if (f) kids(xml(f), 'row').forEach((r, ri) => {
        const row = []; let c = -1;
        kids(r, 'c').forEach((x) => {
          const ref = x.getAttribute('r'); c = ref ? [...ref.replace(/\d+/g, '')].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1 : c + 1;
          const t = x.getAttribute('t'); const v = kids(x, 'v')[0];
          row[c] = t === 's' ? sst[+v.textContent] : t === 'inlineStr' ? text(x) : v ? v.textContent : '';
        });
        rows[(+r.getAttribute('r') || ri + 1) - 1] = Array.from(row, (y) => (y == null ? '' : y));
      });
      return { name: s.getAttribute('name'), rows: Array.from(rows, (y) => y || []) };
    });
  };
  const T = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (u) => { let c = ~0; for (const b of u) c = T[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const zip = (files) => {
    const parts = []; const cd = []; let off = 0;
    for (const [name, s] of Object.entries(files)) {
      const n = enc.encode(name); const d = enc.encode(s); const h = new DataView(new ArrayBuffer(30)); const c = crc(d);
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [14, c, 4], [18, d.length, 4], [22, d.length, 4], [26, n.length, 2]].forEach(([o, v, z]) => (z === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true)));
      const e = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [16, c, 4], [20, d.length, 4], [24, d.length, 4], [28, n.length, 2], [42, off, 4]].forEach(([o, v, z]) => (z === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true)));
      parts.push(h, n, d); cd.push(e, n); off += 30 + n.length + d.length;
    }
    const sz = cd.reduce((a, x) => a + x.byteLength, 0); const k = Object.keys(files).length; const f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true); f.setUint16(8, k, true); f.setUint16(10, k, true); f.setUint32(12, sz, true); f.setUint32(16, off, true);
    return new Blob([...parts, ...cd, f], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  };
  const X = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = (i) => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
  /** sheets: [{name, widths, rows}] والصف الأول عناوين */
  const write = (sheets) => {
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'; const M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'; const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'; const P = 'http://schemas.openxmlformats.org/package/2006/relationships';
    const f = {
      '[Content_Types].xml': `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
      '_rels/.rels': `${H}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml': `${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': `${H}<Relationships xmlns="${P}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
      'xl/styles.xml': `${H}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0E647D"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1" readingOrder="2"/></xf><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1" readingOrder="2"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
    };
    sheets.forEach((s, i) => { f[`xl/worksheets/sheet${i + 1}.xml`] = `${H}<worksheet xmlns="${M}"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.widths.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, ri) => `<row r="${ri + 1}">${r.map((c, ci) => (typeof c === 'number' ? `<c r="${col(ci)}${ri + 1}" s="0"><v>${c}</v></c>` : `<c r="${col(ci)}${ri + 1}" s="${ri ? 0 : 1}" t="inlineStr"><is><t xml:space="preserve">${X(c)}</t></is></c>`)).join('')}</row>`).join('')}</sheetData></worksheet>`; });
    return zip(f);
  };
  window.NAHJ.xlsx = { read, write, unzip, zip };
})();
