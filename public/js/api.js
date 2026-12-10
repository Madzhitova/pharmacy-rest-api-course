const TOKEN_KEY = 'pharmacy_jwt_token';
const USER_KEY = 'pharmacy_user_data';
const CART_KEY = 'pharmacy_cart_v1';
const SAVED_CARDS_PREFIX = 'pharmacy_saved_cards_user_';
const ORDERS_PREFIX = 'pharmacy_tracked_orders_user_';
const CITY_KEY = 'pharmacy_selected_city';

function getOwnerKey() {
  const user = getStoredUser();
  if (!user) return 'guest';
  return String(user.email || user.id || 'guest').trim().toLowerCase();
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getSelectedCity() {
  return localStorage.getItem(CITY_KEY) || 'Алматы';
}

export function setSelectedCity(city) {
  localStorage.setItem(CITY_KEY, city);
}

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent('cart-updated', { detail: items }));
}

export function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: Number(product.price),
      imageUrl: product.imageUrl,
      quantity: qty,
    });
  }
  saveCart(cart);
}

export function updateCartQty(productId, delta) {
  const cart = getCart()
    .map((item) => (item.id === productId ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
  saveCart(cart);
}

export function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.id !== productId));
}

export function clearCart() {
  saveCart([]);
}

export function getSavedCards() {
  const owner = getOwnerKey();
  if (owner === 'guest') return [];
  try {
    return JSON.parse(localStorage.getItem(`${SAVED_CARDS_PREFIX}${owner}`) || '[]');
  } catch {
    return [];
  }
}

export function saveCardBadge(cardInfo) {
  const owner = getOwnerKey();
  if (owner === 'guest') return;
  const cards = getSavedCards();
  const exists = cards.some((c) => c.last4 === cardInfo.last4 && c.brand === cardInfo.brand);
  if (!exists) {
    cards.unshift(cardInfo);
    localStorage.setItem(`${SAVED_CARDS_PREFIX}${owner}`, JSON.stringify(cards));
  }
}

export function getTrackedOrders() {
  const owner = getOwnerKey();
  if (owner === 'guest') return [];
  try {
    return JSON.parse(localStorage.getItem(`${ORDERS_PREFIX}${owner}`) || '[]');
  } catch {
    return [];
  }
}

export function saveTrackedOrder(order) {
  const owner = getOwnerKey();
  if (owner === 'guest') return;
  const orders = getTrackedOrders();
  orders.unshift(order);
  localStorage.setItem(`${ORDERS_PREFIX}${owner}`, JSON.stringify(orders));
}

export function advanceOrderStatus(orderNumber) {
  const owner = getOwnerKey();
  if (owner === 'guest') return [];
  const stages = ['Оплачен картой', 'Собирается в аптеке', 'В пути', 'Доставлен'];
  const orders = getTrackedOrders().map((ord) => {
    if (ord.orderNumber !== orderNumber) return ord;
    const idx = stages.indexOf(ord.status);
    const nextStatus = stages[(idx + 1) % stages.length];
    return {
      ...ord,
      status: nextStatus,
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    };
  });
  localStorage.setItem(`${ORDERS_PREFIX}${owner}`, JSON.stringify(orders));
  return orders;
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Ошибка запроса (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}
