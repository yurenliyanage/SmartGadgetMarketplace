const express = require('express');
const router = express.Router();
const SellerController = require('../controllers/seller.controller');

router.get('/', SellerController.getAll);
router.get('/:id', SellerController.getById);
router.post('/', SellerController.create);
router.put('/:id', SellerController.update);
router.delete('/:id', SellerController.remove);

module.exports = router;
