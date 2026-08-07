const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/order.controller');

router.get('/', OrderController.getAll);
router.get('/:id', OrderController.getById);
router.post('/', OrderController.placeOrder);
router.patch('/:id/status', OrderController.updateStatus);
router.delete('/:id', OrderController.remove);

module.exports = router;
