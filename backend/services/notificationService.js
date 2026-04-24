const { checkThresholds } = require('../utils/threshold');
const { sendWhatsAppMessage } = require('./whatsappService');

let lastAlertTime = 0;
const ALERT_COOLDOWN_MS = 5 * 60 * 1000; // 5 menit cooldown antar alert

const processSensorNotification = async (sensorData) => {
    const result = checkThresholds(sensorData);

    if (!result.isNormal) {
        const now = Date.now();
        if (now - lastAlertTime < ALERT_COOLDOWN_MS) {
            return { notified: false, reason: 'Cooldown active' };
        }

        const phone = process.env.WHATSAPP_PHONE;
        if (!phone) {
            console.warn('WHATSAPP_PHONE tidak diset.');
            return { notified: false, reason: 'Phone not configured' };
        }

        const message = `*ALERT MONITORING KAKAO*\n\n${result.alerts.join('\n')}\n\nWaktu: ${new Date().toLocaleString('id-ID')}\nDevice: ${sensorData.deviceId || 'ESP32_001'}`;

        const waResult = await sendWhatsAppMessage(phone, message);
        if (waResult.success) {
            lastAlertTime = now;
            return { notified: true, alerts: result.alerts };
        }

        return { notified: false, error: waResult.error };
    }

    return { notified: false, isNormal: true };
};

module.exports = {
    processSensorNotification,
};

