const Sensor = require('../models/Sensor');
const Quality = require('../models/Quality');

const THRESHOLDS = require('../utils/threshold').THRESHOLDS;

/**
 * Menentukan grade kualitas pengeringan berdasarkan rata-rata seluruh sensor selama sesi
 */
const analyzeQuality = async (sessionId, deviceId = 'ESP32_001') => {
    // Ambil semua data sensor dalam 24 jam terakhir untuk device ini
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const readings = await Sensor.find({
        deviceId,
        createdAt: { $gte: oneDayAgo },
    }).sort({ createdAt: 1 });

    if (readings.length === 0) {
        throw new Error('Tidak ada data sensor untuk dianalisis');
    }

    const avgTemp = readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length;
    const avgHum = readings.reduce((sum, r) => sum + r.humidity, 0) / readings.length;
    const avgMoisture = readings.reduce((sum, r) => sum + (r.moistureContent || 0), 0) / readings.length;
    const avgAirFlow = readings.reduce((sum, r) => sum + (r.airFlow || 0), 0) / readings.length;
    const avgGas = readings.reduce((sum, r) => sum + (r.gasLevel || 0), 0) / readings.length;

    // Durasi dalam jam (dari data pertama sampai terakhir)
    const first = readings[0].createdAt;
    const last = readings[readings.length - 1].createdAt;
    const durationHours = Math.max(1, (last - first) / (1000 * 60 * 60));

    let grade = 'D';
    let status = 'Buruk';
    let recommendation = '';

    // Logika penilaian kualitas
    const tempOptimal = avgTemp >= THRESHOLDS.temperature.optimalMin && avgTemp <= THRESHOLDS.temperature.optimalMax;
    const humOptimal = avgHum >= THRESHOLDS.humidity.optimalMin && avgHum <= THRESHOLDS.humidity.optimalMax;
    const moistureOptimal = avgMoisture >= THRESHOLDS.moistureContent.optimalMin && avgMoisture <= THRESHOLDS.moistureContent.optimalMax;
    const airFlowOptimal = avgAirFlow >= THRESHOLDS.airFlow.optimalMin && avgAirFlow <= THRESHOLDS.airFlow.optimalMax;
    const gasOptimal = avgGas <= THRESHOLDS.gasLevel.optimalMax;

    const optimalCount = [tempOptimal, humOptimal, moistureOptimal, airFlowOptimal, gasOptimal].filter(Boolean).length;

    if (optimalCount >= 5 && durationHours >= 24 && durationHours <= 72) {
        grade = 'A';
        status = 'Baik';
        recommendation = 'Seluruh parameter optimal. Biji kakao siap diolah atau disimpan.';
    } else if (optimalCount >= 4 && durationHours >= 24) {
        grade = 'B';
        status = 'Cukup';
        recommendation = 'Mayoritas parameter baik, perhatikan sedikit penyimpangan dan stabilkan kondisi pengeringan.';
    } else if (optimalCount >= 2 && durationHours >= 12) {
        grade = 'C';
        status = 'Kurang';
        recommendation = 'Beberapa parameter di luar batas optimal. Periksa ventilasi, suhu, dan tata letak biji.';
    } else {
        grade = 'D';
        status = 'Buruk';
        recommendation = 'Kondisi tidak memadai. Lakukan pengecekan menyeluruh pada alat pengering dan lingkungan.';
    }

    const quality = await Quality.create({
        sessionId,
        deviceId,
        averageTemperature: parseFloat(avgTemp.toFixed(2)),
        averageHumidity: parseFloat(avgHum.toFixed(2)),
        averageMoistureContent: parseFloat(avgMoisture.toFixed(2)),
        averageAirFlow: parseFloat(avgAirFlow.toFixed(2)),
        averageGasLevel: parseFloat(avgGas.toFixed(2)),
        durationHours: parseFloat(durationHours.toFixed(2)),
        grade,
        status,
        recommendation,
    });

    return quality;
};

module.exports = {
    analyzeQuality,
};

