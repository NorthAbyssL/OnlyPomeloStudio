const grid = document.getElementById('calendarGrid');
const monthTitle = document.getElementById('monthTitle');
const orderCount = document.getElementById('orderCount');
const dialog = document.getElementById('orderDialog');
let current = new Date();
current = new Date(current.getFullYear(), current.getMonth(), 1);
let activeOrderId = null;
const editFields = {
  orderDate: 'editOrderDate', shootStart: 'editShootStart', shootEnd: 'editShootEnd',
  location: 'editLocation', duration: 'editDuration', people: 'editPeople', style: 'editStyle',
  fee: 'editFee', deposit: 'editDeposit', balance: 'editBalance', feeNote: 'editFeeNote', notes: 'editNotes'
};

OrderStore.ensureSeed();

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function openOrder(order) {
  activeOrderId = order.id;
  document.getElementById('dialogDate').textContent = new Date(`${order.orderDate}T00:00:00`).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  Object.entries(editFields).forEach(([key, id]) => { document.getElementById(id).value = order[key] || (key === 'style' || key === 'feeNote' ? '无' : ''); });
  dialog.showModal();
}

function makeChip(order) {
  const button = document.createElement('button');
  button.className = 'order-chip';
  button.type = 'button';
  const time = document.createElement('b');
  const location = document.createElement('span');
  const timeLabel = order.shootStart || order.shootEnd ? `${order.shootStart || '—'}–${order.shootEnd || '—'}` : '时间未定';
  time.textContent = `${timeLabel} · ${order.style || '拍摄'}`;
  location.textContent = `${order.location || '地点待定'} · ${order.people || '—'}人`;
  button.append(time, location);
  button.addEventListener('click', () => openOrder(order));
  return button;
}

function renderCalendar() {
  const orders = OrderStore.getAll();
  const year = current.getFullYear();
  const month = current.getMonth();
  monthTitle.textContent = current.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
  const monthOrders = orders.filter(order => {
    const date = new Date(`${order.orderDate}T00:00:00`);
    return date.getFullYear() === year && date.getMonth() === month;
  });
  orderCount.textContent = monthOrders.length;
  grid.innerHTML = '';
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - mondayOffset);
  const today = dateKey(new Date());

  for (let index = 0; index < 42; index++) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const key = dateKey(date);
    const cell = document.createElement('div');
    cell.className = `calendar-day${date.getMonth() !== month ? ' muted' : ''}${key === today ? ' today' : ''}`;
    const number = document.createElement('span');
    number.className = 'day-number';
    number.textContent = date.getDate();
    cell.appendChild(number);
    orders.filter(order => order.orderDate === key).sort((a,b) => (a.shootStart || '').localeCompare(b.shootStart || '')).forEach(order => cell.appendChild(makeChip(order)));
    grid.appendChild(cell);
  }
}

document.getElementById('prevMonth').addEventListener('click', () => { current.setMonth(current.getMonth() - 1); renderCalendar(); });
document.getElementById('nextMonth').addEventListener('click', () => { current.setMonth(current.getMonth() + 1); renderCalendar(); });
document.getElementById('todayBtn').addEventListener('click', () => { const now = new Date(); current = new Date(now.getFullYear(), now.getMonth(), 1); renderCalendar(); });
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
document.getElementById('saveOrder').addEventListener('click', () => {
  const existing = OrderStore.get(activeOrderId);
  if (!existing) return;
  const updated = { ...existing };
  Object.entries(editFields).forEach(([key, id]) => { updated[key] = document.getElementById(id).value; });
  if (!updated.orderDate) { document.getElementById('editOrderDate').focus(); return; }
  updated.style = updated.style || '无';
  updated.feeNote = updated.feeNote || '无';
  updated.updatedAt = new Date().toISOString();
  OrderStore.upsert(updated);
  dialog.close();
  current = new Date(`${updated.orderDate}T00:00:00`);
  current = new Date(current.getFullYear(), current.getMonth(), 1);
  renderCalendar();
});
document.getElementById('deleteOrder').addEventListener('click', () => {
  if (!activeOrderId || !confirm('确定要删除这条订单吗？此操作无法撤销。')) return;
  OrderStore.remove(activeOrderId);
  dialog.close();
  renderCalendar();
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
renderCalendar();
