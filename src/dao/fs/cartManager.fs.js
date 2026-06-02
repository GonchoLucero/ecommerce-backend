import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const filePath = join(__dirname, 'carts.json');

export class CartManagerFS {
  constructor() {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([]));
    }
  }

  async getCarts() {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  }

  async createCart() {
    const carts = await this.getCarts();
    const newId = carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1;
    const newCart = { id: newId, products: [] };
    carts.push(newCart);
    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.getCarts();
    const cart = carts.find(c => c.id === id);
    if (!cart) throw new Error('Carrito no encontrado');
    return cart;
  }

  async addProductToCart(cid, pid) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cid);
    if (cartIndex === -1) throw new Error('Carrito no encontrado');

    const productIndex = carts[cartIndex].products.findIndex(p => p.product === pid);

    if (productIndex >= 0) {
      carts[cartIndex].products[productIndex].quantity += 1;
    } else {
      carts[cartIndex].products.push({ product: pid, quantity: 1 });
    }

    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return carts[cartIndex];
  }

  async removeProductFromCart(cid, pid) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cid);
    if (cartIndex === -1) throw new Error('Carrito no encontrado');

    carts[cartIndex].products = carts[cartIndex].products.filter(
      p => p.product !== pid
    );

    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return carts[cartIndex];
  }

  async updateCart(cid, products) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cid);
    if (cartIndex === -1) throw new Error('Carrito no encontrado');

    carts[cartIndex].products = products;
    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return carts[cartIndex];
  }

  async updateProductQuantity(cid, pid, quantity) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cid);
    if (cartIndex === -1) throw new Error('Carrito no encontrado');

    const productIndex = carts[cartIndex].products.findIndex(p => p.product === pid);
    if (productIndex === -1) throw new Error('Producto no encontrado en el carrito');

    carts[cartIndex].products[productIndex].quantity = quantity;
    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return carts[cartIndex];
  }

  async clearCart(cid) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cid);
    if (cartIndex === -1) throw new Error('Carrito no encontrado');

    carts[cartIndex].products = [];
    fs.writeFileSync(filePath, JSON.stringify(carts, null, 2));
    return carts[cartIndex];
  }
}