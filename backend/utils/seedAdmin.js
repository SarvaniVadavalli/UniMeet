const User = require('../models/User');

const seedAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ role: 'ADMIN_ROLE' });
        if (existingAdmin) {
            return;
        }

        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;
        const adminName = process.env.ADMIN_NAME?.trim() || 'System Admin';

        if (!adminEmail || !adminPassword) {
            console.warn(
                '[SEED] No ADMIN_ROLE user found and ADMIN_EMAIL / ADMIN_PASSWORD not set. Skipping initial admin creation.'
            );
            return;
        }

        if (adminPassword.length < 8) {
            console.error(
                '[SEED] ADMIN_PASSWORD must be at least 8 characters. Skipping initial admin creation.'
            );
            return;
        }

        await User.create({
            name: adminName,
            email: adminEmail,
            password: adminPassword,
            role: 'ADMIN_ROLE',
        });
        console.log('[SEED] Initial admin user created from environment configuration.');
    } catch (error) {
        console.error('[SEED] Error seeding admin user:', error.message);
    }
};

module.exports = seedAdmin;
