const User = require('../models/User');
const FacultyProfile = require('../models/Faculty');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Global search endpoint for faculty
// @route   GET /api/search?q=...
// @access  Private
const globalSearch = async (req, res) => {
    const query = req.query.q;

    if (!query || typeof query !== 'string' || query.trim() === '') {
        return res.json([]);
    }

    const safePattern = escapeRegex(query.trim().slice(0, 100));

    try {
        const [facultyByName, profilesByDept] = await Promise.all([
            User.find({
                role: 'FACULTY_ROLE',
                name: { $regex: safePattern, $options: 'i' },
            }).select('name email role'),
            FacultyProfile.find({
                department: { $regex: safePattern, $options: 'i' },
            }).populate('user', 'name email role'),
        ]);

        const facultyMap = new Map();

        facultyByName.forEach((u) => {
            facultyMap.set(u._id.toString(), {
                _id: u._id,
                name: u.name,
                email: u.email,
                role: u.role,
                department: 'General Academics',
            });
        });

        profilesByDept.forEach((p) => {
            if (p.user) {
                const uid = p.user._id.toString();
                if (facultyMap.has(uid)) {
                    facultyMap.get(uid).department = p.department;
                } else {
                    facultyMap.set(uid, {
                        _id: p.user._id,
                        name: p.user.name,
                        email: p.user.email,
                        role: p.user.role,
                        department: p.department,
                    });
                }
            }
        });

        const uidsWithoutDept = [...facultyMap.values()]
            .filter((f) => f.department === 'General Academics')
            .map((f) => f._id);

        if (uidsWithoutDept.length > 0) {
            const missingProfiles = await FacultyProfile.find({
                user: { $in: uidsWithoutDept },
            });
            missingProfiles.forEach((p) => {
                const uid = p.user.toString();
                if (facultyMap.has(uid)) {
                    facultyMap.get(uid).department = p.department;
                }
            });
        }

        const facultyResults = [...facultyMap.values()];

        return res.json([
            {
                type: 'faculty',
                results: facultyResults,
            },
        ]);
    } catch {
        return res.status(500).json({ message: 'Server error processing search' });
    }
};

module.exports = {
    globalSearch,
};
