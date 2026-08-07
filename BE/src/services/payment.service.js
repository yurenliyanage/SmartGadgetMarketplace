const PaymentModel = require('../models/payment.model');
const ActivityLog = require('../models/ActivityLog.model');
const OrderModel = require('../models/order.model');

const PaymentService = {
  async getAllPayments() {
    return await PaymentModel.findAll();
  },

  async getPaymentById(id) {
    const payment = await PaymentModel.findById(id);
    if (!payment) {
      const err = new Error(`Payment with ID ${id} not found`);
      err.statusCode = 404;
      throw err;
    }
    return payment;
  },

  async processPayment(data) {
    const { order_id, method } = data;
    if (!order_id || !method) {
      const err = new Error('order_id and method are required');
      err.statusCode = 400;
      throw err;
    }

    const validMethods = ['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH'];
    if (!validMethods.includes(method.toUpperCase())) {
      const err = new Error(`Invalid payment method. Valid: ${validMethods.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }

    // Check if order exists
    const order = await OrderModel.findById(order_id);
    if (!order) {
      const err = new Error(`Order with ID ${order_id} not found`);
      err.statusCode = 404;
      throw err;
    }

    // Call PL/SQL process_payment procedure
    await PaymentModel.processPayment(order_id, method.toUpperCase());

    // Return the created payment
    const payment = await PaymentModel.findByOrder(order_id);
    
    ActivityLog.create({
      action: 'PAYMENT_ATTEMPT',
      details: { orderId: order_id, method, amount: order.TOTAL_AMOUNT, status: 'COMPLETED' }
    }).catch(err => console.error('Failed to log payment:', err));

    return payment;
  },
};

module.exports = PaymentService;
