const ProductService = require('../services/product.service');
const ActivityLog = require('../models/ActivityLog.model');

const ProductController = {
  async getAll(req, res, next) {
    try {
      const { category, seller_id, search } = req.query;
      const products = await ProductService.getAllProducts({ category, seller_id, search });
      
      // Log search query if provided
      if (search) {
        ActivityLog.create({
          action: 'SEARCH_QUERY',
          details: { query: search, resultsCount: products.length }
        }).catch(err => console.error('Failed to log search:', err));
      }

      res.json({ success: true, data: products, count: products.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const product = await ProductService.getProductById(Number(req.params.id));
      
      ActivityLog.create({
        action: 'PRODUCT_VIEW',
        details: { productId: product.PRODUCT_ID, name: product.NAME, category: product.CATEGORY }
      }).catch(err => console.error('Failed to log product view:', err));

      res.json({ success: true, data: product });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const product = await ProductService.createProduct(req.body);
      res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const product = await ProductService.updateProduct(Number(req.params.id), req.body);
      res.json({ success: true, data: product, message: 'Product updated successfully' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const result = await ProductService.deleteProduct(Number(req.params.id));
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  },

  async getCategories(req, res, next) {
    try {
      const categories = await ProductService.getCategories();
      res.json({ success: true, data: categories });
    } catch (err) { next(err); }
  },
};

module.exports = ProductController;
