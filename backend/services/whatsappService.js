const axios = require('axios');

const sendWhatsAppMessage = async (phone, message) => {
    try {
        const apiKey = process.env.WHATSAPP_API_KEY;
        if (!apiKey) {
            console.warn('WHATSAPP_API_KEY tidak diset, notifikasi tidak dikirim.');
            return { success: false, error: 'API key not configured' };
        }

        // Contoh menggunakan Fonnte API (ganti endpoint jika menggunakan provider lain)
        const response = await axios.post(
            'https://api.fonnte.com/send',
            {
                target: phone,
                message: message,
            },
            {
                headers: {
                    Authorization: apiKey,
                },
            }
        );

        console.log('WhatsApp terkirim:', response.data);
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Gagal kirim WhatsApp:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendWhatsAppMessage,
};

