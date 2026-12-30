import { cardFields, filterItems, sortItems, summarize, uniqueValues } from './lib.js';

const grid = document.getElementById('grid');
const message = document.getElementById('message');
const summaryBox = document.getElementById('summary');
const controls = document.getElementById('controls');
const searchInput = document.getElementById('search');
const typeSelect = document.getElementById('type');
const companySelect = document.getElementById('company');
const sortSelect = document.getElementById('sort');
const lightsButton = document.getElementById('lights');
lightsButton.addEventListener('click', () => {
  const lightsOff = document.body.classList.toggle('lights-off');
  lightsButton.textContent = lightsOff ? 'Lights: off' : 'Lights: on';
});
const detailsDialog = document.getElementById('details');
const detailsContent = document.getElementById('details-content');
const detailsClose = document.getElementById('details-close');
detailsClose.addEventListener('click', ()=> {
  detailsDialog.close();
});

const SORT_OPTIONS = [
  { label: 'Name (A–Z)', key: 'name', direction: 'asc' },
  { label: 'CPM (high to low)', key: 'cpm', direction: 'desc' },
  { label: 'CPM (low to high)', key: 'cpm', direction: 'asc' },
  { label: 'Oldest first', key: 'year', direction: 'asc' },
  { label: 'Newest first', key: 'year', direction: 'desc' },
  { label: 'Price (high to low)', key: 'price', direction: 'desc' },
  { label: 'Price (low to high)', key: 'price', direction: 'asc' },
];

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderPhoto(item) {
  if (!item.image) return element('div', 'photo', 'No photo yet');
  const img = element('img', 'photo');
  img.src = `images/${item.image}`;
  img.alt = item.name;
  img.loading = 'lazy';

  if (!item.uvImage) return img;
  const uvImg = element('img', 'photo uv');
  uvImg.src = `images/${item.uvImage}`;
  uvImg.alt = `${item.name} under black light`;
  uvImg.loading = 'lazy';

  const pair = element('div', 'photo-pair');
  pair.append(img, uvImg);
  return pair;
}


function renderDetails(item){
  const details = element('dl');
  for (const { label, value } of cardFields(item)) {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    details.append(row);
  }
  return details;
}

function renderDetailPhotos(item) {
  const photos = element('div', 'detail-photos');
  if (!item.image) {
    photos.append(element('div', 'photo', 'No photo yet'));
    return photos;
  }
  const img = element('img', 'photo');
  img.src = `images/${item.image}`;
  img.alt = item.name;
  photos.append(img);

  if (item.uvImage) {
    const uvImg = element('img', 'photo');
    uvImg.src = `images/${item.uvImage}`;
    uvImg.alt = `${item.name} under black light`;
    photos.append(uvImg);
  }
  return photos;
}

function showDetails(item) {
  const badge = element('span', 'badge', item.type);
  badge.dataset.type = item.type;

  detailsContent.replaceChildren(
    element('h2', '', item.name),
    badge,
    renderDetailPhotos(item),
    renderDetails(item),
  );
  detailsDialog.showModal();
}

function renderCard(item) {
  const card = element('article', 'card');
  card.dataset.type = item.type;

  const badge = element('span', 'badge', item.type);
  badge.dataset.type = item.type;

  const detailsButton = element('button', 'details');
  detailsButton.textContent = 'Details';
  detailsButton.type = 'button';

  detailsButton.addEventListener('click', () => {
    showDetails(item);
  });

  const details = renderDetails(item); 

  const body = element('div', 'card-body');
  body.append(element('h2', '', item.name), badge, details, detailsButton);
  const frame = element('div', 'photo-frame');
  frame.append(renderPhoto(item));
  card.append(frame, body);
  return card;
}

function renderSummary(items) {
  const { total, byType, highestCpm } = summarize(items);
  
  const clearButton = element('button', 'badge', `${total} pieces`);
  clearButton.dataset.action = 'clear';
  clearButton.type = 'button';
  const parts = [clearButton];

  for (const [type, count] of Object.entries(byType)) {
    const badge = element('button', 'badge', `${count} ${type}`);
    badge.dataset.type = type;
    badge.type = 'button';
    parts.push(badge);
  }
  summaryBox.replaceChildren(...parts);
}

function fillControls(items) {
  const types = ['All', ...uniqueValues(items, 'type')];
  const companies = ['All', ...uniqueValues(items, 'company')];
  typeSelect.replaceChildren(...types.map((type) => new Option(type === 'All' ? 'All types' : type, type)));
  sortSelect.replaceChildren(...SORT_OPTIONS.map((option, index) => new Option(option.label, index)));
  companySelect.replaceChildren(...companies.map((company) => new Option(company === 'All' ? 'All companies' : company, company)));
}

// Show the pieces that match the current search, type and sort choices.
function showMatches(items) {
  const { key, direction } = SORT_OPTIONS[sortSelect.value];
  const matches = sortItems(
    filterItems(items, { search: searchInput.value, type: typeSelect.value, company: companySelect.value }),
    key,
    direction,
  );
  grid.replaceChildren(...matches.map(renderCard));
  message.textContent = matches.length
    ? `Showing ${matches.length} of ${items.length} pieces`
    : 'No pieces match your search.';
}

async function main() {
  try {
    const response = await fetch('items.json');
    if (!response.ok) throw new Error(`items.json returned ${response.status}`);
    const items = await response.json();

    renderSummary(items);
    fillControls(items);
    controls.addEventListener('input', () => showMatches(items));
    summaryBox.addEventListener('click', (event) => {
      if (event.target.dataset.action === 'clear') {
        controls.reset();
        showMatches(items);
        return;
      }
      if (!event.target.dataset.type) return;
      typeSelect.value = event.target.dataset.type;
      showMatches(items);
    });
    controls.addEventListener('submit', (event) => event.preventDefault());
    showMatches(items);
  } catch (error) {
    message.textContent = 'Sorry, the collection could not be loaded.';
    console.error(error);
  }
}

main();
