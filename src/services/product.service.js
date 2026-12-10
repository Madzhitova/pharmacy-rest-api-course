import { prisma } from '../config/prisma.js';

function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function notFound(message) {
  const err = new Error(message);
  err.statusCode = 404;
  return err;
}

function validateProductPayload(payload, isPartial = false) {
  const data = {};

  if (!isPartial || payload.title !== undefined) {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 2) {
      throw badRequest('Поле title обязательно и должно содержать минимум 2 символа');
    }
    data.title = payload.title.trim();
  }

  if (!isPartial || payload.sku !== undefined) {
    if (typeof payload.sku !== 'string' || payload.sku.trim().length < 2) {
      throw badRequest('Поле sku (артикул) обязательно');
    }
    data.sku = payload.sku.trim();
  }

  if (!isPartial || payload.price !== undefined) {
    const priceNum = Number(payload.price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      throw badRequest('Поле price должно быть положительным числом');
    }
    data.price = priceNum.toFixed(2);
  }

  if (!isPartial || payload.stock !== undefined) {
    const stockNum = Number(payload.stock);
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      throw badRequest('Поле stock должно быть целым числом >= 0');
    }
    data.stock = stockNum;
  }

  if (payload.isPopular !== undefined) {
    data.isPopular = Boolean(payload.isPopular);
  } else if (!isPartial) {
    data.isPopular = false;
  }

  if (!isPartial || payload.imageUrl !== undefined) {
    const img = typeof payload.imageUrl === 'string' ? payload.imageUrl.trim() : '';
    if (!img) {
      throw badRequest('Укажите путь или ссылку на фото товара (imageUrl)');
    }
    data.imageUrl = img;
  }

  const textFields = ['composition', 'indications', 'dosage', 'contraindications', 'storage'];
  for (const field of textFields) {
    if (!isPartial || payload[field] !== undefined) {
      if (typeof payload[field] !== 'string' || payload[field].trim().length < 3) {
        throw badRequest(`Поле ${field} обязательно для аптечной карточки товара`);
      }
      data[field] = payload[field].trim();
    }
  }

  if (!isPartial || payload.categoryId !== undefined) {
    const catId = Number(payload.categoryId);
    if (!Number.isInteger(catId) || catId <= 0) {
      throw badRequest('Поле categoryId должно быть положительным целым числом');
    }
    data.categoryId = catId;
  }

  return data;
}

export async function listProducts({ search, categoryId, popular } = {}) {
  const where = {};

  if (search && String(search).trim()) {
    where.title = {
      contains: String(search).trim(),
      mode: 'insensitive',
    };
  }

  if (categoryId !== undefined && categoryId !== '') {
    const parsedCat = Number(categoryId);
    if (!Number.isInteger(parsedCat) || parsedCat <= 0) {
      throw badRequest('Некорректный фильтр categoryId');
    }
    where.categoryId = parsedCat;
  }

  if (popular === 'true' || popular === true) {
    where.isPopular = true;
  }

  return prisma.product.findMany({
    where,
    orderBy: { id: 'asc' },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });
}

export async function getProductById(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
    },
  });
  if (!product) {
    throw notFound('Товар не найден');
  }
  return product;
}

export async function createProduct(payload) {
  const data = validateProductPayload(payload, false);

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    throw badRequest('Указанная категория не существует');
  }

  return prisma.product.create({
    data,
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });
}

export async function updateProduct(id, payload) {
  await getProductById(id);
  const data = validateProductPayload(payload, true);

  if (data.categoryId !== undefined) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw badRequest('Указанная категория не существует');
    }
  }

  return prisma.product.update({
    where: { id },
    data,
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });
}

export async function deleteProduct(id) {
  await getProductById(id);
  await prisma.product.delete({ where: { id } });
  return { deletedId: id };
}
