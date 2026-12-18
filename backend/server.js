const dotenv = require('dotenv');
dotenv.config();

if (!process.env.JWT_SECRET) {
    console.error('[CRITICAL] JWT_SECRET not found in environment!');
    if (process.env.NODE_ENV === 'production') {
        process.exit(1);
    }
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const path = require('path');

const connectDB = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');
const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const slotRoutes = require('./routes/slotRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const searchRoutes = require('./routes/searchRoutes');
const issueRoutes = require('./routes/issueRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();

// Trust first proxy when deployed (e.g. Render) so rate limiting uses real client IP
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(
    helmet({
        contentSecurityPolicy: false,
    })
);

const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

if (process.env.NODE_ENV !== 'production') {
    allowedOrigins.push('http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174');
}

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow same-origin / server-to-server requests with no Origin header
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) return callback(null, true);
            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true,
    })
);

app.use(express.json({ limit: '100kb' }));

if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
        const start = Date.now();
        res.on('finish', () => {
            const duration = Date.now() - start;
            console.log(`${req.method} ${req.originalUrl} [${res.statusCode}] - ${duration}ms`);
        });
        next();
    });
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: Math.round(process.uptime()),
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/issues', issueRoutes);

// Ensure unknown /api/* routes always return JSON 404
app.use('/api', notFound);

// Production static frontend serving
if (process.env.NODE_ENV === 'production') {
    const frontendDistPath = path.join(__dirname, '../frontend/dist');
    app.use(express.static(frontendDistPath));
    app.get('/{*splat}', (req, res) =>
        res.sendFile(path.resolve(frontendDistPath, 'index.html'))
    );
} else {
    app.get('/', (req, res) => {
        res.send('API is running...');
    });
    app.use(notFound);
}

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    await seedAdmin();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
