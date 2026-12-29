import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterItems, sortItems, summarize, uniqueValues, startYear, cardFields } from '../docs/lib.js';

const item = (fields) => ({
  name: 'Piece', type: 'Uranium', company: null, pattern: null,
  dates: null, price: null, cpm: null, image: null, ...fields,
});

const goblet = item({ name: 'Hazel Atlas Goblet', company: 'Hazel Atlas', pattern: 'Ribbed Optic', dates: '1930-1939', cpm: 27 });
const teacup = item({ name: 'Tea Cup', company: 'Federal Glass Company', pattern: 'Rope', dates: '1920-1929', cpm: 65 });
const shoe = item({ name: 'Vaseline Shoe', type: 'Vaseline', company: 'Fenton' });
const plate = item({ name: 'carnival plate', type: 'Carnival', cpm: 5 });
const items = [goblet, teacup, shoe, plate];

// --- filterItems ---

test('filterItems with no criteria returns everything', () => {
  assert.deepEqual(filterItems(items, {}), items);
});

test('filterItems search is case-insensitive and matches name, company and pattern', () => {
  assert.deepEqual(filterItems(items, { search: 'GOBLET' }), [goblet]);
  assert.deepEqual(filterItems(items, { search: 'federal' }), [teacup]);
  assert.deepEqual(filterItems(items, { search: 'rope' }), [teacup]);
});

test('filterItems search ignores surrounding spaces and handles missing fields', () => {
  assert.deepEqual(filterItems(items, { search: '  fenton ' }), [shoe]);
  assert.deepEqual(filterItems(items, { search: 'nothing matches this' }), []);
});

test('filterItems filters by type and treats "All" or empty as no filter', () => {
  assert.deepEqual(filterItems(items, { type: 'Carnival' }), [plate]);
  assert.equal(filterItems(items, { type: 'All' }).length, 4);
  assert.equal(filterItems(items, { type: '' }).length, 4);
});

test('filterItems combines search and type', () => {
  assert.deepEqual(filterItems(items, { search: 'plate', type: 'Carnival' }), [plate]);
  assert.deepEqual(filterItems(items, { search: 'plate', type: 'Uranium' }), []);
});

test('filterItems filters by company and treats "All" or empty as no filter', () => {
  assert.deepEqual(filterItems(items, { company: 'Fenton' }), [shoe]);
  assert.equal(filterItems(items, { company: 'All' }).length, 4);
  assert.equal(filterItems(items, { company: '' }).length, 4);
});

test('filterItems hides pieces with no company when a company is chosen', () => {
  assert.ok(!filterItems(items, { company: 'Hazel Atlas' }).includes(plate));
  assert.ok(filterItems(items, { company: 'All' }).includes(plate));
});

test('filterItems combines company with type and search', () => {
  assert.deepEqual(filterItems(items, { company: 'Hazel Atlas', type: 'Uranium' }), [goblet]);
  assert.deepEqual(filterItems(items, { company: 'Hazel Atlas', type: 'Vaseline' }), []);
  assert.deepEqual(filterItems(items, { company: 'Federal Glass Company', search: 'rope' }), [teacup]);
});

// --- sortItems ---

test('sortItems by name ignores case and does not change the original array', () => {
  const copy = [...items];
  const names = sortItems(items, 'name').map((i) => i.name);
  assert.deepEqual(names, ['carnival plate', 'Hazel Atlas Goblet', 'Tea Cup', 'Vaseline Shoe']);
  assert.deepEqual(items, copy);
});

test('sortItems by cpm sorts numbers, not text, and puts blanks last in both directions', () => {
  assert.deepEqual(sortItems(items, 'cpm').map((i) => i.cpm), [5, 27, 65, null]);
  assert.deepEqual(sortItems(items, 'cpm', 'desc').map((i) => i.cpm), [65, 27, 5, null]);
});

test('sortItems by year uses the first year of the date range, blanks last', () => {
  assert.deepEqual(sortItems(items, 'year').map((i) => i.name), [
    'Tea Cup', 'Hazel Atlas Goblet', 'carnival plate', 'Vaseline Shoe',
  ]);
});

