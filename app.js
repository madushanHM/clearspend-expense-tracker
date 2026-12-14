'use strict';

// ClearSpend: browser-only expense tracking, no accounts or server needed.
const STORAGE_KEY = 'clearspend-transactions-v1';
const CURRENCY_KEY = 'clearspend-display-currency-v1';
const SUPPORTED_CURRENCIES = ['USD', 'LKR', 'EUR', 'GBP', 'INR', 'SGD', 'AUD', 'CAD', 'JPY'];
function readCurrency() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return SUPPORTED_CURRENCIES.includes(saved) ? saved : 'USD';
  } catch { return 'USD'; }
}
let CURRENCY = readCurrency();
// Formatting only: currency selection never converts existing amounts.
let money = new Intl.NumberFormat('en-US', {style: 'currency', currency: CURRENCY});
const $ = (id) => document.getElementById(id);
const THEME_KEY = 'clearspend-theme-v1';
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('themeToggle').textContent = dark ? '☀️ Light mode' : '🌙 Dark mode';
  $('themeToggle').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  $('themeToggle').setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0b1220' : '#f5f7fb';
}
applyTheme(document.documentElement.dataset.theme);
$('currencySelect').value = CURRENCY;
$('currencySelect').addEventListener('change', () => {
  const next = $('currencySelect').value;
  if (!SUPPORTED_CURRENCIES.includes(next)) return;
  try { localStorage.setItem(CURRENCY_KEY, next); }
  catch { $('currencySelect').value = CURRENCY; alert('Unable to save currency preference.'); return; }
  CURRENCY = next;
  money = new Intl.NumberFormat('en-US', {style: 'currency', currency: CURRENCY});
  render();
});


function loadTransactions() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored.filter((t) => t && typeof t.id === 'string' &&
      typeof t.description === 'string' && Number.isFinite(t.amount) &&
      t.amount > 0 && ['income', 'expense'].includes(t.type) &&
      typeof t.category === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date));
  } catch {
    return [];
  }
}

let transactions = loadTransactions();
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
const sum = (items) => items.reduce((total, item) => total + item.amount, 0);

function renderSummary() {
  const income = sum(transactions.filter((t) => t.type === 'income'));
  const expenses = sum(transactions.filter((t) => t.type === 'expense'));
  $('income').textContent = money.format(income);
  $('expenses').textContent = money.format(expenses);
  $('balance').textContent = money.format(income - expenses);
}

