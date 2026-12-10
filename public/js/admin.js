import { apiRequest, getStoredUser } from './api.js';
import { bindFallbacks, escapeAttr, escapeHtml, renderHeader } from './layout.js';

renderHeader('admin');

const user = getStoredUser();
const guardEl = document.getElementById('accessGuard');
const workspaceEl = document.getElementById('adminWorkspace');

if (!user || user.role !== 'admin') {
  guardEl.style.display = 'block';
  guardEl.textContent = 'Доступ запрещён (403): управлять товарами может только пользователь с ролью admin.';
} else {
  workspaceEl.style.display = 'block';
  initAdmin();
}

async function initAdmin() {
  const form = document.getElementById('productForm');
  const categorySelect = document.getElementById('categoryId');
  const tbody = document.getElementById('adminProductsTableBody');
  const msgEl = document.getElementById('adminMessage');
  const editingIdInput = document.getElementById('editingProductId');
  const formHeading = document.getElementById('formHeading');
  const cancelBtn = document.getElementById('cancelEditBtn');
  const imageFileInput = document.getElementById('imageFile');
  const imageUrlInput = document.getElementById('imageUrl');
  const photoPreviewEl = document.getElementById('adminPhotoPreview');

  let cachedProducts = [];

  function updatePreview(url) {
    delete photoPreviewEl.dataset.fallbackApplied;
    photoPreviewEl.src = url && url.trim() ? url.trim() : '/images/aspirin-cardio.jpg';
    bindFallbacks(photoPreviewEl.parentElement);
  }

  const { data: categories } = await apiRequest('/categories');
  categorySelect.innerHTML = categories
    .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
    .join('');

  imageUrlInput.addEventListener('input', () => {
    updatePreview(imageUrlInput.value);
  });

  imageFileInput.addEventListener('change', async () => {
    const file = imageFileInput.files?.[0];
    if (!file) return;

    msgEl.style.color = '#5c6b7a';
    msgEl.textContent = 'Загрузка фото...';

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest('/upload', {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            dataUrl: String(reader.result || ''),
          }),
        });
        imageUrlInput.value = res.imageUrl;
        updatePreview(res.imageUrl);
        msgEl.style.color = '#5c941e';
        msgEl.textContent = `Фото загружено: ${res.imageUrl}`;
      } catch (err) {
        msgEl.style.color = '#b91c1c';
        msgEl.textContent = err.message;
      }
    };
    reader.readAsDataURL(file);
  });

  function resetForm() {
    form.reset();
    editingIdInput.value = '';
    formHeading.textContent = 'Добавить товар';
    cancelBtn.style.display = 'none';
    updatePreview('/images/aspirin-cardio.jpg');
  }

  cancelBtn.addEventListener('click', resetForm);

  async function refreshTable() {
    const { data } = await apiRequest('/products');
    cachedProducts = data;
    tbody.innerHTML = data
      .map(
        (p) => `
        <tr>
          <td>${p.id}</td>
          <td><img src="${escapeAttr(p.imageUrl)}" alt="${escapeAttr(p.title)}" data-img-fallback="1" style="width:54px; height:40px; object-fit:contain; background:#fff; border:1px solid #e2e8f0; border-radius:6px;" /></td>
          <td>${escapeHtml(p.title)}</td>
          <td>${escapeHtml(p.category?.name || '')}</td>
          <td>${Number(p.price).toFixed(2)} ₸</td>
          <td>${p.stock}</td>
          <td>${p.isPopular ? 'Да' : 'Нет'}</td>
          <td>
            <div class="admin-actions-cell">
              <button type="button" class="btn btn-outline btn-sm" data-edit="${p.id}">Изменить</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete="${p.id}">Удалить</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');
    bindFallbacks(tbody);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgEl.textContent = '';

    const payload = {
      title: document.getElementById('title').value.trim(),
      sku: document.getElementById('sku').value.trim(),
      categoryId: Number(categorySelect.value),
      price: Number(document.getElementById('price').value),
      stock: Number(document.getElementById('stock').value),
      imageUrl: imageUrlInput.value.trim(),
      composition: document.getElementById('composition').value.trim(),
      indications: document.getElementById('indications').value.trim(),
      dosage: document.getElementById('dosage').value.trim(),
      contraindications: document.getElementById('contraindications').value.trim(),
      storage: document.getElementById('storage').value.trim(),
      isPopular: document.getElementById('isPopular').checked,
    };

    try {
      const editId = editingIdInput.value;
      if (editId) {
        await apiRequest(`/products/${editId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        msgEl.style.color = '#5c941e';
        msgEl.textContent = 'Товар успешно обновлён.';
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        msgEl.style.color = '#5c941e';
        msgEl.textContent = 'Товар успешно добавлен.';
      }
      resetForm();
      await refreshTable();
    } catch (err) {
      msgEl.style.color = '#b91c1c';
      msgEl.textContent = err.message;
    }
  });

  tbody.addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const id = Number(editBtn.dataset.edit);
      const prod = cachedProducts.find((item) => item.id === id);
      if (!prod) return;

      editingIdInput.value = String(prod.id);
      formHeading.textContent = `Редактирование товара #${prod.id}`;
      cancelBtn.style.display = 'inline-flex';

      document.getElementById('title').value = prod.title;
      document.getElementById('sku').value = prod.sku;
      categorySelect.value = String(prod.categoryId);
      document.getElementById('price').value = Number(prod.price);
      document.getElementById('stock').value = prod.stock;
      imageUrlInput.value = prod.imageUrl;
      updatePreview(prod.imageUrl);
      document.getElementById('composition').value = prod.composition;
      document.getElementById('indications').value = prod.indications;
      document.getElementById('dosage').value = prod.dosage;
      document.getElementById('contraindications').value = prod.contraindications;
      document.getElementById('storage').value = prod.storage;
      document.getElementById('isPopular').checked = Boolean(prod.isPopular);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      const id = Number(delBtn.dataset.delete);
      try {
        await apiRequest(`/products/${id}`, { method: 'DELETE' });
        msgEl.style.color = '#5c941e';
        msgEl.textContent = `Товар #${id} удалён.`;
        await refreshTable();
      } catch (err) {
        msgEl.style.color = '#b91c1c';
        msgEl.textContent = err.message;
      }
    }
  });

  bindFallbacks(document);
  await refreshTable();
}
