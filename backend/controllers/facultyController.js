const mongoose = require('mongoose');
const User = require('../models/User');
const FacultyProfile = require('../models/Faculty');
const TimeSlot = require('../models/TimeSlot');

// @desc    Get all faculty members with profiles and upcoming available slots
// @route   GET /api/faculty
// @access  Private
const getFaculties = async (req, res) => {
    try {
        const faculties = await User.find({ role: 'FACULTY_ROLE' }).select('-password');
        const facultyIds = faculties.map((f) => f._id);

        const [profiles, openSlots] = await Promise.all([
            FacultyProfile.find({ user: { $in: facultyIds } }),
            TimeSlot.find({
                facultyId: { $in: facultyIds },
                status: 'AVAILABLE',
                startTime: { $gte: new Date() },
            }).sort({ startTime: 1 }),
        ]);

        const facultyData = faculties.map((faculty) => {
            const profile = profiles.find((p) => p.user.toString() === faculty._id.toString());
            const slots = openSlots.filter((s) => s.facultyId.toString() === faculty._id.toString());
            return {
                _id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                profile: profile || null,
                slots,
            };
        });

        return res.json(facultyData);
    } catch {
        return res.status(500).json({ message: 'Server Error locating faculty' });
    }
};

// @desc    Get faculty profile and available slots
// @route   GET /api/faculty/:id
// @access  Private
const getFacultyById = async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'Invalid faculty identifier' });
    }

    try {
        const faculty = await User.findOne({
            _id: req.params.id,
            role: 'FACULTY_ROLE',
        }).select('-password');

        if (!faculty) {
            return res.status(404).json({ message: 'Faculty not found' });
        }

        const [profile, slots] = await Promise.all([
            FacultyProfile.findOne({ user: faculty._id }),
            TimeSlot.find({ facultyId: faculty._id }).sort({ startTime: 1 }),
        ]);

        return res.json({
            _id: faculty._id,
            name: faculty.name,
            email: faculty.email,
            profile: profile || null,
            slots,
        });
    } catch {
        return res.status(500).json({ message: 'Server Error locating faculty details' });
    }
};

// @desc    Update faculty profile
// @route   PUT /api/faculty/profile
// @access  Private (Faculty Only)
const updateFacultyProfile = async (req, res) => {
    if (req.user.role !== 'FACULTY_ROLE') {
        return res.status(403).json({ message: 'Only faculty can update their profile' });
    }

    const { bio, expertise, department, title } = req.body;

    try {
        let profile = await FacultyProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = await FacultyProfile.create({ user: req.user._id });
        }

        if (bio !== undefined) profile.bio = String(bio).trim();
        if (department !== undefined) profile.department = String(department).trim();
        if (title !== undefined) profile.title = String(title).trim();

        if (expertise && Array.isArray(expertise)) {
            profile.expertise = expertise.map((e) => String(e).trim()).filter(Boolean);
        }

        await profile.save();
        return res.json(profile);
    } catch {
        return res.status(500).json({ message: 'Server error updating profile' });
    }
};

module.exports = {
    getFaculties,
    getFacultyById,
    updateFacultyProfile,
};
