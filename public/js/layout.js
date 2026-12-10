import {
  addToCart,
  advanceOrderStatus,
  apiRequest,
  clearAuthSession,
  clearCart,
  getCart,
  getSavedCards,
  getSelectedCity,
  getStoredUser,
  getTrackedOrders,
  removeFromCart,
  saveCardBadge,
  saveTrackedOrder,
  setAuthSession,
  setSelectedCity,
  updateCartQty,
} from './api.js';

const THEME_STORAGE_KEY = 'pharmaplus_theme_v1';

export function getTheme() {
  return localStorage.getItem(THEME_STORAGE_KEY) || 'light';
}

export function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  localStorage.setItem(THEME_STORAGE_KEY, normalized);
  document.documentElement.setAttribute('data-theme', normalized);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = normalized === 'dark' ? '☀' : '☾';
  }
}

function detectCardBrand(numberDigits) {
  if (numberDigits.startsWith('4')) return 'VISA';
  if (numberDigits.startsWith('5') || numberDigits.startsWith('2')) return 'MasterCard';
  return 'CARD';
}

function handleImgError(imgEl) {
  if (imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = '1';
  const isDark = getTheme() === 'dark';
  const bg = isDark ? '#18181b' : '#f8fafc';
  const box = isDark ? '#242428' : '#ffffff';
  const stroke = isDark ? '#52525b' : '#cbd5e1';
  const textFill = isDark ? '#a1a1aa' : '#64748b';
  imgEl.src =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180"><rect width="240" height="180" fill="${bg}"/><rect x="52" y="42" width="136" height="96" rx="10" fill="${box}" stroke="${stroke}" stroke-width="2"/><path d="M120 66v48M96 90h48" stroke="#76b82a" stroke-width="6" stroke-linecap="round"/><text x="120" y="158" font-family="Arial, sans-serif" font-size="11" fill="${textFill}" text-anchor="middle">Нет файла фото</text></svg>`
    );
}

