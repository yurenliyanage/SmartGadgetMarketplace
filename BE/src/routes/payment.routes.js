const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/payment.controller');

router.get('/', PaymentController.getAll);
router.get('/:id', PaymentController.getById);
router.post('/process', PaymentController.process);

module.exports = router;
