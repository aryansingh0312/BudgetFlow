const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { getInsights } = require('../controllers/insightController');

// All insight routes require authentication
router.use(protect);

// POST /api/insights  — generate AI insights for the current user
router.post('/', getInsights);

module.exports = router;
