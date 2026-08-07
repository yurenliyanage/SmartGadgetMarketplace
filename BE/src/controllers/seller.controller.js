const SellerService = require('../services/seller.service');

const SellerController = {
  async getAll(req, res, next) {
    try {
      const sellers = await SellerService.getAllSellers();
      res.json({ success: true, data: sellers, count: sellers.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const seller = await SellerService.getSellerById(Number(req.params.id));
      res.json({ success: true, data: seller });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const seller = await SellerService.createSeller(req.body);
      res.status(201).json({ success: true, data: seller, message: 'Seller created successfully' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const seller = await SellerService.updateSeller(Number(req.params.id), req.body);
      res.json({ success: true, data: seller, message: 'Seller updated successfully' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const result = await SellerService.deleteSeller(Number(req.params.id));
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  },
};

module.exports = SellerController;
