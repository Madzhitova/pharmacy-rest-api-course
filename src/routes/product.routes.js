import { Router } from 'express';
import {
  getProduct,
  getProducts,
  patchProduct,
  postProduct,
  removeProduct,
} from '../controllers/product.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { parseIdParam } from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', parseIdParam('id'), getProduct);

router.post('/', requireAuth, requireRole('admin'), postProduct);
router.patch('/:id', requireAuth, requireRole('admin'), parseIdParam('id'), patchProduct);
router.delete('/:id', requireAuth, requireRole('admin'), parseIdParam('id'), removeProduct);

export default router;
