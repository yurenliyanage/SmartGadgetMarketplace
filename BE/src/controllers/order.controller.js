const OrderService = require('../services/order.service');

const OrderController = {
  async getAll(req, res, next) {
    try {
      const orders = await OrderService.getAllOrders();
      res.json({ success: true, data: orders, count: orders.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const order = await OrderService.getOrderById(Number(req.params.id));
      res.json({ success: true, data: order });
    } catch (err) { next(err); }
  },

  async placeOrder(req, res, next) {
    try {
      const order = await OrderService.placeOrder(req.body);
      res.status(201).json({ success: true, data: order, message: 'Order placed successfully' });
    } catch (err) { next(err); }
  },

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const order = await OrderService.updateStatus(Number(req.params.id), status);
      res.json({ success: true, data: order, message: 'Order status updated' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const result = await OrderService.deleteOrder(Number(req.params.id));
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  },
};

module.exports = OrderController;
