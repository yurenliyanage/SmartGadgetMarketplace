const ReportService = require('../services/report.service');

const ReportController = {
  async getDashboardStats(req, res, next) {
    try {
      const stats = await ReportService.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (err) { next(err); }
  },

  async getTotalRevenue(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ success: false, message: 'startDate and endDate are required (YYYY-MM-DD)' });
      }
      const revenue = await ReportService.getTotalRevenue(startDate, endDate);
      res.json({ success: true, data: { revenue, startDate, endDate } });
    } catch (err) { next(err); }
  },

  async getSalesReport(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ success: false, message: 'startDate and endDate are required' });
      }
      const report = await ReportService.getSalesReport(startDate, endDate);
      res.json({ success: true, data: report, count: report.length });
    } catch (err) { next(err); }
  },

  async getRevenueByCategory(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ success: false, message: 'startDate and endDate are required' });
      }
      const report = await ReportService.getRevenueByCategory(startDate, endDate);
      res.json({ success: true, data: report });
    } catch (err) { next(err); }
  },

  async getTopProducts(req, res, next) {
    try {
      const limit = Number(req.query.limit) || 10;
      const products = await ReportService.getTopProducts(limit);
      res.json({ success: true, data: products });
    } catch (err) { next(err); }
  },

  async getSellerPerformance(req, res, next) {
    try {
      const report = await ReportService.getSellerPerformance();
      res.json({ success: true, data: report });
    } catch (err) { next(err); }
  },

  async getMonthlyRevenue(req, res, next) {
    try {
      const year = Number(req.query.year) || new Date().getFullYear();
      const data = await ReportService.getMonthlyRevenue(year);
      res.json({ success: true, data, year });
    } catch (err) { next(err); }
  },
};

module.exports = ReportController;
