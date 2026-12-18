const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const FacultyProfile = require('../models/Faculty');
const TimeSlot = require('../models/TimeSlot');
const Appointment = require('../models/Appointment');
const crypto = require('crypto');

// @desc    Register a new student user
// @route   POST /api/auth
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    try {
        const userExists = await User.findOne({ email: normalizedEmail });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Public registration always creates a student account regardless of any role sent by client
        const user = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            password,
            role: 'STUDENT_ROLE',
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });
    } catch {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const user = await User.findOne({ email: normalizedEmail });

        if (user && (await user.matchPassword(password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        }

        return res.status(401).json({ message: 'Invalid email or password' });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');

        if (user) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            });
        }
        return res.status(404).json({ message: 'User not found' });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
const forgotPassword = async (req, res) => {
    // Email delivery is not configured in this deployment; disable token generation in production
    if (process.env.NODE_ENV === 'production' && !process.env.SMTP_HOST) {
        return res.status(503).json({
            message: 'Password reset via email is not configured on this server. Please contact an administrator.',
        });
    }

    const { email } = req.body;
    if (!email || typeof email !== 'string') {
        return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(200).json({
                message: 'If an account exists for that email, reset instructions have been processed.',
            });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        // Never return resetToken in the API response or log it in production
        return res.status(200).json({
            message: 'If an account exists for that email, reset instructions have been processed.',
        });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
const resetPassword = async (req, res) => {
    const { password } = req.body;
    const { resettoken } = req.params;

    if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (!resettoken || typeof resettoken !== 'string') {
        return res.status(400).json({ message: 'Invalid or expired token' });
    }

    try {
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(resettoken)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        return res.status(200).json({ message: 'Password reset successful' });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (req.body.name && typeof req.body.name === 'string') {
            user.name = req.body.name.trim();
        }

        if (req.body.email && typeof req.body.email === 'string') {
            const nextEmail = req.body.email.trim().toLowerCase();
            if (nextEmail !== user.email) {
                const emailTaken = await User.findOne({ email: nextEmail });
                if (emailTaken) {
                    return res.status(400).json({ message: 'Email is already in use' });
                }
                user.email = nextEmail;
            }
        }

        if (req.body.password) {
            if (typeof req.body.password !== 'string' || req.body.password.length < 6) {
                return res.status(400).json({ message: 'Password must be at least 6 characters' });
            }
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        return res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            token: generateToken(updatedUser._id, updatedUser.role),
        });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete user profile
// @route   DELETE /api/auth/profile
// @access  Private
const deleteUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'FACULTY_ROLE') {
            await FacultyProfile.findOneAndDelete({ user: user._id });
            const slots = await TimeSlot.find({ facultyId: user._id });
            const slotIds = slots.map((s) => s._id);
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

        await User.findByIdAndDelete(req.user._id);
        return res.json({ message: 'User removed' });
    } catch {
        return res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    registerUser,
    authUser,
    getUserProfile,
    updateUserProfile,
    deleteUserProfile,
    forgotPassword,
    resetPassword,
};
