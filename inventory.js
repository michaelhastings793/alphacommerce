(() => {
  'use strict';

  const STORAGE_KEY = 'alphacommerce.inventory.v1';
  const seed = {
    products: [
      { id: 'p-1001', name: 'Nova Headphones', sku: 'AUD-2048', price: 289, stock: 18, threshold: 8, category: 'Audio' },
      { id: 'p-1002', name: 'Slate Bottle', sku: 'LIF-0182', price: 49, stock: 4, threshold: 8, category: 'Lifestyle' },
      { id: 'p-1003', name: 'Summit Backpack', sku: 'ACC-1034', price: 139, stock: 32, threshold: 10, category: 'Accessories' },
      { id: 'p-1004', name: 'Luma Desk Lamp', sku: 'HOM-2041', price: 119, stock: 0, threshold: 5, category: 'Home' },
      { id: 'p-1005', name: 'Everyday Tote', sku: 'ACC-1206', price: 68, stock: 12, threshold: 6, category: 'Accessories' }
    ],
    returns: [
      { id: 'r-8142', customer: 'Jordan Lee', product: 'Nova Headphones', date: '2026-11-29', reason: 'Item arrived damaged', status: 'pending' },
      { id: 'r-8139', customer: 'Sam Rivera', product: 'Slate Bottle', date: '2026-11-27', reason: 'Different size than expected', status: 'pending' },
      { id: 'r-8127', customer: 'Taylor Kim', product: 'Summit Backpack', date: '2026-11-25', reason: 'Duplicate order', status: 'approved' }
    ]
  };

  const $ = (selector) => document.querySelector(selector);
  const rows = $('#inventory-rows');
  const returnList = $('#return-list');
  const dialog = $('#product-dialog');
  const form = $('#product-form');
  let state = loadState();
  let toastTimer;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.products) && Array.isArray(saved.returns)) return saved;
    } catch (error) {
      // Storage may be disabled or contain invalid data. Continue with demo records.
    }
    return JSON.parse(JSON.stringify(seed));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      announce('Changes are visible for this session, but browser storage is unavailable.');
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function stockState(product) {
    if (product.stock <= 0) return { label: 'Out of stock', className: 'badge-out' };
    if (product.stock <= product.threshold) return { label: 'Low stock', className: 'badge-low' };
    return { label: 'In stock', className: 'badge-ok' };
  }

  function renderProducts() {
    const query = $('#product-search').value.trim().toLowerCase();
    const filter = $('#stock-filter').value;
    const products = state.products.filter((product) => {
      const status = stockState(product);
      const matchesText = `${product.name} ${product.sku}`.toLowerCase().includes(query);
      const matchesFilter = filter === 'all' ||
        (filter === 'low' && status.label === 'Low stock') ||
        (filter === 'in-stock' && status.label === 'In stock') ||
        (filter === 'out' && status.label === 'Out of stock');
      return matchesText && matchesFilter;
    });

    rows.innerHTML = products.map((product) => {
      const status = stockState(product);
      return `<tr>
        <td><span class="product-name">${escapeHTML(product.name)}</span><span class="product-category">${escapeHTML(product.category || 'General')}</span></td>
        <td>${escapeHTML(product.sku)}</td>
        <td>$${Number(product.price).toFixed(2)}</td>
        <td><span class="stock-number">${Number(product.stock)}</span> <span class="product-category">Reorder at ${Number(product.threshold)}</span></td>
        <td><span class="badge ${status.className}">${status.label}</span></td>
        <td><button class="action-button" type="button" data-action="edit" data-id="${escapeHTML(product.id)}" aria-label="Edit ${escapeHTML(product.name)}">Edit</button></td>
      </tr>`;
    }).join('');

    $('#inventory-empty').hidden = products.length > 0;
    $('#metric-products').textContent = state.products.length.toLocaleString();
    $('#metric-units').textContent = state.products.reduce((sum, product) => sum + Number(product.stock || 0), 0).toLocaleString();
    $('#metric-low').textContent = state.products.filter((product) => product.stock <= product.threshold).length.toLocaleString();
    $('#metric-returns').textContent = state.returns.filter((item) => item.status === 'pending').length.toLocaleString();
  }

  function renderReturns() {
    returnList.innerHTML = state.returns.map((item) => {
      const pending = item.status === 'pending';
      return `<article class="return-card">
        <div class="return-top"><div><h3>${escapeHTML(item.product)}</h3><p>Request #${escapeHTML(item.id)} · ${escapeHTML(item.date)}</p></div><span class="return-status">${pending ? 'Needs review' : escapeHTML(item.status)}</span></div>
        <p>Customer: ${escapeHTML(item.customer)}</p><p class="return-reason">“${escapeHTML(item.reason)}”</p>
        ${pending ? `<div class="return-actions"><button class="button button-approve" type="button" data-action="approve" data-id="${escapeHTML(item.id)}">Approve return</button><button class="button button-reject" type="button" data-action="reject" data-id="${escapeHTML(item.id)}">Decline</button></div>` : ''}
      </article>`;
    }).join('');
    $('#returns-empty').hidden = state.returns.length > 0;
  }

  function render() {
    renderProducts();
    renderReturns();
  }

  function announce(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function openProduct(product) {
    form.reset();
    $('#form-error').hidden = true;
    $('#product-id').value = product ? product.id : '';
    $('#dialog-title').textContent = product ? 'Edit product' : 'Add product';
    if (product) {
      $('#product-name').value = product.name;
      $('#product-sku').value = product.sku;
      $('#product-price').value = product.price;
      $('#product-stock').value = product.stock;
      $('#product-threshold').value = product.threshold;
    }
    dialog.showModal();
    $('#product-name').focus();
  }

  $('#add-product').addEventListener('click', () => openProduct(null));
  $('#close-dialog').addEventListener('click', () => dialog.close());
  $('#cancel-dialog').addEventListener('click', () => dialog.close());
  $('#product-search').addEventListener('input', renderProducts);
  $('#stock-filter').addEventListener('change', renderProducts);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const id = String(formData.get('id') || '');
    const name = String(formData.get('name') || '').trim();
    const sku = String(formData.get('sku') || '').trim().toUpperCase();
    const price = Number(formData.get('price'));
    const stock = Number(formData.get('stock'));
    const threshold = Number(formData.get('threshold'));
    const error = $('#form-error');
    const duplicateSku = state.products.some((product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== id);

    if (!name || !sku || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || !Number.isInteger(threshold) || threshold < 0) {
      error.textContent = 'Enter a name, SKU, non-negative price, and whole-number stock values.';
      error.hidden = false;
      return;
    }
    if (duplicateSku) {
      error.textContent = 'That SKU is already in use. Choose a unique SKU.';
      error.hidden = false;
      return;
    }

    const existing = state.products.find((product) => product.id === id);
    const product = { id: existing ? existing.id : `p-${Date.now()}`, name, sku, price, stock, threshold, category: existing ? existing.category : 'General' };
    if (existing) state.products = state.products.map((item) => item.id === id ? product : item);
    else state.products.unshift(product);
    saveState();
    render();
    dialog.close();
    announce(existing ? 'Product updated.' : 'Product added.');
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === 'edit') {
      const product = state.products.find((item) => item.id === id);
      if (product) openProduct(product);
      return;
    }
    const request = state.returns.find((item) => item.id === id);
    if (!request || request.status !== 'pending') return;
    request.status = action === 'approve' ? 'approved' : 'declined';
    saveState();
    render();
    announce(action === 'approve' ? 'Return approved.' : 'Return declined.');
  });

  $('#export-csv').addEventListener('click', () => {
    const quote = (value) => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const lines = [['Product', 'SKU', 'Price USD', 'Quantity', 'Low-stock threshold', 'Status']];
    state.products.forEach((product) => lines.push([product.name, product.sku, Number(product.price).toFixed(2), product.stock, product.threshold, stockState(product).label]));
    const csv = lines.map((line) => line.map(quote).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'alphacommerce-inventory.csv';
    link.click();
    URL.revokeObjectURL(url);
    announce('Inventory CSV downloaded.');
  });

  render();
})();
