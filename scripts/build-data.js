// Turns data/collection.csv into docs/items.json.
// Run with: npm run build

import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const CSV_PATH = new URL('../data/collection.csv', import.meta.url);
const JSON_PATH = new URL('../docs/items.json', import.meta.url);

// Header text (lowercased, letters/digits only) -> field name.
const COLUMNS = {
  itemname: 'name',
  type: 'type',
  productioncompany: 'company',
  patternname: 'pattern',
  productiondates: 'dates',
  avgsaleprice: 'price',
  cpmnoalpha: 'cpm',
  image: 'image',
  uvimage: 'uvImage',
};
const REQUIRED = { name: 'Item Name', type: 'Type' }; // field -> column title, for error messages
const NUMBER_FIELDS = ['price', 'cpm'];

// Minimal CSV parser: handles quoted fields, escaped quotes, CRLF and a BOM.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function cleanText(value = '') {
  const text = value.trim();
  return text === '' || text.toLowerCase() === 'n/a' ? null : text;
}

function cleanNumber(value = '') {
  const text = cleanText(value.replace(/[$,]/g, ''));
  const number = text === null ? NaN : Number(text);
  return Number.isNaN(number) ? null : number;
}

export function buildItems(csvText) {
  const [headerRow, ...dataRows] = parseCsv(csvText);
  const fieldAt = (headerRow ?? []).map(
    (h) => COLUMNS[h.toLowerCase().replace(/[^a-z0-9]/g, '')],
  );

  for (const [field, title] of Object.entries(REQUIRED)) {
    if (!fieldAt.includes(field)) {
      throw new Error(`CSV is missing the required "${title}" column`);
    }
  }

  return dataRows.map((cells, index) => {
    const item = { name: null, type: null, company: null, pattern: null, dates: null, price: null, cpm: null, image: null, uvImage: null };
    fieldAt.forEach((field, col) => {
      if (!field) return;
      item[field] = NUMBER_FIELDS.includes(field) ? cleanNumber(cells[col]) : cleanText(cells[col]);
    });
    for (const [field, title] of Object.entries(REQUIRED)) {
      if (!item[field]) throw new Error(`CSV row ${index + 2} has no ${title}`);
    }
    return item;
  });
}

// Only runs when called directly (not when imported by tests).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const items = buildItems(readFileSync(CSV_PATH, 'utf8'));
  writeFileSync(JSON_PATH, JSON.stringify(items, null, 2) + '\n');
  console.log(`Wrote ${items.length} items to docs/items.json`);
}
