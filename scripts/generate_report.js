const fs = require('fs');
const path = require('path');

const mdPath = path.join(__dirname, '..', 'docs', 'BAO_CAO_HOAN_CHINH_DO_AN_KT_THHT.md');
const htmlPath = path.join(__dirname, '..', 'docs', 'BAO_CAO_HOAN_CHINH_DO_AN_KT_THHT.html');

const md = fs.readFileSync(mdPath, 'utf8');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text) {
  // bold & italic
  let res = text;
  // inline code
  res = res.replace(/`([^`]+)`/g, '<code>$1</code>');
  // bold
  res = res.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // italic
  res = res.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return res;
}

const lines = md.split('\n');
let htmlContent = [];
let inCode = false;
let codeLang = '';
let codeLines = [];
let inTable = false;
let tableRows = [];
let inList = false;
let listType = 'ul'; // 'ul' or 'ol'

function closeList() {
  if (inList) {
    htmlContent.push(`</${listType}>`);
    inList = false;
  }
}

function closeTable() {
  if (inTable) {
    let t = ['<table>'];
    tableRows.forEach((row, idx) => {
      if (idx === 0) {
        t.push('  <thead><tr>' + row.map(c => `<th>${inlineFormat(c)}</th>`).join('') + '</tr></thead>');
        t.push('  <tbody>');
      } else {
        t.push('    <tr>' + row.map(c => `<td>${inlineFormat(c)}</td>`).join('') + '</tr>');
      }
    });
    if (tableRows.length > 1) t.push('  </tbody>');
    t.push('</table>');
    htmlContent.push(t.join('\n'));
    inTable = false;
    tableRows = [];
  }
}

let skipHeaderCover = true;
let coverLines = [];
let isCover = true;

for (let i = 0; i < lines.length; i++) {
  let line = lines[i].trimEnd();

  if (line.includes('\\newpage')) {
    closeList();
    closeTable();
    htmlContent.push('<div class="page-break"></div>');
    continue;
  }

  // Code blocks
  if (line.trim().startsWith('```')) {
    closeList();
    closeTable();
    if (!inCode) {
      inCode = true;
      codeLang = line.trim().slice(3);
      codeLines = [];
    } else {
      inCode = false;
      htmlContent.push(`<pre><code class="${codeLang}">${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      codeLines = [];
    }
    continue;
  }

  if (inCode) {
    codeLines.push(line);
    continue;
  }

  // Tables
  if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
    closeList();
    let cells = line.trim().split('|').slice(1, -1).map(c => c.trim());
    // check separator row
    if (cells.every(c => /^:?-+:?$/.test(c))) {
      // separator row, skip
      continue;
    }
    if (!inTable) {
      inTable = true;
      tableRows = [];
    }
    tableRows.push(cells);
    continue;
  } else {
    closeTable();
  }

  // Lists
  let ulMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
  let olMatch = line.match(/^(\s*)\d+\.\s+(.+)$/);

  if (ulMatch) {
    if (!inList || listType !== 'ul') {
      closeList();
      htmlContent.push('<ul>');
      inList = true;
      listType = 'ul';
    }
    htmlContent.push(`  <li>${inlineFormat(ulMatch[2])}</li>`);
    continue;
  } else if (olMatch) {
    if (!inList || listType !== 'ol') {
      closeList();
      htmlContent.push('<ol>');
      inList = true;
      listType = 'ol';
    }
    htmlContent.push(`  <li>${inlineFormat(olMatch[2])}</li>`);
    continue;
  } else {
    closeList();
  }

  // Headings
  if (line.startsWith('# ')) {
    let text = line.slice(2).trim();
    htmlContent.push(`<h1>${inlineFormat(text)}</h1>`);
    continue;
  }
  if (line.startsWith('## ')) {
    let text = line.slice(3).trim();
    if (text.startsWith('CHƯƠNG') || text.startsWith('MỤC LỤC') || text.startsWith('LỜI CẢM ƠN') || text.startsWith('KẾT LUẬN') || text.startsWith('TÀI LIỆU')) {
      htmlContent.push(`<div class="page-break"></div>`);
    }
    htmlContent.push(`<h2>${inlineFormat(text)}</h2>`);
    continue;
  }
  if (line.startsWith('### ')) {
    let text = line.slice(4).trim();
    htmlContent.push(`<h3>${inlineFormat(text)}</h3>`);
    continue;
  }
  if (line.startsWith('#### ')) {
    let text = line.slice(5).trim();
    htmlContent.push(`<h4>${inlineFormat(text)}</h4>`);
    continue;
  }

  // Blockquotes
  if (line.startsWith('> ')) {
    let text = line.slice(2).trim();
    htmlContent.push(`<div class="highlight-box">${inlineFormat(text)}</div>`);
    continue;
  }

  // Horizontal rule
  if (line.trim() === '---' || line.trim() === '***') {
    htmlContent.push('<hr/>');
    continue;
  }

  // Empty lines
  if (!line.trim()) {
    continue;
  }

  // Normal paragraph
  htmlContent.push(`<p>${inlineFormat(line.trim())}</p>`);
}

closeList();
closeTable();

const fullHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Báo Cáo Đồ Án - Kiến Trúc & Tích Hợp Hệ Thống - THE LIEMS Hotel (ĐH Nguyễn Tất Thành - NTTU)</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 20mm 20mm 25mm;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 13pt;
      line-height: 1.5;
      color: #111;
      margin: 0 auto;
      max-width: 210mm;
      padding: 10mm;
      background: #fff;
    }
    .cover-page {
      text-align: center;
      min-height: 90vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 3px double #0b192c;
      padding: 35px 25px;
      margin-bottom: 25px;
      page-break-after: always;
      box-sizing: border-box;
    }
    .cover-header {
      text-transform: uppercase;
      font-weight: bold;
      font-size: 14pt;
      color: #0b192c;
    }
    .cover-header hr {
      width: 160px;
      margin: 12px auto;
      border: 1px solid #c5a880;
    }
    .cover-title-box {
      margin: 40px 0;
    }
    .cover-title-box h1 {
      font-size: 21pt;
      margin: 15px 0;
      line-height: 1.3;
      color: #0b192c;
      text-transform: uppercase;
    }
    .cover-title-box h2 {
      font-size: 15pt;
      font-weight: 600;
      color: #4b5563;
    }
    .cover-title-box h3 {
      font-size: 13.5pt;
      color: #b45309;
      font-style: italic;
    }
    .cover-footer {
      text-align: left;
      margin-left: 40px;
      font-size: 13pt;
      line-height: 1.6;
    }
    .page-break {
      page-break-after: always;
    }
    h1, h2, h3, h4 {
      font-family: 'Times New Roman', Times, serif;
      color: #0b192c;
    }
    h1 {
      font-size: 18pt;
      text-transform: uppercase;
      border-bottom: 2px solid #0b192c;
      padding-bottom: 6px;
      margin-top: 25px;
    }
    h2 {
      font-size: 15pt;
      color: #1e3a8a;
      margin-top: 22px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    h3 {
      font-size: 13.5pt;
      color: #0f172a;
      margin-top: 16px;
    }
    h4 {
      font-size: 13pt;
      font-weight: bold;
      margin-top: 12px;
    }
    p, li {
      text-align: justify;
      margin-bottom: 6px;
    }
    ul, ol {
      margin-left: 25px;
      margin-bottom: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 18px 0;
      font-size: 11.5pt;
    }
    th, td {
      border: 1px solid #475569;
      padding: 8px 10px;
      vertical-align: middle;
    }
    th {
      background-color: #f1f5f9;
      font-weight: bold;
      text-align: center;
      color: #0f172a;
    }
    .highlight-box {
      background-color: #f8fafc;
      border-left: 4px solid #c5a880;
      padding: 12px 15px;
      margin: 15px 0;
      font-size: 12pt;
      color: #334155;
    }
    code {
      font-family: Consolas, 'Courier New', monospace;
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
      font-size: 11pt;
      color: #c026d3;
    }
    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 15px;
      border-radius: 8px;
      font-family: Consolas, 'Courier New', monospace;
      font-size: 10pt;
      overflow-x: auto;
      line-height: 1.45;
      margin: 15px 0;
    }
    pre code {
      background: transparent;
      color: #f8fafc;
      padding: 0;
      font-size: 10pt;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      background: #0b192c;
      color: #fff;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-radius: 8px;
      margin-bottom: 20px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
      z-index: 1000;
    }
    .no-print-bar button {
      background: #c5a880;
      color: #0b192c;
      border: none;
      padding: 8px 16px;
      font-weight: bold;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .no-print-bar button:hover {
      background: #dfc49c;
    }
    @media print {
      .no-print-bar {
        display: none !important;
      }
      body {
        padding: 0 !important;
        max-width: 100% !important;
      }
      .page-break {
        page-break-after: always;
      }
    }
  </style>
</head>
<body>

  <div class="no-print-bar">
    <span>📄 <strong>BÁO CÁO ĐỒ ÁN MÔN HỌC (KT&THHT) — KHOA CNTT, TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (NTTU)</strong></span>
    <button onclick="window.print()">🖨️ IN BÁO CÁO / LƯU PDF (Ctrl + P)</button>
  </div>

  <!-- TRANG BÌA -->
  <div class="cover-page">
    <div class="cover-header">
      BỘ GIÁO DỤC VÀ ĐÀO TẠO<br/>
      TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (NTTU)<br/>
      KHOA CÔNG NGHỆ THÔNG TIN
      <hr/>
    </div>

    <div class="cover-title-box">
      <h2>BÁO CÁO ĐỒ ÁN MÔN HỌC</h2>
      <h3>HỌC PHẦN: KIẾN TRÚC VÀ TÍCH HỢP HỆ THỐNG (KT&THHT)</h3>
      <br/>
      <h1>XÂY DỰNG HỆ THỐNG WEBSITE QUẢN LÝ DỊCH VỤ ĐẶT THUÊ PHÒNG KHÁCH SẠN "THE LIEMS HOTEL & RESORT"</h1>
    </div>

    <div class="cover-footer">
      <p><strong>Doanh nghiệp khảo sát:</strong> THE LIEMS Luxury Hotel & Resort</p>
      <p><strong>Địa chỉ triển khai:</strong> 331 Quốc lộ 1A, Phường An Phú Đông, TP. Hồ Chí Minh</p>
      <p><strong>Giảng viên hướng dẫn:</strong> Giảng viên phụ trách học phần KT&THHT</p>
      <p><strong>Nhóm sinh viên thực hiện:</strong> Sinh viên Khoa Công nghệ Thông tin - Trường ĐH Nguyễn Tất Thành (NTTU)</p>
      <p><strong>Cấu trúc báo cáo:</strong> 04 Chương chuẩn học thuật</p>
      <p style="text-align: center; margin-top: 30px;"><strong>TP. HỒ CHÍ MINH, NĂM 2026</strong></p>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- NỘI DUNG CHÍNH TỪ MARKDOWN (BẢN 4 CHƯƠNG) -->
  ${htmlContent.join('\n\n')}

</body>
</html>
`;

fs.writeFileSync(htmlPath, fullHtml, 'utf8');
console.log('Successfully generated HTML report at: ' + htmlPath);
