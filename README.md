# IoT Monitoring Pengeringan Biji Kakao

Sistem monitoring IoT untuk pengeringan biji kakao berbasis ESP32, Node.js, MongoDB, dan Socket.io.

## Fitur
- Monitoring suhu & kelembaban real-time
- Analisis kualitas hasil pengeringan
- Notifikasi WhatsApp otomatis saat threshold terlampaui
- Dashboard web interaktif dengan grafik
- Autentikasi admin

## Struktur Folder
```
iot-kakao-monitoring/
├── backend/     # Server Node.js + Express
├── frontend/    # HTML/CSS/JS Dashboard
├── iot-device/  # Kode ESP32 Arduino
```

## Cara Menjalankan

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi Environment
Edit file `.env` sesuai konfigurasi MongoDB dan API WhatsApp Anda.

### 3. Jalankan Server
```bash
npm run dev
```

### 4. Buka Dashboard
Buka `frontend/dashboard.html` di browser (disarankan dengan Live Server).

## IoT Device
Upload `iot-device/esp32.ino` ke board ESP32 Anda. Pastikan WiFi dan endpoint API sudah benar.

## Lisensi
MIT

