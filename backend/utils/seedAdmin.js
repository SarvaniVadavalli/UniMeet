const User = require('../models/User');

const seedAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;
        const adminName = process.env.ADMIN_NAME?.trim() || 'System Admin';

        if (!adminEmail || !adminPassword) {
            console.warn('[SEED] ADMIN_EMAIL or ADMIN_PASSWORD not configured.');
            return;
        }

        if (adminPassword.length < 8) {
            console.error('[SEED] ADMIN_PASSWORD must be at least 8 characters.');
            return;
        }

        let admin = await User.findOne({ role: 'ADMIN_ROLE' });

        if (!admin) {
            admin = await User.findOne({ email: adminEmail });
        }

        if (admin) {
            admin.name = adminName;
            admin.email = adminEmail;
            admin.password = adminPassword;
            admin.role = 'ADMIN_ROLE';

            await admin.save();

            console.log('[SEED] Existing admin account synchronized successfully.');
        } else {
            await User.create({
                name: adminName,
                email: adminEmail,
                password: adminPassword,
                role: 'ADMIN_ROLE',
            });

            console.log('[SEED] Initial admin account created successfully.');
        }
    } catch (error) {
        console.error('[SEED] Error initializing admin:', error.message);
    }
};

module.exports = seedAdmin;