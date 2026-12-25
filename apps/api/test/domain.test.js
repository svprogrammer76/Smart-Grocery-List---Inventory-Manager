const test = require('node:test');
const assert = require('node:assert/strict');
const d = require('../domain');

test('demo household is seeded with useful items, lots, recipes and list', () => {
  const state = d.makeDemo();
  assert.equal(state.household.members[0].role, 'OWNER');
  assert.equal(state.items.length, 6);
  assert.equal(state.lists[0].entries.length, 3);
  assert.equal(state.recipes.length, 3);
});

test('stock includes multiple lots and subtracts consumed quantities', () => {
  const state = d.makeDemo();
  const item = state.items[0];
  item.lots.push({ id:'another', qty:4, consumedQty:1, unit:'PIECE', expiryAt:null });
  item.lots[0].consumedQty = 2;
  assert.equal(d.stockOf(item), 7);
});

test('overview counts current low stock and expiring soon lots', () => {
  const overview = d.overview(d.makeDemo());
  assert.equal(overview.summary.itemCount, 6);
  assert.ok(overview.summary.lowStock > 0);
  assert.ok(overview.summary.expiringSoon > 0);
  assert.ok(overview.items.every(row => row.lotId && row.itemName));
});

test('suggestions include target replenishment and near expiry', () => {
  const state = d.makeDemo();
  const rows = d.suggestions(state);
  assert.ok(rows.some(row => row.itemId === 'itm-milk' && row.reason === 'lowstock'));
  assert.ok(rows.some(row => row.itemId === 'itm-spinach' && row.reason === 'expiry'));
});

test('item and lot creation validates units and stores optional price history', () => {
  const state = d.makeDemo();
  const item = d.createItem(state, { name:'Lemons', defaultUnit:'PIECE', category:'Produce', targetQty:3 });
  assert.equal(item.name, 'Lemons');
  const lot = d.addLot(state, item.id, { qty:5, unit:'PIECE', price:18, store:'Market' });
  assert.equal(d.stockOf(item), 5);
  assert.equal(state.prices.at(-1).price, 18);
  assert.equal(state.prices.at(-1).store, 'Market');
  assert.throws(() => d.addLot(state, item.id, {qty:-1}), /greater than zero/);
  assert.throws(() => d.createItem(state, {name:'Unknown', defaultUnit:'STICK'}), /valid unit/);
  assert.equal(d.consume(state, lot.id, 2).consumedQty, 2);
  assert.throws(() => d.consume(state, lot.id, 4), /exceeds available stock/);
});

test('grocery entries accept catalog and custom items with positive quantities', () => {
  const state = d.makeDemo();
  const list = state.lists[0];
  const catalog = d.addEntry(list, {itemId:'itm-eggs', qty:2, unit:'PACK'});
  const custom = d.addEntry(list, {customText:'Lemons', qty:3, unit:'PIECE'});
  assert.equal(d.resolveEntry(state, catalog).item.name, 'Free-range eggs');
  assert.equal(custom.customText, 'Lemons');
  assert.equal(custom.checked, false);
  assert.throws(() => d.addEntry(list, {qty:0}), /Choose an item/);
  assert.throws(() => d.addEntry(list, {customText:'Salt', qty:-1}), /greater than zero/);
});