function ensureModals() {
  if (!document.getElementById('authModalBackdrop')) {
    document.body.insertAdjacentHTML(
      'beforeend',
      `
      <div id="authModalBackdrop" class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal" style="max-width:440px;">
          <div class="modal-head">
            <h3 id="authModalTitle">Вход в аккаунт — PharmaPlus</h3>
            <button type="button" class="btn btn-outline btn-sm" id="closeAuthModal">✕</button>
          </div>
          <div style="display:flex; gap:8px; margin-bottom:14px;">
            <button type="button" class="btn btn-primary btn-sm" id="tabLogin">Вход</button>
            <button type="button" class="btn btn-outline btn-sm" id="tabRegister">Регистрация</button>
          </div>
          <form id="authForm" style="display:flex; flex-direction:column; gap:12px;">
            <div id="registerNameGroup" style="display:none;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Имя</label>
              <input type="text" id="authName" class="input" placeholder="Иван Иванов" />
            </div>
            <div>
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Email</label>
              <input type="email" id="authEmail" class="input" required placeholder="name@example.com" />
            </div>
            <div>
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Пароль</label>
              <input type="password" id="authPassword" class="input" required placeholder="••••••••" />
            </div>
            <p id="authError" style="margin:0; color:#b91c1c; font-size:13px;"></p>
            <button type="submit" class="btn btn-primary" id="authSubmitBtn">Войти</button>
          </form>
        </div>
      </div>
      `
    );

    let mode = 'login';
    const backdrop = document.getElementById('authModalBackdrop');
    const titleEl = document.getElementById('authModalTitle');
    const nameGroup = document.getElementById('registerNameGroup');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const submitBtn = document.getElementById('authSubmitBtn');
    const errorEl = document.getElementById('authError');
    const form = document.getElementById('authForm');

    function setMode(nextMode) {
      mode = nextMode;
      errorEl.textContent = '';
      if (mode === 'login') {
        titleEl.textContent = 'Вход в аккаунт — PharmaPlus';
        submitBtn.textContent = 'Войти';
        nameGroup.style.display = 'none';
        tabLogin.className = 'btn btn-primary btn-sm';
        tabRegister.className = 'btn btn-outline btn-sm';
      } else {
        titleEl.textContent = 'Регистрация — PharmaPlus';
        submitBtn.textContent = 'Зарегистрироваться';
        nameGroup.style.display = 'block';
        tabRegister.className = 'btn btn-primary btn-sm';
        tabLogin.className = 'btn btn-outline btn-sm';
      }
    }

    tabLogin.addEventListener('click', () => setMode('login'));
    tabRegister.addEventListener('click', () => setMode('register'));
    document.getElementById('closeAuthModal').addEventListener('click', () => backdrop.classList.remove('open'));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.textContent = '';
      const email = document.getElementById('authEmail').value.trim();
      const password = document.getElementById('authPassword').value;
      const name = document.getElementById('authName').value.trim();
      try {
        const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
        const body = mode === 'login' ? { email, password } : { email, password, name };
        const res = await apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body) });
        setAuthSession(res.token, res.user);
        backdrop.classList.remove('open');
        window.location.reload();
      } catch (err) {
        errorEl.textContent = err.message;
      }
    });
  }

  if (!document.getElementById('productModalBackdrop')) {
    document.body.insertAdjacentHTML(
      'beforeend',
      `
      <div id="productModalBackdrop" class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal">
          <div class="modal-head">
            <h3 id="modalProductTitle"></h3>
            <button type="button" class="btn btn-outline btn-sm" id="closeProductModal">✕</button>
          </div>
          <div id="modalProductContent"></div>
        </div>
      </div>
      `
    );
    const pBackdrop = document.getElementById('productModalBackdrop');
    document.getElementById('closeProductModal').addEventListener('click', () => pBackdrop.classList.remove('open'));
    pBackdrop.addEventListener('click', (e) => {
      if (e.target === pBackdrop) pBackdrop.classList.remove('open');
    });
  }

  if (!document.getElementById('cartModalBackdrop')) {
    document.body.insertAdjacentHTML(
      'beforeend',
      `
      <div id="cartModalBackdrop" class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal">
          <div class="modal-head">
            <h3>Корзина и оплата картой — PharmaPlus</h3>
            <button type="button" class="btn btn-outline btn-sm" id="closeCartModal">✕</button>
          </div>
          <div id="cartModalBody"></div>
        </div>
      </div>
      `
    );
    const cBackdrop = document.getElementById('cartModalBackdrop');
    document.getElementById('closeCartModal').addEventListener('click', () => cBackdrop.classList.remove('open'));
    cBackdrop.addEventListener('click', (e) => {
      if (e.target === cBackdrop) cBackdrop.classList.remove('open');
    });
  }
}

export function openAuthModal() {
  ensureModals();
  document.getElementById('authModalBackdrop').classList.add('open');
}

export function openCartModal() {
  ensureModals();
  renderCartModalContent();
  document.getElementById('cartModalBackdrop').classList.add('open');
}

