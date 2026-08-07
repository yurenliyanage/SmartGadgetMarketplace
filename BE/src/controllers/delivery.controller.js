const DeliveryService = require('../services/delivery.service');

const DeliveryController = {
  async getAll(req, res, next) {
    try {
      const deliveries = await DeliveryService.getAllDeliveries();
      res.json({ success: true, data: deliveries, count: deliveries.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const delivery = await DeliveryService.getDeliveryById(Number(req.params.id));
      res.json({ success: true, data: delivery });
    } catch (err) { next(err); }
  },

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const delivery = await DeliveryService.updateStatus(Number(req.params.id), status);
      res.json({ success: true, data: delivery, message: 'Delivery status updated' });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const delivery = await DeliveryService.createDelivery(req.body);
      res.status(201).json({ success: true, data: delivery, message: 'Delivery created successfully' });
    } catch (err) { next(err); }
  },
};

module.exports = DeliveryController;
