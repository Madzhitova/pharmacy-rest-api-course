import { Router } from 'express';
import { getOrders, postOrder } from '../controllers/order.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, getOrders);
router.post('/', requireAuth, postOrder);

export default router;
