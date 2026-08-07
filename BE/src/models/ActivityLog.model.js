const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['LOGIN', 'LOGOUT', 'PRODUCT_VIEW', 'SEARCH_QUERY', 'ORDER_PLACED', 'PAYMENT_ATTEMPT', 'DELIVERY_UPDATE']
  },
  user: {
    type: String,
    default: 'admin'
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