function renderCartModalContent() {
  const body = document.getElementById('cartModalBody');
  const cart = getCart();
  const user = getStoredUser();
  const savedCards = getSavedCards();
  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  if (cart.length === 0) {
    body.innerHTML = `
      <p style="color:var(--muted);">Корзина пуста. Добавьте препараты из каталога или с главной страницы.</p>
      <a href="/catalog.html" class="btn btn-primary btn-sm">Перейти в каталог</a>
    `;
    return;
  }

  const itemsHtml = cart
    .map(
      (item) => `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid var(--border);">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${escapeAttr(item.imageUrl)}" alt="${escapeAttr(item.title)}" data-img-fallback="1" style="width:52px; height:40px; object-fit:contain; border:1px solid var(--border); border-radius:6px;" />
          <div>
            <div style="font-weight:600; font-size:14px;">${escapeHtml(item.title)}</div>
            <div style="font-size:13px; color:var(--muted);">${Number(item.price).toFixed(2)} ₸ × ${item.quantity}</div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" data-cart-dec="${item.id}">-</button>
          <span style="min-width:20px; text-align:center; font-weight:600;">${item.quantity}</span>
          <button type="button" class="btn btn-outline btn-sm" data-cart-inc="${item.id}">+</button>
          <button type="button" class="btn btn-danger btn-sm" data-cart-rem="${item.id}">✕</button>
        </div>
      </div>
    `
    )
    .join('');

  if (!user) {
    body.innerHTML = `
      <div>${itemsHtml}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin:14px 0; font-size:18px; font-weight:700;">
        <span>Итого:</span>
        <span>${total.toFixed(2)} ₸</span>
      </div>
      <div class="notice">
        Оформить заказ и оплатить покупку можно только после входа в аккаунт.
      </div>
      <button type="button" class="btn btn-primary" id="cartRequireLoginBtn">Войти в аккаунт для оформления заказа</button>
    `;

    body.querySelectorAll('[data-cart-inc]').forEach((btn) =>
      btn.addEventListener('click', () => {
        updateCartQty(Number(btn.dataset.cartInc), 1);
        renderCartModalContent();
      })
    );
    body.querySelectorAll('[data-cart-dec]').forEach((btn) =>
      btn.addEventListener('click', () => {
        updateCartQty(Number(btn.dataset.cartDec), -1);
        renderCartModalContent();
      })
    );
    body.querySelectorAll('[data-cart-rem]').forEach((btn) =>
      btn.addEventListener('click', () => {
        removeFromCart(Number(btn.dataset.cartRem));
        renderCartModalContent();
      })
    );
    document.getElementById('cartRequireLoginBtn').addEventListener('click', () => {
      document.getElementById('cartModalBackdrop').classList.remove('open');
      openAuthModal();
    });
    bindFallbacks(body);
    return;
  }

  const savedCardsHtml =
    savedCards.length > 0
      ? `
      <div style="margin-top:14px;">
        <div style="font-size:13px; font-weight:700; margin-bottom:8px;">Сохранённые карты:</div>
        <div style="display:flex; flex-direction:column; gap:8px;" id="savedCardsList">
          ${savedCards
            .map(
              (c, idx) => `
              <div class="saved-card-chip ${idx === 0 ? 'selected' : ''}" data-pick-card="${idx}">
                <div>
                  <strong>${escapeHtml(c.brand)} •••• ${escapeHtml(c.last4)}</strong>
                  <span style="color:var(--muted); font-size:12px; margin-left:8px;">Срок: ${escapeHtml(c.exp)}</span>
                </div>
                <span class="status-badge">Карта</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `
      : '';

  body.innerHTML = `
    <div>${itemsHtml}</div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin:14px 0; font-size:18px; font-weight:700;">
      <span>Итого к оплате:</span>
      <span>${total.toFixed(2)} ₸</span>
    </div>

    ${savedCardsHtml}

    <form id="cardCheckoutForm" style="margin-top:16px; border-top:1px solid var(--border); padding-top:16px; display:flex; flex-direction:column; gap:12px;">
      <div style="font-size:14px; font-weight:700;">Оплата банковской картой</div>
      <div class="form-grid">
        <div class="form-group">
          <label for="cardNumber">Номер карты</label>
          <input type="text" id="cardNumber" class="input" maxlength="19" placeholder="0000 0000 0000 0000" />
        </div>
        <div class="form-group">
          <label for="cardExp">Срок действия</label>
          <input type="text" id="cardExp" class="input" maxlength="5" placeholder="MM/YY" />
        </div>
        <div class="form-group">
          <label for="cardCvv">CVV</label>
          <input type="password" id="cardCvv" class="input" maxlength="4" placeholder="•••" />
        </div>
      </div>
      <label class="save-card-plate"><div><div style="font-weight:600; font-size:14px;">Сохранять карту</div><div style="font-size:12px; color:var(--muted);">Сохранить эту карту в вашем аккаунте для быстрой оплаты</div></div><input type="checkbox" id="saveCardCheckbox" checked /></label>
      <p id="checkoutError" style="margin:0; color:#b91c1c; font-size:13px;"></p>
      <button type="submit" class="btn btn-primary">Оплатить ${total.toFixed(2)} ₸ и оформить заказ</button>
    </form>
  `;

  bindFallbacks(body);

  body.querySelectorAll('[data-cart-inc]').forEach((btn) =>
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.cartInc), 1);
      renderCartModalContent();
    })
  );
  body.querySelectorAll('[data-cart-dec]').forEach((btn) =>
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.cartDec), -1);
      renderCartModalContent();
    })
  );
  body.querySelectorAll('[data-cart-rem]').forEach((btn) =>
    btn.addEventListener('click', () => {
      removeFromCart(Number(btn.dataset.cartRem));
      renderCartModalContent();
    })
  );

  let selectedCard = savedCards[0] || null;
  body.querySelectorAll('[data-pick-card]').forEach((chip) => {
    chip.addEventListener('click', () => {
      body.querySelectorAll('[data-pick-card]').forEach((el) => el.classList.remove('selected'));
      chip.classList.add('selected');
      selectedCard = savedCards[Number(chip.dataset.pickCard)];
    });
  });

  document.getElementById('cardCheckoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('checkoutError');
    errEl.textContent = '';

    const rawNum = document.getElementById('cardNumber').value.replace(/\D/g, '');
    const expVal = document.getElementById('cardExp').value.trim();
    const cvvVal = document.getElementById('cardCvv').value.replace(/\D/g, '');
    const shouldSave = document.getElementById('saveCardCheckbox').checked;

    let cardBadge = selectedCard;

    if (rawNum.length >= 12) {
      if (!/^\d{2}\/\d{2}$/.test(expVal) || cvvVal.length < 3) {
        errEl.textContent = 'Введите корректный срок (MM/YY) и CVV.';
        return;
      }
      cardBadge = {
        brand: detectCardBrand(rawNum),
        last4: rawNum.slice(-4),
        exp: expVal,
      };
      if (shouldSave) {
        saveCardBadge(cardBadge);
      }
    } else if (!cardBadge) {
      errEl.textContent = 'Введите номер карты или выберите сохранённую карту.';
      return;
    }

    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
    } catch {
      // Игнорируем ошибку синхронизации БД для локального трекинга
    }

    const orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      orderNumber,
      customerEmail: user.email,
      city: getSelectedCity(),
      totalAmount: total.toFixed(2),
      cardLabel: `${cardBadge.brand} •••• ${cardBadge.last4}`,
      status: 'Оплачен картой',
      createdAt: new Date().toLocaleString('ru-RU'),
      items: cart.map((i) => ({ title: i.title, quantity: i.quantity, price: i.price })),
    };

    saveTrackedOrder(newOrder);
    clearCart();
    document.getElementById('cartModalBackdrop').classList.remove('open');
    window.dispatchEvent(new CustomEvent('orders-updated'));
    window.location.href = '/orders.html';
  });
}

function renderFooter() {
  if (document.getElementById('siteFooter')) return;
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <footer id="siteFooter" class="site-footer">
      <div class="site-footer-inner">
        <div>
          <h4>PharmaPlus</h4>
          <p>Онлайн-каталог лекарственных средств, инструкции к препаратам и отслеживание заказов.</p>
        </div>
        <div>
          <h4>Контакты</h4>
          <p>Телефон: <a href="tel:+77757354444">+7 (775) 735-44-44</a></p>
          <p>Email: <a href="mailto:linamajitova@gmail.com">linamajitova@gmail.com</a></p>
          <p>Режим работы: круглосуточно, 24/7</p>
        </div>
        <div>
          <h4>Разделы</h4>
          <p><a href="/index.html">Главная</a></p>
          <p><a href="/catalog.html">Каталог товаров</a></p>
          <p><a href="/categories.html">Категории</a></p>
          <p><a href="/orders.html">Статус заказа</a></p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 PharmaPlus. Все права защищены.</span>
        <span>Перед применением лекарственных средств ознакомьтесь с инструкцией и проконсультируйтесь со специалистом.</span>
      </div>
    </footer>
    `
  );
}

