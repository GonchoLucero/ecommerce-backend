import { Router } from 'express';
import { ProductManager } from '../dao/mongo/productManager.mongo.js';
import { CartManager } from '../dao/mongo/cartManager.mongo.js';

const router = Router();
const pm = new ProductManager();
const cm = new CartManager();

// GET /products
router.get('/products', async (req, res) => {
  try {
    const { limit = 10, page = 1, query, sort } = req.query;
    const result = await pm.getProducts({ limit, page, query, sort });

    const baseUrl = `/products`;
    const buildLink = (p) => `${baseUrl}?page=${p}&limit=${limit}${query ? `&query=${query}` : ''}${sort ? `&sort=${sort}` : ''}`;

    res.render('products', {
      products: result.docs,
      totalPages: result.totalPages,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? buildLink(result.prevPage) : null,
      nextLink: result.hasNextPage ? buildLink(result.nextPage) : null
    });
  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
});

// GET /products/:pid
router.get('/products/:pid', async (req, res) => {
  try {
    const product = await pm.getProductById(req.params.pid);
    const productObj = product.toObject ? product.toObject() : product;
res.render('productDetail', { product: productObj });
  } catch (error) {
    res.status(404).render('error', { message: error.message });
  }
});

// GET /carts/:cid
router.get('/carts/:cid', async (req, res) => {
  try {
    const cart = await cm.getCartById(req.params.cid);
    const cartObj = cart.toObject();
res.render('cart', { cart: cartObj, products: cartObj.products });
  } catch (error) {
    res.status(404).render('error', { message: error.message });
  }
});

// GET /realtimeproducts
router.get('/realtimeproducts', async (req, res) => {
  try {
    const result = await pm.getProducts({});
    res.render('realTimeProducts', { products: result.docs });
  } catch (error) {
    res.status(500).render('error', { message: error.message });
  }
});

export default router;