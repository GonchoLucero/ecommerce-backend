import Product from '../../models/product.model.js';

export class ProductManager {
  async getProducts({ limit = 10, page = 1, query, sort }) {
    const filter = {};
    if (query) {
      filter.$or = [
        { category: { $regex: query, $options: 'i' } },
        { status: query === 'true' ? true : query === 'false' ? false : undefined }
      ];
    }

    const options = {
      limit: parseInt(limit),
      page: parseInt(page),
      sort: sort ? { price: sort === 'asc' ? 1 : -1 } : undefined,
      lean: true
    };

    const result = await Product.paginate(filter, options);
    return result;
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) throw new Error('Producto no encontrado');
    return product;
  }

  async addProduct(productData) {
    const product = await Product.create(productData);
    return product;
  }

  async updateProduct(id, updateData) {
    delete updateData._id;
    const product = await Product.findByIdAndUpdate(id, updateData, { new: true });
    if (!product) throw new Error('Producto no encontrado');
    return product;
  }

  async deleteProduct(id) {
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw new Error('Producto no encontrado');
    return product;
  }
}