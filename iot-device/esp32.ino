/*
  IoT Monitoring Pengeringan Biji Kakao - ESP32 Sketch
  Sensor:
    - DHT22 (AM2302)     : suhu & kelembaban udara
    - Capacitive Soil    : kadar air biji kakao (simulasi/analog)
    - YS-201 / Anemometer: sirkulasi udara (simulasi/analog)
    - MQ-135             : gas hasil fermentasi (simulasi/analog)
  Kirim data ke backend API setiap 10 detik
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// ===== KONFIGURASI =====
const char *ssid = "YOUR_WIFI_SSID";
const char *password = "YOUR_WIFI_PASSWORD";

// Ganti dengan IP/URL server backend Anda
const char *serverUrl = "http://192.168.1.100:5000/api/sensors";

const char *deviceId = "ESP32_001";

// Interval pengiriman data (ms)
const unsigned long sendInterval = 10000;

// Pin DHT22
#define DHTPIN 4
#define DHTTYPE DHT22

// Pin sensor tambahan (ganti sesuai hardware)
#define MOISTURE_PIN 34 // Capacitive soil moisture sensor (analog)
#define AIRFLOW_PIN 35  // Anemometer / airflow sensor (analog)
#define GAS_PIN 32      // MQ-135 (analog)

DHT dht(DHTPIN, DHTTYPE);

unsigned long lastSendTime = 0;

void setup()
{
    Serial.begin(115200);
    delay(1000);

    dht.begin();
    pinMode(MOISTURE_PIN, INPUT);
    pinMode(AIRFLOW_PIN, INPUT);
    pinMode(GAS_PIN, INPUT);

    WiFi.begin(ssid, password);
    Serial.print("Menghubungkan ke WiFi");
    while (WiFi.status() != WL_CONNECTED)
    {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
}

void loop()
{
    if (millis() - lastSendTime >= sendInterval)
    {
        float temperature = dht.readTemperature();
        float humidity = dht.readHumidity();

        // Baca sensor tambahan (gunakan map sesuai karakteristik sensor Anda)
        int moistureRaw = analogRead(MOISTURE_PIN);
        int airFlowRaw = analogRead(AIRFLOW_PIN);
        int gasRaw = analogRead(GAS_PIN);

        // Konversi ke satuan yang relevan (sesuaikan kalibrasi)
        float moistureContent = map(moistureRaw, 0, 4095, 0, 100); // 0-100%
        float airFlow = map(airFlowRaw, 0, 4095, 0, 50) / 10.0;    // 0-5.0 m/s
        float gasLevel = map(gasRaw, 0, 4095, 0, 1000);            // 0-1000 ppm

        if (isnan(temperature) || isnan(humidity))
        {
            Serial.println("Gagal membaca sensor DHT22!");
        }
        else
        {
            Serial.print("Suhu: ");
            Serial.print(temperature);
            Serial.print(" °C | Kelembaban: ");
            Serial.print(humidity);
            Serial.print(" % | Kadar Air: ");
            Serial.print(moistureContent);
            Serial.print(" % | Sirkulasi: ");
            Serial.print(airFlow);
            Serial.print(" m/s | Gas: ");
            Serial.print(gasLevel);
            Serial.println(" ppm");

            sendDataToServer(temperature, humidity, moistureContent, airFlow, gasLevel);
        }

        lastSendTime = millis();
    }
}

void sendDataToServer(float temperature, float humidity, float moistureContent, float airFlow, float gasLevel)
{
    if (WiFi.status() == WL_CONNECTED)
    {
        HTTPClient http;
        http.begin(serverUrl);
        http.addHeader("Content-Type", "application/json");

        String jsonPayload = "{";
        jsonPayload += "\"deviceId\":\"" + String(deviceId) + "\",";
        jsonPayload += "\"temperature\":" + String(temperature) + ",";
        jsonPayload += "\"humidity\":" + String(humidity) + ",";
        jsonPayload += "\"moistureContent\":" + String(moistureContent) + ",";
        jsonPayload += "\"airFlow\":" + String(airFlow) + ",";
        jsonPayload += "\"gasLevel\":" + String(gasLevel);
        jsonPayload += "}";

        Serial.print("Mengirim data: ");
        Serial.println(jsonPayload);

        int httpResponseCode = http.POST(jsonPayload);

        if (httpResponseCode > 0)
        {
            String response = http.getString();
            Serial.print("HTTP Response code: ");
            Serial.println(httpResponseCode);
            Serial.println(response);
        }
        else
        {
            Serial.print("Error pada pengiriman: ");
            Serial.println(httpResponseCode);
        }

        http.end();
    }
    else
    {
        Serial.println("WiFi tidak terhubung, gagal mengirim data.");
    }
}
