import { Router } from 'express';
import { getCategories, getCategory } from '../controllers/category.controller.js';
import { parseIdParam } from '../middleware/validate.middleware.js';

const router = Router();

router.get('/', getCategories);
router.get('/:id', parseIdParam('id'), getCategory);

export default router;
