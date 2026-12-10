import { prisma } from '../config/prisma.js';

export async function createOrder(userId, items) {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Поле items должно быть непустым массивом');
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    let total = 0;
    const preparedItems = [];

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        const err = new Error('Каждый элемент заказа должен содержать корректные productId и quantity > 0');
        err.statusCode = 400;
        throw err;
      }

      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) {
        const err = new Error(`Товар с ID ${productId} не найден`);
        err.statusCode = 404;
        throw err;
      }

      if (product.stock < quantity) {
        const err = new Error(`Недостаточно остатков товара «${product.title}»`);
        err.statusCode = 400;
        throw err;
      }

      const unitPrice = Number(product.price);
      total += unitPrice * quantity;
      preparedItems.push({
        productId,
        quantity,
        unitPrice: unitPrice.toFixed(2),
      });

      await tx.product.update({
        where: { id: productId },
        data: { stock: { decrement: quantity } },
      });
    }

    return tx.order.create({
      data: {
        userId,
        totalAmount: total.toFixed(2),
        items: {
          create: preparedItems,
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: {
              select: { id: true, title: true, imageUrl: true },
            },
          },
        },
      },
    });
  });
}

export async function listUserOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          product: {
            select: { id: true, title: true, price: true },
          },
        },
      },
    },
  });
}
