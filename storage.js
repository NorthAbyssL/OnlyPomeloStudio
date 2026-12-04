(function () {
  const ORDERS_KEY = 'photoOrders';
  const SEEDED_KEY = 'photoOrdersSeededV1';
  const seedOrder = {
    id: 'sample-2026-12-15-1100',
    orderDate: '2026-12-15',
    shootStart: '11:00',
    shootEnd: '12:00',
    location: '丽思卡尔顿酒店',
    duration: '1',
    people: '1',
    style: '网红度假风',
    fee: '60',
    feeNote: '€50/小时 + €10 偏远地区',
    deposit: '100',
    balance: '60',
    notes: '',
    createdAt: '2026-12-04T20:00:00.000Z'
  };

  function ensureSeed() {
    if (localStorage.getItem(SEEDED_KEY)) return;
    if (!localStorage.getItem(ORDERS_KEY)) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify([seedOrder]));
    }
    localStorage.setItem(SEEDED_KEY, 'true');
  }

  function getAll() {
    ensureSeed();
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; }
    catch { return []; }
  }

  function get(id) { return getAll().find(order => order.id === id); }

  function upsert(order) {
    const orders = getAll();
    const index = orders.findIndex(item => item.id === order.id);
    if (index >= 0) orders[index] = order;
    else orders.push(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order;
  }

  function remove(id) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(getAll().filter(order => order.id !== id)));
  }

  window.OrderStore = { ensureSeed, getAll, get, upsert, remove, seedOrder };
})();
