// Konfiguracja workera dla PDF.js
if (window.pdfjsLib) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

export const SUPPORTED_EXT = new Set(['.txt', '.xls', '.xlsx', '.pdf', '.md']);

export function getFileExtension(filename) {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
}

export function getFileStem(filename) {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(0, idx) : filename;
}

/**
 * Odczytuje bufor tekstowy próbując UTF-8, a w razie błędu Windows-1250
 * (klasyczne polskie kodowanie starszych plików .txt).
 */
export function decodePolishText(arrayBuffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(arrayBuffer);
  } catch {
    try {
      return new TextDecoder('windows-1250').decode(arrayBuffer);
    } catch {
      return new TextDecoder('utf-8').decode(arrayBuffer);
    }
  }
}

export async function convertTxtFile(file) {
  const buffer = await file.arrayBuffer();
  const raw = decodePolishText(buffer);
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const cleaned = normalized.replace(/\n{3,}/g, '\n\n').trim();
  return `# ${getFileStem(file.name)}\n\n${cleaned}\n`;
}

export async function readExistingMdFile(file) {
  const buffer = await file.arrayBuffer();
  const raw = decodePolishText(buffer);
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim() + '\n';
}

function escapeMdCell(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\|/g, '\\|')
    .replace(/\r\n/g, '<br>')
    .replace(/\n/g, '<br>')
    .replace(/\r/g, '<br>')
    .trim();
}

export async function convertExcelFile(file) {
  if (typeof window.XLSX === 'undefined') {
    throw new Error('Biblioteka SheetJS (XLSX) nie załadowała się poprawnie.');
  }

  const buffer = await file.arrayBuffer();
  const workbook = window.XLSX.read(buffer, { type: 'array' });
  const sections = [`# ${getFileStem(file.name)}`];

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

    if (!rows.length) {
      sections.push(`## ${sheetName}\n\n_(Arkusz jest pusty)_`);
      return;
    }

    const colCount = Math.max(...rows.map((r) => r.length), 1);
    const padRow = (r) => {
      const copy = [...r];
      while (copy.length < colCount) copy.push('');
      return copy;
    };

    const headerCells = padRow(rows[0]).map(escapeMdCell);
    const headerLine = `| ${headerCells.join(' | ')} |`;
    const sepLine = `| ${headerCells.map(() => '---').join(' | ')} |`;

    const bodyLines = rows.slice(1).map((row) => {
      const cells = padRow(row).map(escapeMdCell);
      return `| ${cells.join(' | ')} |`;
    });

    sections.push(`## ${sheetName}\n\n${[headerLine, sepLine, ...bodyLines].join('\n')}`);
  });

  return sections.join('\n\n') + '\n';
}

export async function convertPdfFile(file) {
  if (typeof window.pdfjsLib === 'undefined') {
    throw new Error('Biblioteka PDF.js nie załadowała się poprawnie.');
  }

  const buffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
  const sections = [`# ${getFileStem(file.name)}`];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    let lastY = null;
    const pageLines = [];
    let currentLine = [];

    textContent.items.forEach((item) => {
      const str = item.str || '';
      const y = item.transform ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        pageLines.push(currentLine.join(' ').trim());
        currentLine = [];
      }
      if (str.trim() !== '') {
        currentLine.push(str);
      }
      lastY = y;
    });

    if (currentLine.length) {
      pageLines.push(currentLine.join(' ').trim());
    }

    const cleaned = pageLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    const body = cleaned || '_(Brak warstwy tekstowej na tej stronie — prawdopodobnie skan/obraz)_';
    sections.push(`## Strona ${pageNum}\n\n${body}`);
  }

  return sections.join('\n\n') + '\n';
}

export async function convertFileToMarkdown(file) {
  const ext = getFileExtension(file.name);

  if (ext === '.txt') return convertTxtFile(file);
  if (ext === '.xls' || ext === '.xlsx') return convertExcelFile(file);
  if (ext === '.pdf') return convertPdfFile(file);
  if (ext === '.md') return readExistingMdFile(file);

  throw new Error(`Nieobsługiwany format: ${ext}`);
}