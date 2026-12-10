import { apiRequest } from './api.js';
import {
  bindFallbacks,
  bindProductCardActions,
  renderHeader,
  renderProductCard,
} from './layout.js';

renderHeader('home');

const grid = document.getElementById('popularProductsGrid');
let popularList = [];

bindProductCardActions(grid, () => popularList);

async function init() {
  try {
    const res = await apiRequest('/products?popular=true');
    const list = Array.isArray(res) ? res : (res.data || []);
    popularList = list;
    grid.innerHTML = list.length
      ? list.map(renderProductCard).join('')
      : '<p>Популярные товары пока не добавлены.</p>';
    bindFallbacks(grid);
  } catch (err) {
    grid.innerHTML = `<p style="color:#b91c1c;">${err.message}</p>`;
  }
}

init();
