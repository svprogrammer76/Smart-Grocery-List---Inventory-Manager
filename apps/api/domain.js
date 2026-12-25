const { randomUUID } = require('node:crypto');

const UNITS = ['PIECE', 'G', 'GRAM', 'KG', 'ML', 'L', 'TBSP', 'TSP', 'PACK'];
const day = 86400000;
function makeDemo() {
  const household = { id: 'home-demo', name: 'Sunday kitchen', members: [{ id: 'member-demo', name: 'Alex Morgan', email: 'alex@example.com', role: 'OWNER' }] };
  const items = [
    { id: 'itm-eggs', name: 'Free-range eggs', category: 'Dairy & eggs', defaultUnit: 'PIECE', preferredAisle: 'Dairy', barcode: '890100000001', targetQty: 12, lots: [{ id: 'lot-eggs', qty: 6, unit: 'PIECE', boughtAt: new Date().toISOString(), expiryAt: new Date(Date.now() + 5 * day).toISOString(), consumedQty: 0 }] },
    { id: 'itm-milk', name: 'Oat milk', category: 'Dairy & alternatives', defaultUnit: 'L', preferredAisle: 'Dairy', barcode: '890200000002', targetQty: 2, lots: [{ id: 'lot-milk', qty: 1, unit: 'L', boughtAt: new Date().toISOString(), expiryAt: new Date(Date.now() + 2 * day).toISOString(), consumedQty: 0 }] },
    { id: 'itm-avocado', name: 'Avocados', category: 'Produce', defaultUnit: 'PIECE', preferredAisle: 'Produce', barcode: null, targetQty: 4, lots: [{ id: 'lot-avocado', qty: 2, unit: 'PIECE', boughtAt: new Date().toISOString(), expiryAt: new Date(Date.now() + 7 * day).toISOString(), consumedQty: 0 }] },
    { id: 'itm-spinach', name: 'Baby spinach', category: 'Produce', defaultUnit: 'G', preferredAisle: 'Produce', barcode: null, targetQty: 200, lots: [{ id: 'lot-spinach', qty: 150, unit: 'G', boughtAt: new Date().toISOString(), expiryAt: new Date(Date.now() + 1 * day).toISOString(), consumedQty: 0 }] },
    { id: 'itm-rice', name: 'Jasmine rice', category: 'Pantry', defaultUnit: 'KG', preferredAisle: 'Dry goods', barcode: null, targetQty: 1, lots: [{ id: 'lot-rice', qty: 2, unit: 'KG', boughtAt: new Date().toISOString(), expiryAt: null, consumedQty: 0 }] },
    { id: 'itm-tomato', name: 'Cherry tomatoes', category: 'Produce', defaultUnit: 'G', preferredAisle: 'Produce', barcode: null, targetQty: 300, lots: [{ id: 'lot-tomato', qty: 120, unit: 'G', boughtAt: new Date().toISOString(), expiryAt: new Date(Date.now() + 3 * day).toISOString(), consumedQty: 0 }] }
  ];
  const list = { id: 'list-main', householdId: household.id, title: 'Weekend shop', createdAt: new Date().toISOString(), entries: [
    { id: 'entry-eggs', itemId: 'itm-eggs', customText: null, qty: 1, unit: 'PACK', checked: false, source: 'lowstock', neededBy: null },
    { id: 'entry-tomato', itemId: 'itm-tomato', customText: null, qty: 300, unit: 'G', checked: false, source: 'manual', neededBy: null },
    { id: 'entry-bread', itemId: null, customText: 'Sourdough loaf', qty: 1, unit: 'PIECE', checked: true, source: 'manual', neededBy: null }
  ] };
  return { household, items, lists: [list], recipes: [
    { id: 'recipe-rice-bowl', title: 'Green goddess rice bowl', description: 'A bright weeknight bowl with herby dressing and ripe avocado.', time: 25, emoji: '🥑', ingredients: [{ name: 'Jasmine rice', itemId: 'itm-rice', qty: 250, unit: 'G' }, { name: 'Avocados', itemId: 'itm-avocado', qty: 1, unit: 'PIECE' }, { name: 'Baby spinach', itemId: 'itm-spinach', qty: 75, unit: 'G' }, { name: 'Lemon', itemId: null, qty: 1, unit: 'PIECE' }] },
    { id: 'recipe-omelette', title: 'Spinach garden omelette', description: 'A fluffy, golden omelette filled with peppery greens.', time: 15, emoji: '🍳', ingredients: [{ name: 'Free-range eggs', itemId: 'itm-eggs', qty: 3, unit: 'PIECE' }, { name: 'Baby spinach', itemId: 'itm-spinach', qty: 40, unit: 'G' }, { name: 'Oat milk', itemId: 'itm-milk', qty: 30, unit: 'ML' }] },
    { id: 'recipe-tomato', title: 'Tomato avocado toast', description: 'Creamy avocado, juicy tomatoes and crunchy toast.', time: 10, emoji: '🍅', ingredients: [{ name: 'Avocados', itemId: 'itm-avocado', qty: 1, unit: 'PIECE' }, { name: 'Cherry tomatoes', itemId: 'itm-tomato', qty: 100, unit: 'G' }, { name: 'Sourdough loaf', itemId: null, qty: 2, unit: 'PIECE' }] }
  ], prices: [], notifications: [] };
}
function stockOf(item) { return item.lots.reduce((total, lot) => total + lot.qty - lot.consumedQty, 0); }
function overview(state) {
  const inventory = state.items.flatMap(item => item.lots.map(lot => ({ lotId: lot.id, itemId: item.id, itemName: item.name, category: item.category, qty: lot.qty - lot.consumedQty, unit: lot.unit, expiryAt: lot.expiryAt, aisle: item.preferredAisle })));
  return { items: inventory, summary: { itemCount: state.items.length, lowStock: state.items.filter(item => stockOf(item) <= item.targetQty).length, expiringSoon: inventory.filter(lot => lot.expiryAt && new Date(lot.expiryAt) < new Date(Date.now() + 4 * day) && new Date(lot.expiryAt) >= new Date()).length, listCount: state.lists[0]?.entries.filter(entry => !entry.checked).length || 0 } };
}
function suggestions(state) {
  const out = [];
  for (const item of state.items) {
    const stock = stockOf(item);
    if (stock <= item.targetQty) out.push({ itemId: item.id, name: item.name, reason: 'lowstock', qty: Math.max(1, Math.ceil(item.targetQty - stock)), unit: item.defaultUnit, aisle: item.preferredAisle });
    if (item.lots.some(lot => lot.expiryAt && new Date(lot.expiryAt) >= new Date() && new Date(lot.expiryAt) <= new Date(Date.now() + 3 * day))) out.push({ itemId: item.id, name: item.name, reason: 'expiry', qty: 1, unit: item.defaultUnit, aisle: item.preferredAisle });
  }
  return out;
}
function createItem(state, input) {
  if (typeof input.name !== 'string' || !input.name.trim()) throw Object.assign(new Error('Item name is required.'), { status: 400 });
  if (!UNITS.includes(input.defaultUnit || 'PIECE')) throw Object.assign(new Error('Choose a valid unit.'), { status: 400 });
  const item = { id: randomUUID(), name: input.name.trim(), category: input.category || 'Pantry', defaultUnit: input.defaultUnit || 'PIECE', preferredAisle: input.preferredAisle || input.category || 'Other', barcode: input.barcode || null, targetQty: Math.max(0, Number(input.targetQty) || 0), lots: [] };
  state.items.push(item);
  return item;
}
function addLot(state, itemId, input) {
  const item = state.items.find(candidate => candidate.id === itemId);
  if (!item) throw Object.assign(new Error('Item not found.'), { status: 404 });
  const qty = Number(input.qty);
  if (!Number.isFinite(qty) || qty <= 0) throw Object.assign(new Error('Quantity must be greater than zero.'), { status: 400 });
  const unit = input.unit || item.defaultUnit;
  if (!UNITS.includes(unit)) throw Object.assign(new Error('Choose a valid unit.'), { status: 400 });
  const lot = { id: randomUUID(), qty, unit, boughtAt: new Date().toISOString(), expiryAt: input.expiryAt ? new Date(input.expiryAt).toISOString() : null, consumedQty: 0, notes: input.notes || null };
  item.lots.push(lot);
  if (input.price != null && Number.isFinite(Number(input.price))) state.prices.push({ id: randomUUID(), itemId, store: input.store || null, price: Number(input.price), currency: 'INR', recordedAt: new Date().toISOString() });
  return lot;
}
function consume(state, lotId, amount) {
  const lot = state.items.flatMap(item => item.lots).find(candidate => candidate.id === lotId);
  if (!lot) throw Object.assign(new Error('Inventory lot not found.'), { status: 404 });
  const qty = Number(amount);
  if (!Number.isFinite(qty) || qty <= 0 || qty > lot.qty - lot.consumedQty) throw Object.assign(new Error('Quantity exceeds available stock.'), { status: 400 });
  lot.consumedQty += qty;
  return lot;
}
function addEntry(list, input) {
  if (!input.itemId && !(typeof input.customText === 'string' && input.customText.trim())) throw Object.assign(new Error('Choose an item or enter a name.'), { status: 400 });
  const qty = input.qty == null ? null : Number(input.qty);
  if (qty != null && (!Number.isFinite(qty) || qty <= 0)) throw Object.assign(new Error('Quantity must be greater than zero.'), { status: 400 });
  const entry = { id: randomUUID(), itemId: input.itemId || null, customText: input.customText?.trim() || null, qty, unit: input.unit || null, checked: false, source: input.source || 'manual', neededBy: input.neededBy || null };
  list.entries.push(entry);
  return entry;
}
function resolveEntry(state, entry) { return { ...entry, item: state.items.find(item => item.id === entry.itemId) || null }; }
module.exports = { UNITS, makeDemo, stockOf, overview, suggestions, createItem, addLot, consume, addEntry, resolveEntry };
