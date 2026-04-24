const Quality = require('../models/Quality');
const { analyzeQuality } = require('../services/qualityService');

const runQualityAnalysis = async (req, res) => {
    try {
        const { sessionId, deviceId } = req.body;
        if (!sessionId) {
            return res.status(400).json({ message: 'sessionId wajib diisi' });
        }

        const result = await analyzeQuality(sessionId, deviceId || 'ESP32_001');
        res.status(201).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getAllQuality = async (req, res) => {
    try {
        const data = await Quality.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getQualityBySession = async (req, res) => {
    try {
        const data = await Quality.find({ sessionId: req.params.sessionId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    runQualityAnalysis,
    getAllQuality,
    getQualityBySession,
};

