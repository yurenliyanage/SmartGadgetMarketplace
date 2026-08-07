const DeliveryModel = require('../models/delivery.model');
const ActivityLog = require('../models/ActivityLog.model');

const DeliveryService = {
  async getAllDeliveries() {
    return await DeliveryModel.findAll();
  },

  async getDeliveryById(id) {
    const delivery = await DeliveryModel.findById(id);
    if (!delivery) {
      const err = new Error(`Delivery with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    return delivery;
  },

  async getDeliveryByOrder(orderId) {
    return await DeliveryModel.findByOrder(orderId);
  },

  async updateStatus(id, status) {
    await this.getDeliveryById(id);
    const validStatuses = ['PENDING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED'];
    if (!validStatuses.includes(status)) {
      const err = new Error(`Invalid status. Valid: ${validStatuses.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    await DeliveryModel.updateStatus(id, status);
    const updated = await DeliveryModel.findById(id);

    ActivityLog.create({
      action: 'DELIVERY_UPDATE',
      details: { deliveryId: id, orderId: updated.ORDER_ID, status }
    }).catch(err => console.error('Failed to log delivery update:', err));

    return updated;
  },

  async createDelivery(data) {
    const { order_id, address } = data;
    if (!order_id || !address) {
      const err = new Error('order_id and address are required');
      err.statusCode = 400;
      throw err;
    }
    const deliveryId = await DeliveryModel.create({ order_id, address });
    return await DeliveryModel.findById(deliveryId);
  },
};

module.exports = DeliveryService;
