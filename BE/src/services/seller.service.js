const SellerModel = require('../models/seller.model');

const SellerService = {
  async getAllSellers() {
    return await SellerModel.findAll();
  },

  async getSellerById(id) {
    const seller = await SellerModel.findById(id);
    if (!seller) {
      const err = new Error(`Seller with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    return seller;
  },

  async createSeller(data) {
    const { name, email, phone, address } = data;
    if (!name || !email) {
      const err = new Error('Name and email are required');
      err.statusCode = 400;
      throw err;
    }
    const sellerId = await SellerModel.create({ name, email, phone, address });
    return await SellerModel.findById(sellerId);
  },

  async updateSeller(id, data) {
    await this.getSellerById(id);
    const affected = await SellerModel.update(id, data);
    if (!affected) {
      const err = new Error('Update failed');
      err.statusCode = 500;
      throw err;
    }
    return await SellerModel.findById(id);
  },

  async deleteSeller(id) {
    await this.getSellerById(id);
    await SellerModel.delete(id);
    return { message: `Seller ${id} deleted successfully` };
  },
};

module.exports = SellerService;
