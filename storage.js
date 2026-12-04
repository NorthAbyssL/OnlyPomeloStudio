(function () {
  const ORDERS_KEY = 'photoOrders';

  function ensureSeed() {}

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

  window.OrderStore = { ensureSeed, getAll, get, upsert, remove };
})();