test('sortItems by price sorts numbers, not text, and puts blanks last in both directions', () => {
  const cheap = item({ name: 'Cheap', price: 9 });
  const dear = item({ name: 'Dear', price: 100 });
  const unpriced = item({ name: 'Unpriced' });
  const list = [unpriced, dear, cheap];
  assert.deepEqual(sortItems(list, 'price').map((i) => i.name), ['Cheap', 'Dear', 'Unpriced']);
  assert.deepEqual(sortItems(list, 'price', 'desc').map((i) => i.name), ['Dear', 'Cheap', 'Unpriced']);
});

test('sortItems puts pieces with no value in name order, whichever direction is chosen', () => {
  const zebra = item({ name: 'Zebra dish' });
  const apple = item({ name: 'apple dish' });
  const mango = item({ name: 'Mango dish' });
  const priced = item({ name: 'Priced', price: 5 });
  const list = [zebra, priced, mango, apple];
  const expected = ['Priced', 'apple dish', 'Mango dish', 'Zebra dish'];
  assert.deepEqual(sortItems(list, 'price').map((i) => i.name), expected);
  assert.deepEqual(sortItems(list, 'price', 'desc').map((i) => i.name), expected);
});

test('sortItems puts pieces with equal values in name order, whichever direction is chosen', () => {
  const zebra = item({ name: 'Zebra dish', price: 20 });
  const apple = item({ name: 'apple dish', price: 20 });
  const cheap = item({ name: 'Cheap', price: 5 });
  const list = [zebra, cheap, apple];
  assert.deepEqual(sortItems(list, 'price').map((i) => i.name), ['Cheap', 'apple dish', 'Zebra dish']);
  assert.deepEqual(sortItems(list, 'price', 'desc').map((i) => i.name), ['apple dish', 'Zebra dish', 'Cheap']);
});

test('startYear reads the first four-digit year, or null', () => {
  assert.equal(startYear(item({ dates: '1935-1936' })), 1935);
  assert.equal(startYear(item({ dates: 'circa 1890s' })), 1890);
  assert.equal(startYear(item({ dates: null })), null);
});

// --- summarize / uniqueValues ---

test('summarize counts pieces by type and finds the highest CPM', () => {
  assert.deepEqual(summarize(items), {
    total: 4,
    byType: { Uranium: 2, Vaseline: 1, Carnival: 1 },
    highestCpm: { name: 'Tea Cup', cpm: 65 },
  });
});

test('summarize handles an empty list and no CPM readings', () => {
  assert.deepEqual(summarize([]), { total: 0, byType: {}, highestCpm: null });
  assert.equal(summarize([shoe]).highestCpm, null);
});

test('uniqueValues returns sorted distinct non-empty values', () => {
  assert.deepEqual(uniqueValues(items, 'type'), ['Carnival', 'Uranium', 'Vaseline']);
  assert.deepEqual(uniqueValues(items, 'company'), ['Federal Glass Company', 'Fenton', 'Hazel Atlas']);
});

// --- cardFields ---

test('cardFields lists only the details a piece has, with formatting', () => {
  assert.deepEqual(cardFields(goblet), [
    { label: 'Company', value: 'Hazel Atlas' },
    { label: 'Pattern', value: 'Ribbed Optic' },
    { label: 'Made', value: '1930-1939' },
    { label: 'CPM', value: '27' },
  ]);
});

test('cardFields formats the price as dollars and skips blanks', () => {
  assert.deepEqual(cardFields(item({ price: 12.5 })), [{ label: 'Avg sale price', value: '$12.50' }]);
  assert.deepEqual(cardFields(item({})), []);
});

// --- against the real data ---

test('real items.json: type counts add up and filtering by each type works', () => {
  const real = JSON.parse(readFileSync(new URL('../docs/items.json', import.meta.url), 'utf8'));
  const { total, byType } = summarize(real);
  assert.equal(total, real.length);
  assert.equal(Object.values(byType).reduce((a, b) => a + b, 0), real.length);
  for (const [type, count] of Object.entries(byType)) {
    assert.equal(filterItems(real, { type }).length, count);
  }
  const highestCpm = Math.max(...real.map((i) => i.cpm).filter((cpm) => cpm !== null));
  assert.equal(sortItems(real, 'cpm', 'desc')[0].cpm, highestCpm);
});
