const CustomerModel = require('../models/customer.model');

const CustomerService = {
  async getAllCustomers() {
    return await CustomerModel.findAll();
  },

  async getCustomerById(id) {
    const customer = await CustomerModel.findById(id);
    if (!customer) {
      const err = new Error(`Customer with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    return customer;
  },

  async createCustomer(data) {
    const { name, email, phone, address } = data;
    if (!name || !email) {
      const err = new Error('Name and email are required');
      err.statusCode = 400;
      throw err;
    }
    const customerId = await CustomerModel.create({ name, email, phone, address });
    return await CustomerModel.findById(customerId);
  },

  async updateCustomer(id, data) {
    await this.getCustomerById(id);
    await CustomerModel.update(id, data);
    return await CustomerModel.findById(id);
  },

  async deleteCustomer(id) {
    await this.getCustomerById(id);
    await CustomerModel.delete(id);
    return { message: `Customer ${id} deleted successfully` };
  },
};

module.exports = CustomerService;
