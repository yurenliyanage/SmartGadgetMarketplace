const express = require('express');
const router = express.Router();
const ReportController = require('../controllers/report.controller');

router.get('/dashboard', ReportController.getDashboardStats);
router.get('/revenue', ReportController.getTotalRevenue);
router.get('/sales', ReportController.getSalesReport);
router.get('/revenue-by-category', ReportController.getRevenueByCategory);
router.get('/top-products', ReportController.getTopProducts);
router.get('/seller-performance', ReportController.getSellerPerformance);
router.get('/monthly-revenue', ReportController.getMonthlyRevenue);

module.exports = router;
