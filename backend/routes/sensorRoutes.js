const express = require('express');
const router = express.Router();
const {
    createSensorData,
    getLatestSensorData,
    getSensorHistory,
    deleteSensorData,
} = require('../controllers/sensorController');

// Public endpoint untuk menerima data dari ESP32
router.post('/', createSensorData);

// Endpoint untuk dashboard
router.get('/latest', getLatestSensorData);
router.get('/history', getSensorHistory);
router.delete('/:id', deleteSensorData);

module.exports = router;

