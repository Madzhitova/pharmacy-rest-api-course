import { createOrder, listUserOrders } from '../services/order.service.js';

export async function postOrder(req, res, next) {
  try {
    const order = await createOrder(req.user.id, req.body.items);
    res.status(201).json({ data: order });
  } catch (err) {
    next(err);
  }
}

export async function getOrders(req, res, next) {
  try {
    const orders = await listUserOrders(req.user.id);
    res.status(200).json({ data: orders });
  } catch (err) {
    next(err);
  }
}
