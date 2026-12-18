const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const { createSlot, getMySlots, deleteSlot } = require('../controllers/slotController');

router.route('/')
    .post(protect, checkRole(['FACULTY_ROLE']), createSlot);

router.route('/me')
    .get(protect, checkRole(['FACULTY_ROLE']), getMySlots);

router.route('/:id')
    .delete(protect, checkRole(['FACULTY_ROLE']), deleteSlot);

module.exports = router;
