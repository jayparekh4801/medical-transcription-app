// backend/src/routes/api.routes.js
const express = require('express');
const router = express.Router();
const { createSummary, exportSummary } = require('../controllers/summary.controller');

// Summary routes
router.post('/summary', createSummary);
router.post('/export', exportSummary);

module.exports = router;