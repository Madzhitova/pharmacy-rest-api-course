import { prisma } from '../config/prisma.js';

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { id: 'asc' },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function getCategoryById(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { id: 'asc' },
      },
    },
  });
  if (!category) {
    const err = new Error('Категория не найдена');
    err.statusCode = 404;
    throw err;
  }
  return category;
}
