/* نسخة احتياطية: كل تابات الشيت بقيمها الحالية في ملف Excel بيتعمل على الجهاز نفسه */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function zip(files) { // ملفات من غير ضغط
  const E = new TextEncoder(), parts = [], dir = []; let off = 0;
  const u = (...a) => { const b = new Uint8Array(a.reduce((s, x) => s + x[1], 0)), v = new DataView(b.buffer); let p = 0; for (const [n, s] of a) { s === 2 ? v.setUint16(p, n, true) : v.setUint32(p, n, true); p += s; } return b; };
  for (const [name, text] of files) {
    const n = E.encode(name), b = E.encode(text); let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; c = ~c >>> 0;
    const h = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5C21, 2], [c, 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
    parts.push(u([0x04034b50, 4], ...h), n, b); dir.push(u([0x02014b50, 4], [20, 2], ...h, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), n); off += 30 + n.length + b.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0);
  return new Blob([...parts, ...dir, u([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function workbook(sheets) { // [{title, rows}]
  const X = s => esc(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ''), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', O = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', K = 'http://schemas.openxmlformats.org/package/2006/';
  const sheet = ({ rows }) => {
    let kind = [];
    const body = rows.map((r, i) => {
      if (r.some(c => txt(c) === 'التاريخ')) kind = r.map(c => txt(c) === 'التاريخ' ? 1 : txt(c) === 'الوقت' ? 2 : 0);
      return `<row r="${i + 1}">${r.map((v, j) => v === '' || v == null ? '' : typeof v === 'number' ? `<c r="${colLetter(j)}${i + 1}"${kind[j] ? ` s="${kind[j]}"` : ''}><v>${v}</v></c>` : `<c r="${colLetter(j)}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`).join('')}</row>`;
    }).join('');
    return `${H}<worksheet xmlns="${M}"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="26" width="20" customWidth="1"/></cols><sheetData>${body}</sheetData></worksheet>`;
  };
  return zip([
    ['[Content_Types].xml', `${H}<Types xmlns="${K}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="${K}relationships"><Relationship Id="rId1" Type="${O}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook xmlns="${M}" xmlns:r="${O}"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.title.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${K}relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${O}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${O}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${H}<styleSheet xmlns="${M}"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="hh:mm"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf numFmtId="164" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)]),
  ]);
}
async function backup() {
  const b = $('#backup'); if (!DATA || b.disabled) return; b.disabled = true;
  try {
    if (!Auth.ok) await Auth.signIn();
    const m = await api('?fields=sheets.properties(title,sheetType)'); if (!m.ok) throw httpError(m.status);
    const names = (await m.json()).sheets.map(s => s.properties).filter(p => p.sheetType !== 'OBJECT').map(p => p.title), q = new URLSearchParams({ valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER' });
    names.forEach(n => q.append('ranges', `'${n.replace(/'/g, "''")}'!A1:Z`));
    const r = await api('/values:batchGet?' + q); if (!r.ok) throw httpError(r.status);
    const j = await r.json(); if (!DATA) return;
    const t = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.TIMEZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(':', '-');
    const a = document.createElement('a'); a.href = URL.createObjectURL(workbook(names.map((title, i) => ({ title, rows: j.valueRanges[i].values || [] })))); a.download = `mali-backup-${todayISO()}-${t}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    toast('النسخة الاحتياطية نزلت على جهازك. احفظها في مكان آمن لأن فيها كل البيانات.');
  } catch (e) { if (e.status === 401) Auth.token = ''; if (DATA) toast('النسخة الاحتياطية مانزلتش: ' + (e.status || e instanceof TypeError === false ? e.message : 'مفيش اتصال.')); }
  finally { b.disabled = false; }
}
