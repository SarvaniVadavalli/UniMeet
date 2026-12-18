const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const TimeSlot = require('../models/TimeSlot');
const Notification = require('../models/Notification');
const FacultyProfile = require('../models/Faculty');

const VALID_TRANSITIONS = {
    PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
    APPROVED: ['COMPLETED', 'CANCELLED'],
    REJECTED: [],
    COMPLETED: [],
    CANCELLED: [],
};

// @desc    Create new appointment (Student books a slot)
// @route   POST /api/appointments
// @access  Private (Student)
const createAppointment = async (req, res) => {
    if (req.user.role !== 'STUDENT_ROLE') {
        return res.status(403).json({ message: 'Only students can book appointments' });
    }

    const { slotId, facultyId, agenda } = req.body;

    if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
        return res.status(400).json({ message: 'Invalid time slot' });
    }

    let claimedSlot = null;

    try {
        const slotFilter = {
            _id: slotId,
            status: 'AVAILABLE',
            startTime: { $gt: new Date() },
        };

        if (facultyId && mongoose.Types.ObjectId.isValid(facultyId)) {
            slotFilter.facultyId = facultyId;
        }

        // Atomic update to prevent double booking and booking past slots
        claimedSlot = await TimeSlot.findOneAndUpdate(
            slotFilter,
            { $set: { status: 'BOOKED' } },
            { new: true }
        );

        if (!claimedSlot) {
            return res.status(400).json({
                message: 'This slot is no longer available, has passed, or does not match the selected faculty.',
            });
        }

        const appointment = await Appointment.create({
            studentId: req.user._id,
            facultyId: claimedSlot.facultyId,
            slotId: claimedSlot._id,
            agenda: (agenda && String(agenda).trim()) || 'General consultation',
        });

        await Notification.create({
            user: claimedSlot.facultyId,
            message: `New appointment request from ${req.user.name || 'a student'}: ${appointment.agenda}`,
            type: 'INFO',
        });

        return res.status(201).json(appointment);
    } catch {
        // Revert slot if appointment creation failed after claiming the slot
        if (claimedSlot) {
            await TimeSlot.findByIdAndUpdate(claimedSlot._id, {
                $set: { status: 'AVAILABLE' },
            }).catch(() => {});
        }
        return res.status(500).json({ message: 'Server error booking appointment' });
    }
};

// @desc    Get user's appointments (Handles Student, Faculty, and Admin)
// @route   GET /api/appointments/me
// @access  Private
const getMyAppointments = async (req, res) => {
    try {
        let appointments;
        if (req.user.role === 'STUDENT_ROLE') {
            appointments = await Appointment.find({ studentId: req.user._id })
                .populate('facultyId', 'name email')
                .populate('slotId', 'startTime endTime type')
                .sort({ createdAt: -1 });
        } else if (req.user.role === 'FACULTY_ROLE') {
            appointments = await Appointment.find({ facultyId: req.user._id })
                .populate('studentId', 'name email')
                .populate('slotId', 'startTime endTime type')
                .sort({ createdAt: -1 });
        } else {
            appointments = await Appointment.find({})
                .populate('facultyId', 'name')
                .populate('studentId', 'name')
                .populate('slotId', 'startTime endTime')
                .sort({ createdAt: -1 });
        }

        return res.json(appointments);
    } catch {
        return res.status(500).json({ message: 'Server error fetching appointments' });
    }
};

// @desc    Update appointment status (Faculty approves/rejects/completes)
// @route   PATCH /api/appointments/:id/status
// @access  Private (Faculty or Admin)
const updateAppointmentStatus = async (req, res) => {
    const allowedRoles = ['FACULTY_ROLE', 'ADMIN_ROLE'];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Not authorized.' });
    }

    const { status, responseNote } = req.body;
    const validTargets = ['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'];
    if (!validTargets.includes(status)) {
        return res.status(400).json({ message: 'Invalid appointment status' });
    }

    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (
            req.user.role === 'FACULTY_ROLE' &&
            appointment.facultyId.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({ message: 'Not authorized for this appointment' });
        }

        const allowedNext = VALID_TRANSITIONS[appointment.status] || [];
        if (!allowedNext.includes(status)) {
            return res.status(400).json({
                message: `Cannot change status from ${appointment.status} to ${status}`,
            });
        }

        appointment.status = status;
        if (responseNote !== undefined) {
            appointment.responseNote = String(responseNote).trim();
        }
        await appointment.save();

        if (status === 'REJECTED' || status === 'CANCELLED') {
            await TimeSlot.findByIdAndUpdate(appointment.slotId, {
                $set: { status: 'AVAILABLE' },
            });
        }

        if (status === 'COMPLETED') {
            await FacultyProfile.findOneAndUpdate(
                { user: appointment.facultyId },
                { $inc: { totalSessions: 1 } }
            );
        }

        await Notification.create({
            user: appointment.studentId,
            message: `Your appointment "${appointment.agenda || ''}" is now ${status.toLowerCase()}.${appointment.responseNote ? ' Note: ' + appointment.responseNote : ''}`,
            type: status === 'APPROVED' ? 'SUCCESS' : status === 'COMPLETED' ? 'INFO' : 'WARNING',
        });

        return res.json(appointment);
    } catch {
        return res.status(500).json({ message: 'Error updating status' });
    }
};

// @desc    Cancel appointment (Student cancels their own pending/approved appointment)
// @route   PATCH /api/appointments/:id/cancel
// @access  Private (Student)
const cancelAppointment = async (req, res) => {
    if (req.user.role !== 'STUDENT_ROLE') {
        return res.status(403).json({ message: 'Only students can cancel their appointments here' });
    }

    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        if (appointment.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!['PENDING', 'APPROVED'].includes(appointment.status)) {
            return res.status(400).json({ message: 'Only pending or approved appointments can be cancelled' });
        }

        appointment.status = 'CANCELLED';
        await appointment.save();

        await TimeSlot.findByIdAndUpdate(appointment.slotId, {
            $set: { status: 'AVAILABLE' },
        });

        await Notification.create({
            user: appointment.facultyId,
            message: `${req.user.name || 'A student'} cancelled their appointment (${appointment.agenda || 'Meeting'}).`,
            type: 'WARNING',
        });

        return res.json(appointment);
    } catch {
        return res.status(500).json({ message: 'Error cancelling appointment' });
    }
};

// @desc    Update appointment agenda (Student updates reason)
// @route   PATCH /api/appointments/:id/agenda
// @access  Private (Student)
const updateAppointmentAgenda = async (req, res) => {
    const { agenda } = req.body;

    if (!agenda || typeof agenda !== 'string' || !agenda.trim()) {
        return res.status(400).json({ message: 'Agenda cannot be empty' });
    }

    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        if (appointment.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (appointment.status !== 'PENDING') {
            return res.status(400).json({ message: 'Only pending requests can be updated' });
        }

        appointment.agenda = agenda.trim();
        await appointment.save();

        return res.json(appointment);
    } catch {
        return res.status(500).json({ message: 'Error updating agenda' });
    }
};

module.exports = {
    createAppointment,
    getMyAppointments,
    updateAppointmentStatus,
    cancelAppointment,
    updateAppointmentAgenda,
};
