const express = require('express');
const router = express.Router();
const DeliveryController = require('../controllers/delivery.controller');

router.get('/', DeliveryController.getAll);
router.get('/:id', DeliveryController.getById);
router.post('/', DeliveryController.create);
router.patch('/:id/status', DeliveryController.updateStatus);

module.exports = router;
