(() => {
  'use strict';

  const ACTIVITY_KEY = 'alphacommerce.customer.activity.v1';
  const CONSENT_KEY = 'alphacommerce.customer.personalization.v1';
  const products = [
    { id: 'nova-headphones', name: 'Nova Headphones', category: 'Audio', price: 289, detail: 'Wireless sound, all day long', emoji: '🎧', color: 'linear-gradient(145deg,#dce8ff,#b9ccfa)', tag: 'Bestseller' },
    { id: 'slate-bottle', name: 'Slate Bottle', category: 'Lifestyle', price: 49, detail: 'Smart hydration, made simple', emoji: '🥤', color: 'linear-gradient(145deg,#d9f3e9,#aee6d3)', tag: 'Popular' },
    { id: 'summit-backpack', name: 'Summit Backpack', category: 'Accessories', price: 139, detail: 'Ready for your next escape', emoji: '🎒', color: 'linear-gradient(145deg,#f9e4d7,#f2c4a4)', tag: 'Top rated' },
    { id: 'luma-lamp', name: 'Luma Desk Lamp', category: 'Home', price: 119, detail: 'A softer glow for late nights', emoji: '💡', color: 'linear-gradient(145deg,#eee2ff,#d3b9f4)', tag: 'Just in' },
    { id: 'everyday-tote', name: 'Everyday Tote', category: 'Accessories', price: 68, detail: 'Room for the little essentials', emoji: '👜', color: 'linear-gradient(145deg,#ffe9ef,#f4c4d2)', tag: 'Staff pick' },
    { id: 'wellness-kit', name: 'Wellness Kit', category: 'Wellness', price: 74, detail: 'A small reset for your routine', emoji: '🧴', color: 'linear-gradient(145deg,#e0f2d8,#bbdfac)', tag: 'Popular' },
    { id: 'studio-speaker', name: 'Studio Speaker', category: 'Audio', price: 159, detail: 'Room-filling sound, compact size', emoji: '🔊', color: 'linear-gradient(145deg,#dce7f3,#aebfd8)', tag: 'Good match' },
    { id: 'travel-mug', name: 'Travel Mug', category: 'Lifestyle', price: 36, detail: 'Your favorite drink on the go', emoji: '☕', color: 'linear-gradient(145deg,#fff0cf,#f2d28f)', tag: 'Good match' }
  ];
  const $ = (selector) => document.querySelector(selector);
  const grid = $('#product-grid');
  const chatPanel = $('#support-panel');
  let activity = loadActivity();
  let toastTimer;

  function loadActivity() {
    try {
      const value = JSON.parse(localStorage.getItem(ACTIVITY_KEY));
      if (value && Array.isArray(value.views) && Array.isArray(value.purchases)) return value;
    } catch (error) { /* Use an empty local history when storage is unavailable. */ }
    return { views: [], purchases: [] };
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function optedIn() {
    try { return localStorage.getItem(CONSENT_KEY) === 'true'; } catch (error) { return false; }
  }

  function persistActivity() {
    try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity)); } catch (error) { showToast('Browser storage is unavailable; activity was not saved.'); }
  }

  function rankedProducts() {
    if (!optedIn()) return products;
    const scores = new Map();
    activity.views.forEach((id) => { const item = products.find((product) => product.id === id); if (item) scores.set(item.category, (scores.get(item.category) || 0) + 1); });
    activity.purchases.forEach((id) => { const item = products.find((product) => product.id === id); if (item) scores.set(item.category, (scores.get(item.category) || 0) + 2); });
    const categoryScore = (category) => scores.get(category) || 0;
    return [...products].sort((a, b) => categoryScore(b.category) - categoryScore(a.category) || products.indexOf(a) - products.indexOf(b));
  }

  function renderProducts() {
    const personalized = optedIn() && (activity.views.length > 0 || activity.purchases.length > 0);
    $('#recommendation-caption').textContent = personalized
      ? 'Ranked using activity saved on this device.'
      : optedIn() ? 'Browse or mark a demo purchase to tune your picks.' : 'Popular picks to get you started. Turn on personalization to tailor them.';
    grid.innerHTML = rankedProducts().slice(0, 4).map((product, index) => `
      <article class="product-card">
        <div class="product-art" style="background:${product.color}"><span class="product-tag">${personalized && index === 0 ? 'Picked for you' : escapeHTML(product.tag)}</span><span class="product-emoji" aria-hidden="true">${product.emoji}</span></div>
        <div class="product-info"><p class="product-category">${escapeHTML(product.category)}</p><h3>${escapeHTML(product.name)}</h3><p class="product-detail">${escapeHTML(product.detail)}</p>
          <div class="product-bottom"><span class="product-price">$${product.price.toFixed(2)}</span><div class="product-actions"><button class="view-button" type="button" data-action="view" data-id="${escapeHTML(product.id)}">View</button><button class="buy-button" type="button" data-action="purchase" data-id="${escapeHTML(product.id)}">Bought</button></div></div>
        </div>
      </article>`).join('');
  }

  function updateConsentControl() {
    const enabled = optedIn();
    $('#personalization-toggle').checked = enabled;
    $('#personalization-state').textContent = enabled ? 'On' : 'Off';
  }

  function showToast(message) {
    let toast = $('.toast-message');
    if (!toast) { toast = document.createElement('div'); toast.className = 'toast-message'; toast.setAttribute('role', 'status'); document.body.append(toast); }
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    if (!optedIn()) { showToast('Turn on personalization to save activity on this device.'); return; }
    const { action, id } = button.dataset;
    if (!products.some((product) => product.id === id)) return;
    if (action === 'view') {
      activity.views = [...activity.views.filter((item) => item !== id), id].slice(-30);
      persistActivity(); renderProducts(); showToast('Product viewed. Your picks are updated.');
    } else if (action === 'purchase') {
      activity.purchases = [...activity.purchases.filter((item) => item !== id), id].slice(-30);
      persistActivity(); renderProducts(); showToast('Demo purchase added to your local history.');
    }
  });

  $('#personalization-toggle').addEventListener('change', (event) => {
    try { localStorage.setItem(CONSENT_KEY, String(event.target.checked)); } catch (error) { event.target.checked = false; showToast('Browser storage is unavailable.'); }
    updateConsentControl(); renderProducts();
    showToast(event.target.checked ? 'Personalized picks enabled on this device.' : 'Personalization turned off. Your saved history remains until cleared.');
  });

  $('#clear-activity').addEventListener('click', () => {
    activity = { views: [], purchases: [] };
    try { localStorage.removeItem(ACTIVITY_KEY); } catch (error) { /* State is still cleared for this page view. */ }
    renderProducts(); showToast('Local browsing and purchase history cleared.');
  });
  $('#refresh-recommendations').addEventListener('click', () => { renderProducts(); showToast('Recommendations refreshed.'); });

  function setChatOpen(open) {
    chatPanel.classList.toggle('open', open);
    chatPanel.setAttribute('aria-hidden', String(!open));
    chatPanel.inert = !open;
    if (open) $('#support-input').focus();
  }
  document.querySelectorAll('[data-open-support]').forEach((button) => button.addEventListener('click', () => setChatOpen(true)));
  $('#close-support').addEventListener('click', () => setChatOpen(false));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && chatPanel.classList.contains('open')) setChatOpen(false); });

  function answerFor(message) {
    const text = message.toLowerCase();
    if (/return|refund|exchange/.test(text)) return 'For this demo, return requests are handled by the store team. Open Inventory demo → Return requests to review sample cases. A real store should connect this chat to its returns API and published return policy.';
    if (/order|track|shipping|delivery/.test(text)) return 'I can’t access live order details in this demo. For an actual order, use your order confirmation or contact the store team with your order number.';
    if (/product|recommend|size|detail/.test(text)) return 'Tell us what you are shopping for and we can point you in the right direction. These sample recommendations use your locally saved browsing and purchase categories only when you opt in.';
    if (/person|human|agent|contact|support/.test(text)) return 'This demo has no live agent connection. In a production store, this is where we would show staffed support hours and a secure contact option.';
    if (/privacy|data|history|clear/.test(text)) return 'Personalization is optional. When enabled, this demo keeps viewed and marked-purchased product IDs in this browser only. Use “Clear activity” to remove them; no chat messages are saved.';
    return 'I can help with order tracking, returns, product questions, or privacy. This is an automated demo, so it cannot access real orders or connect to a live agent.';
  }

  function addBubble(text, type) {
    const bubble = document.createElement('p');
    bubble.className = `chat-bubble ${type}`;
    bubble.textContent = text;
    $('#chat-messages').append(bubble);
    bubble.scrollIntoView({ block: 'nearest' });
  }
  function sendMessage(message) {
    const clean = message.trim().slice(0, 300);
    if (!clean) return;
    addBubble(clean, 'customer');
    addBubble(answerFor(clean), 'agent');
  }
  $('#support-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#support-input');
    sendMessage(input.value);
    input.value = '';
    input.focus();
  });
  document.querySelectorAll('[data-prompt]').forEach((button) => button.addEventListener('click', () => sendMessage(button.dataset.prompt)));

  updateConsentControl();
  renderProducts();
})();
