const Sensor = require('../models/Sensor');
const { processSensorNotification } = require('../services/notificationService');

const createSensorData = async (req, res) => {
    try {
        const { deviceId, temperature, humidity, moistureContent, airFlow, gasLevel } = req.body;

        if (temperature === undefined || humidity === undefined) {
            return res.status(400).json({ message: 'temperature dan humidity wajib diisi' });
        }

        const sensor = await Sensor.create({
            deviceId: deviceId || 'ESP32_001',
            temperature,
            humidity,
            moistureContent: moistureContent ?? 0,
            airFlow: airFlow ?? 0,
            gasLevel: gasLevel ?? 0,
        });

        // Proses notifikasi jika threshold dilampaui
        const notification = await processSensorNotification(sensor);

        // Emit ke semua client via socket (jika socket.io instance tersedia)
        const io = req.app.get('io');
        if (io) {
            io.emit('sensor-update', sensor);
        }

        res.status(201).json({
            success: true,
            data: sensor,
            notification,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getLatestSensorData = async (req, res) => {
    try {
        const latest = await Sensor.findOne().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: latest });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getSensorHistory = async (req, res) => {
    try {
        const { limit = 50, deviceId } = req.query;
        const query = deviceId ? { deviceId } : {};
        const history = await Sensor.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.status(200).json({ success: true, count: history.length, data: history.reverse() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteSensorData = async (req, res) => {
    try {
        await Sensor.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Data sensor dihapus' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createSensorData,
    getLatestSensorData,
    getSensorHistory,
    deleteSensorData,
};