export function renderHeader(activePage) {
  applyTheme(getTheme());
  ensureModals();
  const user = getStoredUser();
  const city = getSelectedCity();
  const cartCount = getCart().reduce((acc, i) => acc + i.quantity, 0);
  const currentTheme = getTheme();

  const headerHtml = `
    <div class="top-utility">
      <div class="top-utility-inner">
        <div class="utility-left">
          <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer;">
            <span>Ваш город:</span>
            <select id="citySelector" style="border:none; background:transparent; font-weight:600; cursor:pointer;">
              <option value="Алматы" ${city === 'Алматы' ? 'selected' : ''}>Алматы</option>
              <option value="Астана" ${city === 'Астана' ? 'selected' : ''}>Астана</option>
              <option value="Шымкент" ${city === 'Шымкент' ? 'selected' : ''}>Шымкент</option>
              <option value="Караганда" ${city === 'Караганда' ? 'selected' : ''}>Караганда</option>
            </select>
          </label>
          <a href="/index.html" class="utility-link ${activePage === 'home' ? 'active' : ''}">Главная</a>
          <a href="/catalog.html" class="utility-link ${activePage === 'catalog' ? 'active' : ''}">Каталог</a>
          <a href="/categories.html" class="utility-link ${activePage === 'categories' ? 'active' : ''}">Категории</a>
          <a href="/orders.html" class="utility-link promo ${activePage === 'orders' ? 'active' : ''}">Статус заказа</a>
          ${user?.role === 'admin' ? `<a href="/admin.html" class="utility-link ${activePage === 'admin' ? 'active' : ''}">Админ-панель</a>` : ''}
        </div>
        <div class="utility-right">
          <button type="button" class="theme-icon-btn" id="themeToggleBtn" aria-label="Сменить тему"></button>
          <span style="font-weight:700; color:#5c941e;">24/7</span>
          ${
            user
              ? `<span class="user-pill">${escapeHtml(user.name)} (${escapeHtml(user.role)})</span><button type="button" class="utility-link" id="logoutBtn">Выйти</button>`
              : `<button type="button" class="utility-link" id="openAuthBtn" style="font-weight:600;">Личный кабинет</button>`
          }
        </div>
      </div>
    </div>

    <header class="main-header">
      <div class="main-header-inner">
        <a href="/index.html" class="logo-box">
          <span class="logo-cross">+</span>
          <span>PharmaPlus</span>
        </a>

        <button type="button" class="catalog-trigger" id="megaMenuToggle">
          <span>☰</span>
          <span>Каталог товаров</span>
        </button>

        <form class="header-search" id="headerSearchForm">
          <input type="search" id="headerSearchInput" placeholder="Поиск лекарств и товаров" />
          <button type="submit">Поиск</button>
        </form>

        <div class="header-actions">
          <button type="button" class="cart-btn" id="openCartBtn">
            <span>Корзина</span>
            <span class="cart-badge" id="headerCartBadge">${cartCount}</span>
          </button>
        </div>
      </div>
    </header>

    <div class="mega-menu" id="megaMenu">
      <div class="mega-menu-inner" id="megaMenuContent">
        <div class="mega-categories" id="megaCategoriesList">Загрузка...</div>
        <div class="mega-subpanel" id="megaSubpanel">Выберите категорию слева</div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('afterbegin', headerHtml);
  renderFooter();

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    document.querySelectorAll('img[data-fallback-applied="1"]').forEach((img) => {
      delete img.dataset.fallbackApplied;
      handleImgError(img);
    });
  });

  document.getElementById('citySelector').addEventListener('change', (e) => {
    setSelectedCity(e.target.value);
  });

  const openAuth = document.getElementById('openAuthBtn');
  if (openAuth) openAuth.addEventListener('click', openAuthModal);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuthSession();
      window.location.href = '/index.html';
    });
  }

  document.getElementById('openCartBtn').addEventListener('click', openCartModal);

  window.addEventListener('cart-updated', (e) => {
    const count = (e.detail || []).reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('headerCartBadge');
    if (badge) badge.textContent = String(count);
  });

  document.getElementById('headerSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('headerSearchInput').value.trim();
    const url = q ? `/catalog.html?search=${encodeURIComponent(q)}` : '/catalog.html';
    window.location.href = url;
  });

  const megaMenu = document.getElementById('megaMenu');
  const toggleBtn = document.getElementById('megaMenuToggle');
  let menuLoaded = false;

  toggleBtn.addEventListener('click', async () => {
    const willOpen = !megaMenu.classList.contains('open');
    megaMenu.classList.toggle('open', willOpen);
    if (willOpen && !menuLoaded) {
      menuLoaded = true;
      await fillMegaMenu();
    }
  });

  document.addEventListener('click', (e) => {
    if (!megaMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      megaMenu.classList.remove('open');
    }
  });
}

async function fillMegaMenu() {
  const catListEl = document.getElementById('megaCategoriesList');
  const subpanelEl = document.getElementById('megaSubpanel');

  const extraSubsections = {
    cardiology: ['Антиагреганты и сосуды', 'Контроль давления', 'Сердечные комплексы'],
    analgesics: ['Обезболивающие таблетки', 'Жаропонижающие средства', 'От головной и мышечной боли'],
    vitamins: ['Витамин D3 и кальций', 'Омега-3 жирные кислоты', 'Иммунитет и тонус'],
    gastro: ['Ферменты для пищеварения', 'Сорбенты', 'Средства для микрофлоры'],
  };

  try {
    const { data: categories } = await apiRequest('/categories');
    if (!categories.length) {
      catListEl.innerHTML = '<div style="padding:12px;">Категорий нет</div>';
      return;
    }

    const renderSub = (cat) => {
      const subs = extraSubsections[cat.slug] || ['Все товары раздела', 'Популярные позиции', 'Инструкции к применению'];
      subpanelEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <h3 style="margin:0; font-size:18px;">${escapeHtml(cat.name)}</h3>
          <a href="/catalog.html?categoryId=${cat.id}" class="btn btn-primary btn-sm">Все товары категории</a>
        </div>
        <p style="margin:0; color:var(--muted); font-size:14px;">${escapeHtml(cat.description)}</p>
        <div class="mega-sublinks">
          ${subs
            .map(
              (label) =>
                `<a href="/catalog.html?categoryId=${cat.id}" class="mega-sublink">${escapeHtml(label)}</a>`
            )
            .join('')}
        </div>
      `;
    };

    catListEl.innerHTML = categories
      .map(
        (c, idx) => `
        <button type="button" class="mega-cat-item ${idx === 0 ? 'active' : ''}" data-mega-cat="${c.id}">
          <span>${escapeHtml(c.name)}</span>
          <span>›</span>
        </button>
      `
      )
      .join('');

    renderSub(categories[0]);

    catListEl.querySelectorAll('[data-mega-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        catListEl.querySelectorAll('[data-mega-cat]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const found = categories.find((c) => c.id === Number(btn.dataset.megaCat));
        if (found) renderSub(found);
      });
    });
  } catch (err) {
    catListEl.innerHTML = `<div style="padding:12px; color:#b91c1c;">${escapeHtml(err.message)}</div>`;
  }
}

