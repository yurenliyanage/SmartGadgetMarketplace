const ProductModel = require('../models/product.model');

const ProductService = {
  async getAllProducts(filters) {
    return await ProductModel.findAll(filters);
  },

  async getProductById(id) {
    const product = await ProductModel.findById(id);
    if (!product) {
      const err = new Error(`Product with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    return product;
  },

  async createProduct(data) {
    const { seller_id, name, category, price, stock_qty } = data;
    if (!seller_id || !name || !category || price == null || stock_qty == null) {
      const err = new Error('seller_id, name, category, price, and stock_qty are required');
      err.statusCode = 400;
      throw err;
    }
    if (price < 0 || stock_qty < 0) {
      const err = new Error('Price and stock quantity must be non-negative');
      err.statusCode = 400;
      throw err;
    }
    const productId = await ProductModel.create(data);
    return await ProductModel.findById(productId);
  },

  async updateProduct(id, data) {
    await this.getProductById(id);
    await ProductModel.update(id, data);
    return await ProductModel.findById(id);
  },

  async deleteProduct(id) {
    await this.getProductById(id);
    await ProductModel.delete(id);
    return { message: `Product ${id} deleted successfully` };
  },

  async getCategories() {
    return await ProductModel.getCategories();
  },
};

module.exports = ProductService;
