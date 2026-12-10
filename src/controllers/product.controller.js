import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from '../services/product.service.js';

export async function getProducts(req, res, next) {
  try {
    const products = await listProducts(req.query);
    res.status(200).json({ data: products });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);
    res.status(200).json({ data: product });
  } catch (err) {
    next(err);
  }
}

export async function postProduct(req, res, next) {
  try {
    const product = await createProduct(req.body);
    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
}

export async function patchProduct(req, res, next) {
  try {
    const product = await updateProduct(req.params.id, req.body);
    res.status(200).json({ data: product });
  } catch (err) {
    next(err);
  }
}

export async function removeProduct(req, res, next) {
  try {
    const result = await deleteProduct(req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
