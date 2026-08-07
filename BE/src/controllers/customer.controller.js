const CustomerService = require('../services/customer.service');

const CustomerController = {
  async getAll(req, res, next) {
    try {
      const customers = await CustomerService.getAllCustomers();
      res.json({ success: true, data: customers, count: customers.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const customer = await CustomerService.getCustomerById(Number(req.params.id));
      res.json({ success: true, data: customer });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const customer = await CustomerService.createCustomer(req.body);
      res.status(201).json({ success: true, data: customer, message: 'Customer created successfully' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const customer = await CustomerService.updateCustomer(Number(req.params.id), req.body);
      res.json({ success: true, data: customer, message: 'Customer updated successfully' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const result = await CustomerService.deleteCustomer(Number(req.params.id));
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  },
};

module.exports = CustomerController;