function renderChart() {
  const totals = new Map();
  for (const t of transactions) {
    if (t.type === 'expense') totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
  }
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const chart = $('chart');
  chart.replaceChildren();
  if (!sorted.length) {
    const empty = document.createElement('p');
    empty.className = 'chart-empty';
    empty.textContent = 'Add an expense to see your breakdown.';
    chart.append(empty);
    return;
  }
  const largest = sorted[0][1];
  for (const [category, total] of sorted) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    const label = document.createElement('div');
    label.className = 'bar-label';
    const name = document.createElement('span');
    name.textContent = category;
    const value = document.createElement('strong');
    value.textContent = money.format(total);
    label.append(name, value);
    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${(total / largest) * 100}%`;
    track.append(fill);
    bar.append(label, track);
    chart.append(bar);
  }
}


// Custom categories are stored separately from transactions, preserving historical records.
const CATEGORY_KEY = 'clearspend-custom-categories-v1';
const defaultCategories = Array.from($('category').options, option => option.value);
function loadCustomCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(CATEGORY_KEY) || '[]');
    return Array.isArray(saved) ? [...new Set(saved.filter(v => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= 30 && !defaultCategories.some(d => d.toLowerCase() === v.toLowerCase())))] : [];
  } catch { return []; }
}
let customCategories = loadCustomCategories();
function refreshCategories(selected = $('category').value) {
  const available = [...defaultCategories, ...customCategories];
  // Keep old transaction categories selectable while editing, even if removed from the custom list.
  if (selected && !available.includes(selected)) available.push(selected);
  $('category').replaceChildren(...available.map(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    return option;
  }));
  $('category').value = available.includes(selected) ? selected : defaultCategories[0];
  const list = $('customCategoryList');
  list.replaceChildren();
  for (const name of customCategories) {
    const chip = document.createElement('span');
    chip.className = 'category-chip';
    const label = document.createElement('span');
    label.textContent = name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.title = 'Remove ' + name + ' from category options';
    remove.setAttribute('aria-label', remove.title);
    remove.addEventListener('click', () => {
      const next = customCategories.filter(item => item !== name);
      try { localStorage.setItem(CATEGORY_KEY, JSON.stringify(next)); }
      catch { $('categoryMessage').textContent = 'Could not save category changes.'; return; }
      customCategories = next;
      refreshCategories($('category').value === name ? defaultCategories[0] : $('category').value);
      $('categoryMessage').textContent = 'Category removed from choices. Existing transactions are unchanged.';
    });
    chip.append(label, remove);
    list.append(chip);
  }
}
$('categoryForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('newCategory').value.trim().replace(/\\s+/g, ' ');
  if (!name || name.length > 30) {
    $('categoryMessage').textContent = 'Use a category name up to 30 characters.';
    return;
  }
  if ([...defaultCategories, ...customCategories].some(v => v.toLowerCase() === name.toLowerCase())) {
    $('categoryMessage').textContent = 'That category already exists.';
    return;
  }
  const next = [...customCategories, name];
  try { localStorage.setItem(CATEGORY_KEY, JSON.stringify(next)); }
  catch { $('categoryMessage').textContent = 'Could not save the new category.'; return; }
  customCategories = next;
  refreshCategories(name);
  $('newCategory').value = '';
  $('categoryMessage').textContent = 'Category added. It is selected above.';
});
refreshCategories();

let editingId = null;
function resetTransactionForm() {
  editingId = null;
  $('transactionForm').reset();
  refreshCategories(defaultCategories[0]);
  $('date').value = new Date().toLocaleDateString('en-CA');
  $('transactionSubmit').textContent = '+ Add transaction';
  $('cancelEdit').hidden = true;
}
function startEditing(id) {
  const t = transactions.find(item => item.id === id);
  if (!t) return;
  editingId = id;
  $('description').value = t.description;
  $('amount').value = t.amount;
  $('type').value = t.type;
  refreshCategories(t.category);
  $('date').value = t.date;
  $('transactionSubmit').textContent = 'Save changes';
  $('cancelEdit').hidden = false;
  $('formMessage').textContent = 'Editing transaction — change the fields, then save.';
  renderTransactions();
  $('transactionForm').scrollIntoView({behavior:'smooth',block:'start'});
  $('description').focus({preventScroll:true});
}
$('cancelEdit').addEventListener('click', () => {
  resetTransactionForm();
  $('formMessage').textContent = 'Editing canceled.';
  renderTransactions();
});
function renderTransactions() {
  const query = $('search').value.trim().toLowerCase();
  const type = $('filter').value;
  const filtered = transactions.filter((t) =>
    (type === 'all' || t.type === type) &&
    (t.description.toLowerCase().includes(query) || t.category.toLowerCase().includes(query))
  ).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const body = $('transactionRows');
  body.replaceChildren();
  $('emptyState').hidden = filtered.length !== 0;
  for (const t of filtered) {
    const tr = document.createElement('tr');
    if (t.id === editingId) tr.className = 'editing-row';
    const description = document.createElement('td');
    description.textContent = t.description;
    const category = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = t.category;
    category.append(pill);
    const date = document.createElement('td');
    date.textContent = t.date;
    const amount = document.createElement('td');
    amount.className = t.type === 'income' ? 'money-income' : 'money-expense';
    amount.textContent = `${t.type === 'income' ? '+' : '−'}${money.format(t.amount)}`;
    const action = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.className = 'edit-transaction';
    edit.type = 'button';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', 'Edit ' + t.description);
    edit.addEventListener('click', () => startEditing(t.id));
    const button = document.createElement('button');
    button.className = 'delete';
    button.textContent = '×';
    button.type = 'button';
    button.title = `Delete ${t.description}`;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => {
      if (!confirm(`Delete "${t.description}"?`)) return;
      transactions = transactions.filter((item) => item.id !== t.id);
      if (editingId === t.id) resetTransactionForm();
      save();
      render();
    });
    actions.append(edit, button);
    action.append(actions);
    tr.append(description, category, date, amount, action);
    body.append(tr);
  }
}


function renderMonthlyChart() {
  const chart = $('monthlyChart');
  chart.replaceChildren();
  const now = new Date();
  const months = [];
  for (let offset = 5; offset >= 0; offset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const monthKey = monthDate.getFullYear() + '-' + String(monthDate.getMonth() + 1).padStart(2, '0');
    const spent = sum(transactions.filter(t => t.type === 'expense' && t.date.startsWith(monthKey)));
    months.push({label: monthDate.toLocaleDateString('en-US', {month: 'short'}), spent, key: monthKey});
  }
  const largest = Math.max(1, ...months.map(m => m.spent));
  for (const month of months) {
    const column = document.createElement('div');
    column.className = 'monthly-column';
    const value = document.createElement('span');
    value.className = 'monthly-value';
    value.textContent = money.format(month.spent);
    const track = document.createElement('div');
    track.className = 'monthly-track';
    const fill = document.createElement('div');
    fill.className = 'monthly-fill';
    fill.style.height = (month.spent / largest * 100) + '%';
    track.append(fill);
    const label = document.createElement('span');
    label.className = 'monthly-label';
    label.textContent = month.label;
    column.title = month.key + ': ' + money.format(month.spent);
    column.append(value, track, label);
    chart.append(column);
  }
}

function render() {
  renderSummary();
  renderChart();
  renderTransactions();
  renderBudget();
  renderMonthlyChart();
}

$('date').value = new Date().toLocaleDateString('en-CA');
$('transactionForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const description = $('description').value.trim();
  const amount = Number($('amount').value);
  const date = $('date').value;
  if (!description || !Number.isFinite(amount) || amount <= 0 || amount > 999999999 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    $('formMessage').textContent = 'Please enter a valid description, amount, and date.';
    return;
  }
  const previous = transactions.slice();
  if (editingId !== null) {
    const index = transactions.findIndex(t => t.id === editingId);
    if (index < 0) {
      resetTransactionForm();
      $('formMessage').textContent = 'Transaction not found. Please try again.';
      return;
    }
    transactions[index] = {...transactions[index], description, amount, date,
      type: $('type').value, category: $('category').value};
  } else {
    transactions.push({
      id: crypto.randomUUID(), description, amount, date,
      type: $('type').value, category: $('category').value,
      createdAt: Date.now()
    });
  }
  try {
    save();
  } catch {
    transactions = previous;
    $('formMessage').textContent = 'Could not save: browser storage may be full or disabled.';
    return;
  }
  const wasEditing = editingId !== null;
  resetTransactionForm();
  $('formMessage').textContent = wasEditing ? 'Transaction updated successfully.' : 'Transaction saved successfully.';
  render();
});
$('search').addEventListener('input', renderTransactions);
$('filter').addEventListener('change', renderTransactions);
$('exportBtn').addEventListener('click', () => {
  if (!transactions.length) {
    alert('Add a transaction before exporting.');
    return;
  }
  const csvCell = (value) => {
    const safe = String(value).replace(/^[\s]*[=+\-@]/, "'$&");
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [['Date', 'Description', 'Type', 'Category', 'Amount'],
    ...transactions.map((t) => [t.date, t.description, t.type, t.category, t.amount])];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clearspend-transactions.csv';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const BUDGET_KEY = 'clearspend-monthly-budget-v1';
function renderBudget() {
  let budget = 0;
  try { budget = Number(localStorage.getItem(BUDGET_KEY)) || 0; } catch {}
  const month = new Date().toLocaleDateString('en-CA').slice(0, 7);
  const spent = sum(transactions.filter(t => t.type === 'expense' && t.date.startsWith(month)));
  const status = $('budgetStatus');
  if (budget <= 0) {
    status.textContent = 'Set a monthly budget to track your progress.';
    $('budgetFill').style.width = '0%';
    $('budgetFill').classList.remove('over');
    return;
  }
  const percent = spent / budget * 100;
  status.textContent = money.format(spent) + ' of ' + money.format(budget) + ' spent — ' +
    (percent > 100 ? 'Over budget!' : percent >= 80 ? 'Approaching your limit.' : 'On track.');
  $('budgetFill').style.width = Math.min(100, percent) + '%';
  $('budgetFill').classList.toggle('over', percent > 100);
}
$('budgetForm').addEventListener('submit', event => {
  event.preventDefault();
  const amount = Number($('budgetAmount').value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 999999999) return;
  try { localStorage.setItem(BUDGET_KEY, String(amount)); renderBudget(); }
  catch { $('budgetStatus').textContent = 'Could not save budget in browser storage.'; }
});
try {
  const savedBudget = localStorage.getItem(BUDGET_KEY);
  if (savedBudget) $('budgetAmount').value = savedBudget;
} catch {}


/* Versioned, browser-only JSON backup and restore. */
$('backupBtn').addEventListener('click', () => {
  const budgetRaw = localStorage.getItem(BUDGET_KEY);
  const budget = budgetRaw === null ? null : Number(budgetRaw);
  const backup = {
    app: 'ClearSpend',
    version: 1,
    exportedAt: new Date().toISOString(),
    currency: CURRENCY,
    transactions,
    customCategories,
    monthlyBudget: Number.isFinite(budget) && budget > 0 ? budget : null
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'clearspend-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('backupMessage').textContent = 'Backup downloaded. Keep this file somewhere safe.';
});

function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      data.app !== 'ClearSpend' || data.version !== 1 ||
      !Array.isArray(data.transactions) || !Array.isArray(data.customCategories) ||
      !(data.monthlyBudget === null || (typeof data.monthlyBudget === 'number' &&
        Number.isFinite(data.monthlyBudget) && data.monthlyBudget > 0 && data.monthlyBudget <= 999999999))) {
    throw new Error('This is not a supported ClearSpend backup.');
  }
  if (data.transactions.length > 100000 || data.customCategories.length > 500) {
    throw new Error('Backup exceeds supported limits.');
  }
  const ids = new Set();
  const validTransactions = data.transactions.map(t => {
    if (!t || typeof t !== 'object' || Array.isArray(t) ||
        typeof t.id !== 'string' || !t.id || ids.has(t.id) ||
        typeof t.description !== 'string' || !t.description.trim() || t.description.length > 70 ||
        typeof t.category !== 'string' || !t.category.trim() || t.category.length > 100 ||
        !['income', 'expense'].includes(t.type) ||
        typeof t.amount !== 'number' || !Number.isFinite(t.amount) ||
        t.amount <= 0 || t.amount > 999999999 ||
        typeof t.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t.date) ||
        Number.isNaN(new Date(t.date + 'T00:00:00').getTime()) ||
        (t.createdAt !== undefined && (!Number.isFinite(t.createdAt) || t.createdAt < 0))) {
      throw new Error('The backup contains an invalid transaction.');
    }
    ids.add(t.id);
    return {id: t.id, description: t.description, amount: t.amount,
      date: t.date, type: t.type, category: t.category, createdAt: t.createdAt ?? 0};
  });
  const names = new Set(defaultCategories.map(x => x.toLowerCase()));
  const validCategories = data.customCategories.map(name => {
    if (typeof name !== 'string' || !name.trim() || name.trim() !== name ||
        name.length > 30 || names.has(name.toLowerCase())) {
      throw new Error('The backup contains an invalid or duplicate custom category.');
    }
    names.add(name.toLowerCase());
    return name;
  });
  // Older backups may omit currency; keep the current display preference in that case.
  if (data.currency !== undefined && !SUPPORTED_CURRENCIES.includes(data.currency)) {
    throw new Error('The backup contains an unsupported currency.');
  }
  return {transactions: validTransactions, customCategories: validCategories,
    monthlyBudget: data.monthlyBudget, currency: data.currency ?? CURRENCY};
}

$('restoreFile').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const message = $('backupMessage');
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('Choose a JSON backup smaller than 10 MB.');
    const parsed = JSON.parse(await file.text());
    const restored = validateBackup(parsed);
    const answer = confirm('Restore ' + restored.transactions.length + ' transactions and ' +
      restored.customCategories.length + ' custom categories? This REPLACES the current transactions, categories, budget, and display currency in this browser. Download a backup first if needed.');
    if (!answer) { message.textContent = 'Restore canceled. Nothing changed.'; return; }

    const keys = [STORAGE_KEY, CATEGORY_KEY, BUDGET_KEY, CURRENCY_KEY];
    const before = keys.map(key => localStorage.getItem(key));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(restored.transactions));
      localStorage.setItem(CATEGORY_KEY, JSON.stringify(restored.customCategories));
      if (restored.monthlyBudget === null) localStorage.removeItem(BUDGET_KEY);
      else localStorage.setItem(BUDGET_KEY, String(restored.monthlyBudget));
      localStorage.setItem(CURRENCY_KEY, restored.currency);
    } catch (error) {
      // Best-effort rollback so a storage failure doesn't leave a partial restore.
      keys.forEach((key, index) => {
        try { if (before[index] === null) localStorage.removeItem(key);
          else localStorage.setItem(key, before[index]); } catch {}
      });
      throw new Error('Browser storage could not save the restore. Existing data was kept where possible.');
    }
    transactions = restored.transactions;
    customCategories = restored.customCategories;
    CURRENCY = restored.currency;
    money = new Intl.NumberFormat('en-US', {style: 'currency', currency: CURRENCY});
    $('currencySelect').value = CURRENCY;
    resetTransactionForm();
    refreshCategories(defaultCategories[0]);
    $('budgetAmount').value = restored.monthlyBudget ?? '';
    $('search').value = '';
    $('filter').value = 'all';
    $('formMessage').textContent = '';
    render();
    message.textContent = 'Restore complete: ' + transactions.length + ' transactions loaded.';
  } catch (error) {
    message.textContent = error instanceof SyntaxError ? 'Invalid JSON file. Nothing was restored.' : error.message;
  } finally {
    event.target.value = '';
  }
});

render();
