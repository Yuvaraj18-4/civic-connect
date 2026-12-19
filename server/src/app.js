const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { ensureUploadDir } = require('./config/upload');
const apiRoutes = require('./routes');

// Ensure models and associations are registered
require('./models');

const uploadDir = ensureUploadDir();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(
    '/uploads',
    express.static(uploadDir, {
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        },
    })
);

// API Routes
app.use('/api', apiRoutes);

// JSON 404 fallback for unmatched API routes
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
});

// Centralized JSON error handler (malformed JSON, Multer upload errors, HTTP errors)
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON payload' });
    }

    if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: err.message });
    }

    const statusCode = err.statusCode || 500;
    const message = statusCode >= 500 ? 'Internal server error' : err.message;
    if (statusCode >= 500) {
        console.error('Unhandled Server Error:', err);
    }
    res.status(statusCode).json({ error: message });
});

module.exports = app;
