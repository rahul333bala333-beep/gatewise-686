const express = require('express');
const { getAllVendors, createVendor, updateVendorSchedule, getVendorStats } = require('../controllers/vendorController');
const { validateVendorData } = require('../middleware/validateVendor');
const { validateVendorUpdate } = require('../middleware/validateVendorUpdate');

const router = express.Router();

// GET /api/vendors/stats - Get vendor statistics (must be before the general GET route)
router.get('/stats', getVendorStats);

// GET /api/vendors - Fetch all vendors and their schedules
router.get('/', getAllVendors);

// POST /api/vendors - Add a new vendor to the system
router.post('/', validateVendorData, createVendor);

// PUT /api/vendors/:id - Update vendor service schedule
router.put('/:id', validateVendorUpdate, updateVendorSchedule);

module.exports = router;