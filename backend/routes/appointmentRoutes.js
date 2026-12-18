const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');
const {
    createAppointment,
    getMyAppointments,
    updateAppointmentStatus,
    cancelAppointment,
    updateAppointmentAgenda,
} = require('../controllers/appointmentController');

router.route('/')
    .post(protect, checkRole(['STUDENT_ROLE']), createAppointment);

router.route('/me')
    .get(protect, getMyAppointments);

router.route('/:id/status')
    .patch(protect, checkRole(['FACULTY_ROLE', 'ADMIN_ROLE']), updateAppointmentStatus);

router.route('/:id/cancel')
    .patch(protect, checkRole(['STUDENT_ROLE']), cancelAppointment);

router.route('/:id/agenda')
    .patch(protect, checkRole(['STUDENT_ROLE']), updateAppointmentAgenda);

module.exports = router;
