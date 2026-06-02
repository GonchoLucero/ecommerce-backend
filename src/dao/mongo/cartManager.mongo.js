import Cart from '../../models/cart.model.js';

export class CartManager {
  async createCart() {
    const cart = await Cart.create({ products: [] });
    return cart;
  }

  async getCartById(id) {
    const cart = await Cart.findById(id).populate('products.product');
    if (!cart) throw new Error('Carrito no encontrado');
    return cart;
  }

  async addProductToCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error('Carrito no encontrado');

    const productIndex = cart.products.findIndex(
      p => p.product.toString() === pid
    );

    if (productIndex >= 0) {
      cart.products[productIndex].quantity += 1;
    } else {
      cart.products.push({ product: pid, quantity: 1 });
    }

    await cart.save();
    return cart;
  }

  async removeProductFromCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error('Carrito no encontrado');

    cart.products = cart.products.filter(
      p => p.product.toString() !== pid
    );

    await cart.save();
    return cart;
  }

  async updateCart(cid, products) {
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products },
      { new: true }
    );
    if (!cart) throw new Error('Carrito no encontrado');
    return cart;
  }

  async updateProductQuantity(cid, pid, quantity) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error('Carrito no encontrado');

    const productIndex = cart.products.findIndex(
      p => p.product.toString() === pid
    );

    if (productIndex === -1) throw new Error('Producto no encontrado en el carrito');

    cart.products[productIndex].quantity = quantity;
    await cart.save();
    return cart;
  }

  async clearCart(cid) {
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products: [] },
      { new: true }
    );
    if (!cart) throw new Error('Carrito no encontrado');
    return cart;
  }
}