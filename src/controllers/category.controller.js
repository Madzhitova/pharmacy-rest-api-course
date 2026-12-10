import { getCategoryById, listCategories } from '../services/category.service.js';

export async function getCategories(req, res, next) {
  try {
    const categories = await listCategories();
    res.status(200).json({ data: categories });
  } catch (err) {
    next(err);
  }
}

export async function getCategory(req, res, next) {
  try {
    const category = await getCategoryById(req.params.id);
    res.status(200).json({ data: category });
  } catch (err) {
    next(err);
  }
}
