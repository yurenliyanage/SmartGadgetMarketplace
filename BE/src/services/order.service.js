const OrderModel = require('../models/order.model');
const ActivityLog = require('../models/ActivityLog.model');

const OrderService = {
  async getAllOrders() {
    return await OrderModel.findAll();
  },

  async getOrderById(id) {
    const order = await OrderModel.findById(id);
    if (!order) {
      const err = new Error(`Order with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    const items = await OrderModel.findItems(id);
    return { ...order, items };
  },

  async placeOrder(data) {
    const { customer_id, items } = data;
    if (!customer_id || !items || items.length === 0) {
      const err = new Error('customer_id and at least one item are required');
      err.statusCode = 400;
      throw err;
    }
    for (const item of items) {
      if (!item.product_id || !item.quantity || item.quantity < 1) {
        const err = new Error('Each item must have product_id and a positive quantity');
        err.statusCode = 400;
        throw err;
      }
    }
    const orderId = await OrderModel.placeOrder(customer_id, items);
    
    ActivityLog.create({
      action: 'ORDER_PLACED',
      details: { orderId, customer_id, itemsCount: items.length }
    }).catch(err => console.error('Failed to log order placement:', err));

    return await this.getOrderById(orderId);
  },

  async updateStatus(id, status) {
    await this.getOrderById(id);
    const validStatuses = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      const err = new Error(`Invalid status. Valid: ${validStatuses.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    await OrderModel.updateStatus(id, status);
    return await this.getOrderById(id);
  },

  async deleteOrder(id) {
    await this.getOrderById(id);
    await OrderModel.delete(id);
    return { message: `Order ${id} deleted successfully` };
  },
};

module.exports = OrderService;
