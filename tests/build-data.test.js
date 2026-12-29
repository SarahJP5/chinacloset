import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseCsv, buildItems } from '../scripts/build-data.js';

const HEADER = 'Item Name,Type,Production Company,Pattern Name,Production Dates,Avg Sale Price,CPM ( no alpha ) ,Image,UV Image';

test('parseCsv splits rows and columns', () => {
  assert.deepEqual(parseCsv('a,b\nc,d\n'), [['a', 'b'], ['c', 'd']]);
});

test('parseCsv handles quoted commas, escaped quotes and CRLF', () => {
  const rows = parseCsv('a,"b, c","say ""hi"""\r\nd,e,f');
  assert.deepEqual(rows, [['a', 'b, c', 'say "hi"'], ['d', 'e', 'f']]);
});

test('parseCsv ignores a leading BOM and blank lines', () => {
  assert.deepEqual(parseCsv('\uFEFFa,b\n\nc,d\n'), [['a', 'b'], ['c', 'd']]);
});

test('buildItems maps columns to clean fields', () => {
  const csv = `${HEADER}\nHazel Atlas Goblet ,Uranium,Hazel Atlas,Ribbed Optic,1920-1929,$12.50,27,goblet.jpg,goblet-uv.jpg`;
  assert.deepEqual(buildItems(csv), [
    {
      name: 'Hazel Atlas Goblet',
      type: 'Uranium',
      company: 'Hazel Atlas',
      pattern: 'Ribbed Optic',
      dates: '1920-1929',
      price: 12.5,
      cpm: 27,
      image: 'goblet.jpg',
      uvImage: 'goblet-uv.jpg',
    },
  ]);
});

test('buildItems turns blanks and "n/a" into null', () => {
  const csv = `${HEADER}\nPlate,Carnival,,,,,n/a,,`;
  const [item] = buildItems(csv);
  assert.equal(item.company, null);
  assert.equal(item.price, null);
  assert.equal(item.cpm, null);
  assert.equal(item.image, null);
  assert.equal(item.uvImage, null);
});

test('buildItems works when the Image column is missing', () => {
  const csv = 'Item Name,Type\nPlate,Uranium';
  assert.equal(buildItems(csv)[0].image, null);
});

test('buildItems works when the UV Image column is missing or blank', () => {
  const noColumn = buildItems('Item Name,Type,Image\nPlate,Uranium,plate.jpg')[0];
  assert.equal(noColumn.image, 'plate.jpg');
  assert.equal(noColumn.uvImage, null);

  const blank = buildItems(`${HEADER}\nPlate,Uranium,,,,,,plate.jpg,`)[0];
  assert.equal(blank.image, 'plate.jpg');
  assert.equal(blank.uvImage, null);
});

test('buildItems skips fully blank rows', () => {
  const csv = `${HEADER}\nPlate,Uranium,,,,,,,\n,,,,,,,,\n`;
  assert.equal(buildItems(csv).length, 1);
});

test('buildItems throws if a required column is missing', () => {
  assert.throws(() => buildItems('Item Name,Company\nPlate,Fenton'), /Type/);
});

test('buildItems throws with the row number if a piece has no name', () => {
  const csv = `${HEADER}\nPlate,Uranium,,,,,,\n,Uranium,,,,,,`;
  assert.throws(() => buildItems(csv), /row 3/);
});

const realCsv = () => readFileSync(new URL('../data/collection.csv', import.meta.url), 'utf8');

test('the real collection.csv builds without errors', () => {
  const items = buildItems(realCsv());
  assert.ok(items.length > 0);
  for (const item of items) {
    assert.ok(item.name && item.type);
  }
});

test('every photo named in collection.csv exists in docs/images', () => {
  const missing = [];
  for (const item of buildItems(realCsv())) {
    for (const file of [item.image, item.uvImage]) {
      if (file && !existsSync(new URL(`../docs/images/${file}`, import.meta.url))) {
        missing.push(`${item.name}: ${file}`);
      }
    }
  }
  assert.deepEqual(missing, [], 'photo files not found in docs/images');
});

test('docs/items.json is up to date with collection.csv (run npm run build)', () => {
  const published = JSON.parse(readFileSync(new URL('../docs/items.json', import.meta.url), 'utf8'));
  assert.deepEqual(published, buildItems(realCsv()));
});
