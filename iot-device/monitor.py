"""
IoT Monitoring Pengeringan Biji Kakao - Python Device Simulator
===============================================================
Script Python untuk mensimulasikan perangkat ESP32 mengirim data sensor
ke backend API. Bisa juga dimodifikasi untuk membaca data dari Arduino
via Serial Port.

Usage:
    python monitor.py

Fitur:
    - Mensimulasikan 5 sensor: suhu, kelembaban, kadar air, sirkulasi, gas
    - Mengirim data ke backend API setiap interval
    - Menampilkan data di terminal dengan format rapi
    - Support untuk koneksi serial ke Arduino/ESP32
"""

import requests
import time
import random
import json
import sys
from datetime import datetime

# ===== KONFIGURASI =====
API_URL = "http://localhost:3000/api/sensors"
DEVICE_ID = "ESP32_001"
INTERVAL = 10  # detik antar pengiriman

# Mode: "SIMULASI" atau "SERIAL"
MODE = "SIMULASI"

# Konfigurasi Serial (gunakan jika MODE = "SERIAL")
SERIAL_PORT = "COM3"  # Ganti sesuai port Arduino/ESP32 di Windows
# SERIAL_PORT = "/dev/ttyUSB0"  # Untuk Linux/Mac
BAUD_RATE = 115200

# Rentang nilai sensor untuk simulasi
SIMULATION_RANGES = {
    "temperature": (45, 60),      # °C
    "humidity": (25, 45),         # %
    "moistureContent": (6, 8),    # %
    "airFlow": (0.8, 2.2),        # m/s
    "gasLevel": (80, 250),        # ppm
}


def get_timestamp():
    """Return formatted timestamp string."""
    return datetime.now().strftime("%H:%M:%S")


def print_header():
    """Print banner aplikasi."""
    print("=" * 70)
    print("   🍫  KakaoMonitor - Python Device Monitor")
    print("   IoT Monitoring Pengeringan Biji Kakao")
    print("=" * 70)
    print(f"   Mode      : {MODE}")
    print(f"   API URL   : {API_URL}")
    print(f"   Device ID : {DEVICE_ID}")
    print(f"   Interval  : {INTERVAL} detik")
    print("=" * 70)
    print()


def print_sensor_data(data):
    """Print data sensor dengan format rapi."""
    print(f"[{get_timestamp()}] 📊 Data Sensor:")
    print(f"   🌡️  Suhu Pengeringan : {data['temperature']:.1f} °C")
    print(f"   💧 Kelembaban Udara  : {data['humidity']:.1f} %")
    print(f"   🌱 Kadar Air Biji    : {data['moistureContent']:.1f} %")
    print(f"   🌬️  Sirkulasi Udara   : {data['airFlow']:.2f} m/s")
    print(f"   ☁️  Gas Fermentasi    : {data['gasLevel']:.0f} ppm")
    print()


def generate_simulated_data():
    """Generate simulated sensor data."""
    return {
        "deviceId": DEVICE_ID,
        "temperature": round(random.uniform(*SIMULATION_RANGES["temperature"]), 1),
        "humidity": round(random.uniform(*SIMULATION_RANGES["humidity"]), 1),
        "moistureContent": round(random.uniform(*SIMULATION_RANGES["moistureContent"]), 1),
        "airFlow": round(random.uniform(*SIMULATION_RANGES["airFlow"]), 2),
        "gasLevel": round(random.uniform(*SIMULATION_RANGES["gasLevel"]), 0),
    }


def send_data(data):
    """Kirim data ke backend API."""
    try:
        response = requests.post(
            API_URL,
            json=data,
            headers={"Content-Type": "application/json"},
            timeout=5
        )

        if response.status_code == 201:
            result = response.json()
            print(f"[{get_timestamp()}] ✅ Data terkirim (HTTP {response.status_code})")

            # Tampilkan notifikasi jika ada alert
            if result.get("notification"):
                notif = result["notification"]
                if notif.get("notified"):
                    print(f"   🚨 ALERT WhatsApp terkirim!")
                    for alert in notif.get("alerts", []):
                        print(f"      ⚠️  {alert}")
                elif notif.get("isNormal"):
                    print(f"   ✓ Semua parameter normal")

            return True
        else:
            print(f"[{get_timestamp()}] ❌ Gagal kirim (HTTP {response.status_code})")
            print(f"   Response: {response.text}")
            return False

    except requests.exceptions.ConnectionError:
        print(f"[{get_timestamp()}] ❌ Koneksi gagal. Pastikan backend berjalan di {API_URL}")
        return False
    except Exception as e:
        print(f"[{get_timestamp()}] ❌ Error: {e}")
        return False


def read_from_serial():
    """Baca data dari Serial Port (Arduino/ESP32)."""
    try:
        import serial
    except ImportError:
        print("[!] Module 'pyserial' belum terinstall.")
        print("    Install dengan: pip install pyserial")
        sys.exit(1)

    try:
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
        print(f"[{get_timestamp()}] 🔌 Terhubung ke {SERIAL_PORT} @ {BAUD_RATE} baud")

        while True:
            if ser.in_waiting > 0:
                line = ser.readline().decode('utf-8').strip()
                try:
                    data = json.loads(line)
                    print_sensor_data(data)
                    send_data(data)
                except json.JSONDecodeError:
                    print(f"[{get_timestamp()}] ⚠️  Data tidak valid: {line}")
    except serial.SerialException as e:
        print(f"[{get_timestamp()}] ❌ Gagal buka serial port: {e}")
        sys.exit(1)


def run_simulation():
    """Jalankan mode simulasi."""
    print_header()
    print("[{0}] 🚀 Memulai pengiriman data simulasi...\n".format(get_timestamp()))

    while True:
        data = generate_simulated_data()
        print_sensor_data(data)
        send_data(data)
        print("-" * 50)
        time.sleep(INTERVAL)


def main():
    """Entry point."""
    if MODE.upper() == "SERIAL":
        read_from_serial()
    else:
        run_simulation()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[{0}] 👋 Monitor dihentikan oleh user.".format(get_timestamp()))
        sys.exit(0)

