const PaymentService = require('../services/payment.service');

const PaymentController = {
  async getAll(req, res, next) {
    try {
      const payments = await PaymentService.getAllPayments();
      res.json({ success: true, data: payments, count: payments.length });
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const payment = await PaymentService.getPaymentById(Number(req.params.id));
      res.json({ success: true, data: payment });
    } catch (err) { next(err); }
  },

  async process(req, res, next) {
    try {
      const payment = await PaymentService.processPayment(req.body);
      res.status(201).json({ success: true, data: payment, message: 'Payment processed successfully' });
    } catch (err) { next(err); }
  },
};

module.exports = PaymentController;