export async function openProductDetails(productId) {
  ensureModals();
  const backdrop = document.getElementById('productModalBackdrop');
  const titleEl = document.getElementById('modalProductTitle');
  const contentEl = document.getElementById('modalProductContent');

  titleEl.textContent = 'Загрузка инструкции...';
  contentEl.innerHTML = '<p>Получаем данные препарата...</p>';
  backdrop.classList.add('open');

  try {
    const { data: p } = await apiRequest(`/products/${productId}`);
    titleEl.textContent = p.title;
    contentEl.innerHTML = `
      <div class="detail-top">
        <div class="detail-photo">
          <img src="${escapeAttr(p.imageUrl)}" alt="${escapeAttr(p.title)}" data-img-fallback="1" />
        </div>
        <div>
          <div class="product-category">${escapeHtml(p.category?.name || '')}</div>
          <p style="margin:8px 0; font-size:22px; font-weight:700;">${Number(p.price).toFixed(2)} ₸</p>
          <p style="margin:4px 0 12px; color:var(--muted); font-size:14px;">Артикул: ${escapeHtml(p.sku)} · В наличии: ${p.stock} шт.</p>
          <button type="button" class="btn btn-primary" id="modalAddToCartBtn">В корзину</button>
        </div>
      </div>
      <div class="instruction-block">
        <h4>Состав и форма выпуска</h4>
        <p>${escapeHtml(p.composition)}</p>
      </div>
      <div class="instruction-block">
        <h4>Показания к применению</h4>
        <p>${escapeHtml(p.indications)}</p>
      </div>
      <div class="instruction-block">
        <h4>Способ применения и дозировка</h4>
        <p>${escapeHtml(p.dosage)}</p>
      </div>
      <div class="instruction-block">
        <h4>Противопоказания</h4>
        <p>${escapeHtml(p.contraindications)}</p>
      </div>
      <div class="instruction-block">
        <h4>Условия хранения</h4>
        <p>${escapeHtml(p.storage)}</p>
      </div>
    `;

    bindFallbacks(contentEl);

    document.getElementById('modalAddToCartBtn').addEventListener('click', () => {
      addToCart(p, 1);
      openCartModal();
    });
  } catch (err) {
    contentEl.innerHTML = `<p style="color:#b91c1c;">${escapeHtml(err.message)}</p>`;
  }
}

