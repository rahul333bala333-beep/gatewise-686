const express = require('express');
const { getAllVisitors, createVisitor, updateVisitor, getVisitorStats } = require('../controllers/visitorController');
const { validateVisitorData } = require('../middleware/validateVisitor');

const router = express.Router();

// GET /api/visitors/stats - Get visitor statistics (must be before the general GET route)
router.get('/stats', getVisitorStats);

// GET /api/visitors - Get all visitor logs
router.get('/', getAllVisitors);

// POST /api/visitors - Create a new visitor entry log
router.post('/', validateVisitorData, createVisitor);

// PUT /api/visitors/:id - Update visitor log (e.g., record exit time)
router.put('/:id', updateVisitor);

module.exports = router;