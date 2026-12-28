// Small pure functions used by the page (and tested in tests/lib.test.js).

const SEARCH_FIELDS = ['name', 'type', 'company', 'pattern', 'dates'];

// The first four-digit year in the production dates ("1935-1936" -> 1935), or null.
export function startYear(item) {
  const match = (item.dates ?? '').match(/\d{4}/);
  return match ? Number(match[0]) : null;
}

// criteria: { search, type, company }. An empty search, or a type/company of "" / "All", means no filter.
export function filterItems(items, { search = '', type = '', company = '' } = {}) {
  const words = search.trim().toLowerCase();
  const wantedType = type === 'All' ? '' : type;
  const wantedCompany = company === 'All' ? '' : company;

  // pieces that dont match the filters or have null fields are dropped, instead of being shown 
  return items.filter((item) => {
    if (wantedType && item.type !== wantedType) return false;
    if (wantedCompany && item.company !== wantedCompany) return false;
    if (!words) return true;
    return SEARCH_FIELDS.some((field) => (item[field] ?? '').toLowerCase().includes(words));
  });
}

const SORT_VALUES = {
  name: (item) => item.name.toLowerCase(),
  cpm: (item) => item.cpm,
  price: (item) => item.price,
  year: startYear,
};

// Returns a new sorted array. Pieces with no value for the sort key always go last.
export function sortItems(items, key, direction = 'asc') {
  const valueOf = SORT_VALUES[key];
  const sign = direction === 'desc' ? -1 : 1;

  return [...items].sort((a, b) => {
    const x = valueOf(a);
    const y = valueOf(b);
    const name_a = a.name.toLowerCase();
    const name_b = b.name.toLowerCase();
    if (x === null && y === null) return name_a.localeCompare(name_b);
    if (x === null) return 1;
    if (y === null) return -1;

    const compVal = sign * (typeof x === 'string' ? x.localeCompare(y) : x - y);
    return compVal || name_a.localeCompare(name_b);
  });
}

// The details to show on a piece's card, as { label, value } pairs. Blank details are left out.
export function cardFields(item) {
  const fields = [
    ['Company', item.company],
    ['Pattern', item.pattern],
    ['Made', item.dates],
    ['Avg sale price', item.price === null ? null : `$${item.price.toFixed(2)}`],
    ['CPM', item.cpm === null ? null : String(item.cpm)],
  ];
  return fields
    .filter(([, value]) => value !== null)
    .map(([label, value]) => ({ label, value }));
}

export function summarize(items) {
  const byType = {};
  let highestCpm = null;

  for (const item of items) {
    byType[item.type] = (byType[item.type] ?? 0) + 1;
    if (item.cpm !== null && (highestCpm === null || item.cpm > highestCpm.cpm)) {
      highestCpm = { name: item.name, cpm: item.cpm };
    }
  }
  return { total: items.length, byType, highestCpm };
}

// Sorted distinct values of a field, for filling dropdowns.
export function uniqueValues(items, field) {
  const values = items.map((item) => item[field]).filter((value) => value !== null);
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}
