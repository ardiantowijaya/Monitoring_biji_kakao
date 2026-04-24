const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

const sensorRoutes = require('./routes/sensorRoutes');
const qualityRoutes = require('./routes/qualityRoutes');
const authRoutes = require('./routes/authRoutes');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/sensors', sensorRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/auth', authRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Health check
app.get('/api', (req, res) => {
    res.send('IoT Kakao Monitoring API is running...');
});

// Serve dashboard as root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dashboard.html'));
});

module.exports = app;

