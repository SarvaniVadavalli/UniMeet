const TimeSlot = require('../models/TimeSlot');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a new time slot
// @route   POST /api/slots
// @access  Private (Faculty only)
const createSlot = async (req, res) => {
    if (req.user.role !== 'FACULTY_ROLE') {
        return res.status(403).json({ message: 'Not authorized as Faculty' });
    }

    const { startTime, endTime, type } = req.body;
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (!startTime || !endTime || isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({ message: 'Please provide valid start and end times' });
    }

    if (end <= start) {
        return res.status(400).json({ message: 'End time must be after start time' });
    }

    if (start <= new Date()) {
        return res.status(400).json({ message: 'Slot start time must be in the future' });
    }

    try {
        const overlapping = await TimeSlot.findOne({
            facultyId: req.user._id,
            startTime: { $lt: end },
            endTime: { $gt: start },
        });

        if (overlapping) {
            return res.status(400).json({ message: 'This slot overlaps with an existing slot' });
        }

        const slot = await TimeSlot.create({
            facultyId: req.user._id,
            startTime: start,
            endTime: end,
            type: (type && String(type).trim()) || 'General Query',
        });

        try {
            const students = await User.find({ role: 'STUDENT_ROLE' }).select('_id');
            if (students.length > 0) {
                const notifications = students.map((student) => ({
                    user: student._id,
                    message: `${req.user.name || 'A faculty member'} added a new available time slot.`,
                    type: 'INFO',
                }));
                await Notification.insertMany(notifications);
            }
        } catch {
            // Do not fail slot creation if notification broadcast fails
        }

        return res.status(201).json(slot);
    } catch {
        return res.status(500).json({ message: 'Server error creating time slot' });
    }
};

// @desc    Get current faculty time slots
// @route   GET /api/slots/me
// @access  Private (Faculty only)
const getMySlots = async (req, res) => {
    if (req.user.role !== 'FACULTY_ROLE') {
        return res.status(403).json({ message: 'Not authorized as Faculty' });
    }

    try {
        const slots = await TimeSlot.find({ facultyId: req.user._id }).sort({ startTime: 1 });
        return res.json(slots);
    } catch {
        return res.status(500).json({ message: 'Server error fetching slots' });
    }
};

// @desc    Delete a slot (only if available)
// @route   DELETE /api/slots/:id
// @access  Private (Faculty only)
const deleteSlot = async (req, res) => {
    if (req.user.role !== 'FACULTY_ROLE') {
        return res.status(403).json({ message: 'Not authorized as Faculty' });
    }

    try {
        const slot = await TimeSlot.findById(req.params.id);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }

        if (slot.facultyId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this slot' });
        }

        if (slot.status === 'BOOKED') {
            return res.status(400).json({ message: 'Cannot delete a booked slot. Cancel the appointment first.' });
        }

        await TimeSlot.findByIdAndDelete(req.params.id);
        return res.json({ message: 'Slot deleted successfully' });
    } catch {
        return res.status(500).json({ message: 'Server error deleting slot' });
    }
};

module.exports = {
    createSlot,
    getMySlots,
    deleteSlot,
};