export function renderProductCard(product) {
  return `
    <article class="product-card">
      <div class="product-media" data-open-product="${product.id}">
        <img src="${escapeAttr(product.imageUrl)}" alt="${escapeAttr(product.title)}" data-img-fallback="1" />
      </div>
      <div class="product-body">
        <div class="product-category">${escapeHtml(product.category?.name || 'Препарат')}</div>
        <h3 class="product-title" data-open-product="${product.id}">${escapeHtml(product.title)}</h3>
        <div class="product-footer">
          <span class="product-price">${Number(product.price).toFixed(2)} ₸</span>
          <button type="button" class="btn btn-outline btn-sm" data-open-product="${product.id}">Подробнее</button>
        </div>
        <div class="card-actions-row">
          <button type="button" class="btn btn-primary btn-sm" data-add-cart="${product.id}">В корзину</button>
        </div>
      </div>
    </article>
  `;
}

export function bindFallbacks(root = document) {
  root.querySelectorAll('img[data-img-fallback]').forEach((img) => {
    img.addEventListener('error', () => handleImgError(img), { once: true });
    if (img.complete && img.naturalWidth === 0) {
      handleImgError(img);
    }
  });
}

export function bindProductCardActions(container, productsGetter) {
  container.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-cart]');
    if (addBtn) {
      const id = Number(addBtn.dataset.addCart);
      const list = typeof productsGetter === 'function' ? productsGetter() : [];
      const prod = list.find((item) => item.id === id);
      if (prod) {
        addToCart(prod, 1);
        addBtn.textContent = 'Добавлено ✓';
        setTimeout(() => {
          addBtn.textContent = 'В корзину';
        }, 900);
      }
      return;
    }

    const trigger = e.target.closest('[data-open-product]');
    if (trigger) {
      const id = Number(trigger.dataset.openProduct);
      if (id) openProductDetails(id);
    }
  });
}

