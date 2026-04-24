const express = require('express');
const router = express.Router();
const {
    runQualityAnalysis,
    getAllQuality,
    getQualityBySession,
} = require('../controllers/qualityController');
const { protect } = require('../middleware/authMiddleware');

router.post('/analyze', protect, runQualityAnalysis);
router.get('/', protect, getAllQuality);
router.get('/session/:sessionId', protect, getQualityBySession);

module.exports = router;

