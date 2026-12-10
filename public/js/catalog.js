import { apiRequest } from './api.js';
import {
  bindFallbacks,
  bindProductCardActions,
  renderHeader,
  renderProductCard,
} from './layout.js';

renderHeader('catalog');

const grid = document.getElementById('catalogGrid');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categoryFilter');

let catalogList = [];
bindProductCardActions(grid, () => catalogList);

async function loadCategories() {
  const params = new URLSearchParams(window.location.search);
  const preselectedCategory = params.get('categoryId') || '';
  const preselectedSearch = params.get('search') || '';

  if (preselectedSearch) {
    searchInput.value = preselectedSearch;
  }

  const { data } = await apiRequest('/categories');
  categorySelect.innerHTML =
    '<option value="">Все категории</option>' +
    data.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

  if (preselectedCategory) {
    categorySelect.value = preselectedCategory;
  }
}

async function loadProducts() {
  const query = new URLSearchParams();
  if (searchInput.value.trim()) query.set('search', searchInput.value.trim());
  if (categorySelect.value) query.set('categoryId', categorySelect.value);

  const qs = query.toString() ? `?${query.toString()}` : '';
  try {
    const { data } = await apiRequest(`/products${qs}`);
    catalogList = data;
    grid.innerHTML = data.length
      ? data.map(renderProductCard).join('')
      : '<p>По заданным параметрам препараты не найдены.</p>';
    bindFallbacks(grid);
  } catch (err) {
    grid.innerHTML = `<p style="color:#b91c1c;">${err.message}</p>`;
  }
}

searchInput.addEventListener('input', loadProducts);
categorySelect.addEventListener('change', loadProducts);

await loadCategories();
await loadProducts();
