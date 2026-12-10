import { apiRequest } from './api.js';
import { escapeHtml, renderHeader } from './layout.js';

renderHeader('categories');

const grid = document.getElementById('categoriesGrid');

async function loadCategories() {
  try {
    const { data } = await apiRequest('/categories');
    grid.innerHTML = data
      .map(
        (cat) => `
        <article class="category-card">
          <h3>${escapeHtml(cat.name)}</h3>
          <p>${escapeHtml(cat.description)}</p>
          <div style="margin-top:auto; display:flex; align-items:center; justify-content:space-between; padding-top:10px;">
            <span style="font-size:13px; color:#5c6b7a;">Товаров: ${cat._count?.products ?? 0}</span>
            <a href="/catalog.html?categoryId=${cat.id}" class="btn btn-primary btn-sm">Открыть категорию</a>
          </div>
        </article>
      `
      )
      .join('');
  } catch (err) {
    grid.innerHTML = `<p style="color:#b91c1c;">${err.message}</p>`;
  }
}

loadCategories();