export function renderOrderTrackerSection(containerId = 'ordersTrackerContainer') {
  const host = document.getElementById(containerId);
  if (!host) return;

  const paint = () => {
    const orders = getTrackedOrders();
    if (!orders.length) {
      host.innerHTML = '<p style="color:var(--muted); margin:0;">Пока нет оформленных заказов. Добавьте товар в корзину, войдите в аккаунт и оплатите картой.</p>';
      return;
    }

    host.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${orders
          .map(
            (o) => `
            <div style="border:1px solid var(--border); border-radius:10px; padding:14px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                <div>
                  <strong>Заказ ${escapeHtml(o.orderNumber)}</strong> · <span style="color:var(--muted); font-size:13px;">${escapeHtml(o.createdAt)} (${escapeHtml(o.city)})</span>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="status-badge">${escapeHtml(o.status)}</span>
                  <button type="button" class="btn btn-outline btn-sm" data-advance-order="${escapeAttr(o.orderNumber)}">Следующий этап</button>
                </div>
              </div>
              <div style="margin-top:8px; font-size:13px; color:var(--muted);">
                Карта: <strong>${escapeHtml(o.cardLabel)}</strong> · Сумма: <strong>${escapeHtml(o.totalAmount)} ₸</strong>
              </div>
              <div style="margin-top:6px; font-size:13px;">
                ${o.items.map((it) => `${escapeHtml(it.title)} (${it.quantity} шт.)`).join(', ')}
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    `;

    host.querySelectorAll('[data-advance-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        advanceOrderStatus(btn.dataset.advanceOrder);
        paint();
      });
    });
  };

  paint();
  window.addEventListener('orders-updated', paint);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function escapeAttr(str) {
  return escapeHtml(str).replaceAll("'", '&#39;');
}



