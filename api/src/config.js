const fs = require('node:fs');
const path = require('node:path');

// Load api/.env when it exists. Real environment variables win.
const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

function required(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. See api/.env.example.`);
    }
    return value;
}

function load() {
    const jwtSecret = required('JWT_SECRET');
    if (jwtSecret.length < 32) {
        throw new Error('JWT_SECRET must be at least 32 characters long.');
    }
    return {
        port: Number(process.env.PORT) || 3000,
        mongoUrl: required('MONGO_URL'),
        jwtSecret,
        // Couples use the app on their phones for weeks at a time, so a sign-in lasts 30 days.
        jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
        authAttemptLimit: Number(process.env.AUTH_ATTEMPT_LIMIT) || 20,
        corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
            .split(',')
            .map((origin) => origin.trim())
            .filter(Boolean),
    };
}

module.exports = { load };
