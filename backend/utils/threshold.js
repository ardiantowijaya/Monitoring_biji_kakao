const THRESHOLDS = {
    temperature: {
        min: 40,
        max: 65,
        optimalMin: 45,
        optimalMax: 60,
    },
    humidity: {
        min: 10,
        max: 70,
        optimalMin: 20,
        optimalMax: 50,
    },
    moistureContent: {
        min: 4,
        max: 10,
        optimalMin: 6,
        optimalMax: 8,
    },
    airFlow: {
        min: 0.2,
        max: 4.0,
        optimalMin: 0.5,
        optimalMax: 2.5,
    },
    gasLevel: {
        min: 0,
        max: 600,
        optimalMin: 0,
        optimalMax: 300,
    },
};

const checkThresholds = (data) => {
    const alerts = [];
    const { temperature, humidity, moistureContent, airFlow, gasLevel } = data;

    if (temperature !== undefined) {
        if (temperature > THRESHOLDS.temperature.max) {
            alerts.push(`Suhu terlalu tinggi: ${temperature}°C (maks ${THRESHOLDS.temperature.max}°C)`);
        } else if (temperature < THRESHOLDS.temperature.min) {
            alerts.push(`Suhu terlalu rendah: ${temperature}°C (min ${THRESHOLDS.temperature.min}°C)`);
        }
    }

    if (humidity !== undefined) {
        if (humidity > THRESHOLDS.humidity.max) {
            alerts.push(`Kelembaban terlalu tinggi: ${humidity}% (maks ${THRESHOLDS.humidity.max}%)`);
        } else if (humidity < THRESHOLDS.humidity.min) {
            alerts.push(`Kelembaban terlalu rendah: ${humidity}% (min ${THRESHOLDS.humidity.min}%)`);
        }
    }

    if (moistureContent !== undefined) {
        if (moistureContent > THRESHOLDS.moistureContent.max) {
            alerts.push(`Kadar air terlalu tinggi: ${moistureContent}% (maks ${THRESHOLDS.moistureContent.max}%)`);
        } else if (moistureContent < THRESHOLDS.moistureContent.min) {
            alerts.push(`Kadar air terlalu rendah: ${moistureContent}% (min ${THRESHOLDS.moistureContent.min}%)`);
        }
    }

    if (airFlow !== undefined) {
        if (airFlow > THRESHOLDS.airFlow.max) {
            alerts.push(`Sirkulasi udara terlalu kencang: ${airFlow} m/s (maks ${THRESHOLDS.airFlow.max} m/s)`);
        } else if (airFlow < THRESHOLDS.airFlow.min) {
            alerts.push(`Sirkulasi udara terlalu lemah: ${airFlow} m/s (min ${THRESHOLDS.airFlow.min} m/s)`);
        }
    }

    if (gasLevel !== undefined) {
        if (gasLevel > THRESHOLDS.gasLevel.max) {
            alerts.push(`Gas fermentasi terlalu tinggi: ${gasLevel} ppm (maks ${THRESHOLDS.gasLevel.max} ppm)`);
        }
    }

    return {
        isNormal: alerts.length === 0,
        alerts,
    };
};

module.exports = {
    THRESHOLDS,
    checkThresholds,
};

