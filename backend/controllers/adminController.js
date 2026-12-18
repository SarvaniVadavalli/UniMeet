const User = require('../models/User');
const Appointment = require('../models/Appointment');
const FacultyProfile = require('../models/Faculty');
const TimeSlot = require('../models/TimeSlot');

// @desc    Get global admin stats
// @route   GET /api/admin/stats
// @access  Private (Admin Role)
const getAdminStats = async (req, res) => {
    try {
        const [
            totalStudents,
            totalFaculty,
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            rejectedAppointments,
        ] = await Promise.all([
            User.countDocuments({ role: 'STUDENT_ROLE' }),
            User.countDocuments({ role: 'FACULTY_ROLE' }),
            Appointment.countDocuments(),
            Appointment.countDocuments({ status: 'PENDING' }),
            Appointment.countDocuments({ status: 'APPROVED' }),
            Appointment.countDocuments({ status: 'REJECTED' }),
        ]);

        return res.json({
            students: totalStudents,
            faculty: totalFaculty,
            appointments: totalAppointments,
            pending: pendingAppointments,
            approved: approvedAppointments,
            rejected: rejectedAppointments,
        });
    } catch {
        return res.status(500).json({ message: 'Server failure during stats collection' });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin Role)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password').sort({ createdAt: -1 });
        return res.json(users);
    } catch {
        return res.status(500).json({ message: 'Server failure during user collection' });
    }
};

// @desc    Create a user (Faculty or Student) by Admin
// @route   POST /api/admin/users
// @access  Private (Admin Role)
const createUserByAdmin = async (req, res) => {
    const { name, email, password, role, department, title } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const allowedRoles = ['STUDENT_ROLE', 'FACULTY_ROLE'];
    const targetRole = allowedRoles.includes(role) ? role : 'FACULTY_ROLE';
    const normalizedEmail = String(email).trim().toLowerCase();

    try {
        const exists = await User.findOne({ email: normalizedEmail });
        if (exists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            password,
            role: targetRole,
        });

        if (targetRole === 'FACULTY_ROLE') {
            await FacultyProfile.create({
                user: user._id,
                department: (department && String(department).trim()) || 'General Academics',
                title: (title && String(title).trim()) || 'Lecturer',
            });
        }

        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        });
    } catch {
        return res.status(500).json({ message: 'Server error creating user' });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin Role)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'ADMIN_ROLE') {
            return res.status(400).json({ message: 'Cannot delete ADMIN_ROLE users.' });
        }

        if (user.role === 'FACULTY_ROLE') {
            await FacultyProfile.findOneAndDelete({ user: user._id });
            const slots = await TimeSlot.find({ facultyId: user._id });
            const slotIds = slots.map((slot) => slot._id);
            await Appointment.deleteMany({ slotId: { $in: slotIds } });
            await TimeSlot.deleteMany({ facultyId: user._id });
        } else if (user.role === 'STUDENT_ROLE') {
            const activeApps = await Appointment.find({
                studentId: user._id,
                status: { $in: ['PENDING', 'APPROVED'] },
            });
            const slotIdsToRelease = activeApps.map((a) => a.slotId);
            if (slotIdsToRelease.length > 0) {
                await TimeSlot.updateMany(
                    { _id: { $in: slotIdsToRelease } },
                    { $set: { status: 'AVAILABLE' } }
                );
            }
            await Appointment.deleteMany({ studentId: user._id });
        }

        await User.findByIdAndDelete(req.params.id);

        return res.json({ message: 'User and all related data removed successfully' });
    } catch {
        return res.status(500).json({ message: 'Server failure during user deletion' });
    }
};

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private (Admin Role)
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({})
            .populate('studentId', 'name email')
            .populate('facultyId', 'name email')
            .populate('slotId', 'startTime endTime')
            .sort({ createdAt: -1 });

        return res.json(appointments);
    } catch {
        return res.status(500).json({ message: 'Server failure during appointment collection' });
    }
};

module.exports = {
    getAdminStats,
    getAllUsers,
    createUserByAdmin,
    deleteUser,
    getAllAppointments,
};
