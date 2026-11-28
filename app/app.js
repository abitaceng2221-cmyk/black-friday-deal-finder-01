// DealHound's behaviour: search, filters, sorting and the per-deal page.
// Everything on screen comes from data.js; the page never fetches anything
// from the network, so it works fully offline once its files are served.

import { DEALS, CATEGORIES, STORES, DISCOUNT_FILTERS, SORTS } from './data.js';

const grid = document.getElementById('deal-grid');
const countLine = document.getElementById('result-count');
const searchBox = document.getElementById('search');
const categoryBar = document.getElementById('category-filter');
const storeSelect = document.getElementById('store-filter');
const discountSelect = document.getElementById('discount-filter');
const sortSelect = document.getElementById('sort');
const detail = document.getElementById('deal-detail');
const listView = document.getElementById('list-view');

const state = { query: '', category: 'All', store: 'All stores', minDiscount: 0, sort: 'discount' };

// Filters can also start from the address bar, so a link can open the finder
// already narrowed down (for example ?store=Amazon+UK&discount=40).
function readAddressFilters() {
  const params = new URLSearchParams(window.location.search);
  const store = params.get('store');
  if (store && STORES.includes(store)) state.store = store;
  const discount = Number(params.get('discount'));
  if (DISCOUNT_FILTERS.some((f) => f.min === discount)) state.minDiscount = discount;
  const category = params.get('category');
  if (category && CATEGORIES.includes(category)) state.category = category;
  const sort = params.get('sort');
  if (sort && SORTS.some((s) => s.id === sort)) state.sort = sort;
  const q = params.get('q');
  if (q) { state.query = q; searchBox.value = q; }
}

readAddressFilters();

function money(deal) {
  const symbol = deal.currency === 'GBP' ? '\u00a3' : '$';
  return symbol + deal.price.toFixed(2);
}

function wasMoney(deal) {
  const symbol = deal.currency === 'GBP' ? '\u00a3' : '$';
  return symbol + deal.was.toFixed(2);
}

function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

function stars(rating) {
  const full = Math.round(rating);
  return '\u2605'.repeat(full) + '\u2606'.repeat(5 - full);
}

function cardHtml(deal) {
  const off = discountOf(deal);
  return '<article class="card">'
    + '<a class="card-photo" href="#/deal/' + deal.id + '" aria-label="' + escapeHtml(deal.name) + '">'
    + '<img src="' + deal.image + '" alt="' + escapeHtml(deal.name) + '" loading="lazy">'
    + '<span class="off-badge">-' + off + '%</span></a>'
    + '<div class="card-body">'
    + '<div class="card-top"><span class="store-tag">' + deal.store + '</span>'
    + '<span class="signal signal-' + deal.signal.toLowerCase().replace(/ /g, '-') + '">' + deal.signal + '</span></div>'
    + '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.name) + '</a></h3>'
    + '<p class="rating">' + stars(deal.rating) + ' ' + deal.rating.toFixed(1)
    + ' <span>(' + deal.ratingCount + ' ratings)</span></p>'
    + '<p class="price-row"><span class="price">' + money(deal) + '</span>'
    + '<span class="was">' + wasMoney(deal) + '</span>'
    + '<span class="save">Save ' + money({ ...deal, price: deal.was - deal.price }) + '</span></p>'
    + '<p class="checked">Checked ' + deal.checked + ' \u00b7 ' + deal.source + '</p>'
    + '<a class="buy" href="' + deal.link + '" target="_blank" rel="noopener">View deal at ' + deal.store + ' \u2197</a>'
    + '</div></article>';
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((deal) => {
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All stores' && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (q && !(deal.name + ' ' + deal.category + ' ' + deal.store).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    'discount': (a, b) => discountOf(b) - discountOf(a),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    'rating': (a, b) => b.rating - a.rating,
  }[state.sort];
  return list.sort(by);
}

function renderList() {
  const list = visibleDeals();
  grid.innerHTML = list.map(cardHtml).join('');
  countLine.textContent = list.length + (list.length === 1 ? ' deal' : ' deals')
    + ' \u00b7 ' + DEALS.length + ' checked for Black Friday 2026';
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    detail.innerHTML = '<p class="empty">No deal with that name here. <a href="#/">Back to all deals</a>.</p>';
    return;
  }
  const off = discountOf(deal);
  detail.innerHTML = '<p class="back"><a href="#/">&larr; All deals</a></p>'
    + '<article class="detail-card">'
    + '<img src="' + deal.image + '" alt="' + escapeHtml(deal.name) + '">'
    + '<div><div class="card-top"><span class="store-tag">' + deal.store + '</span>'
    + '<span class="signal signal-' + deal.signal.toLowerCase().replace(/ /g, '-') + '">' + deal.signal + '</span></div>'
    + '<h2>' + escapeHtml(deal.name) + '</h2>'
    + '<p class="rating big">' + stars(deal.rating) + ' ' + deal.rating.toFixed(1)
    + ' <span>(' + deal.ratingCount + ' ratings \u00b7 ' + deal.ratingSource + ')</span></p>'
    + '<p class="price-row big"><span class="price">' + money(deal) + '</span>'
    + '<span class="was">' + wasMoney(deal) + '</span>'
    + '<span class="save">-' + off + '% \u00b7 Save ' + money({ ...deal, price: deal.was - deal.price }) + '</span></p>'
    + '<p class="signal-note"><strong>Why it is a real deal:</strong> ' + deal.signalNote + '</p>'
    + '<dl class="facts">'
    + '<div><dt>Store</dt><dd>' + deal.store + '</dd></div>'
    + '<div><dt>Seller</dt><dd>' + deal.seller + '</dd></div>'
    + '<div><dt>Category</dt><dd>' + deal.category + '</dd></div>'
    + '<div><dt>Price checked</dt><dd>' + deal.checked + '</dd></div>'
    + '<div><dt>Price source</dt><dd>' + deal.source + '</dd></div>'
    + '</dl>'
    + '<a class="buy big" href="' + deal.link + '" target="_blank" rel="noopener">View deal at ' + deal.store + ' \u2197</a>'
    + '<p class="fineprint">Prices move fast in a sale. Check the store\u2019s page before you buy; the price there is the final word.</p>'
    + '</div></article>';
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    listView.hidden = true;
    detail.hidden = false;
    renderDetail(match[1]);
    window.scrollTo(0, 0);
  } else {
    detail.hidden = true;
    listView.hidden = false;
    renderList();
  }
}

function buildFilters() {
  categoryBar.innerHTML = CATEGORIES.map((c) =>
    '<button type="button" data-category="' + c + '"' + (c === state.category ? ' aria-pressed="true" class="active"' : '') + '>' + c + '</button>'
  ).join('');
  storeSelect.innerHTML = STORES.map((s) => '<option' + (s === state.store ? ' selected' : '') + '>' + s + '</option>').join('');
  discountSelect.innerHTML = DISCOUNT_FILTERS.map((f, i) =>
    '<option value="' + f.min + '"' + (f.min === state.minDiscount ? ' selected' : '') + '>' + f.label + '</option>'
  ).join('');
  sortSelect.innerHTML = SORTS.map((s) =>
    '<option value="' + s.id + '"' + (s.id === state.sort ? ' selected' : '') + '>' + s.label + '</option>'
  ).join('');
}

categoryBar.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  buildFilters();
  renderList();
});
searchBox.addEventListener('input', () => { state.query = searchBox.value; renderList(); });
storeSelect.addEventListener('change', () => { state.store = storeSelect.value; renderList(); });
discountSelect.addEventListener('change', () => { state.minDiscount = Number(discountSelect.value); renderList(); });
sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; renderList(); });
window.addEventListener('hashchange', route);

buildFilters();
route();
