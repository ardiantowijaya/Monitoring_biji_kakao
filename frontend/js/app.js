const API_URL = '/api';

// Cek auth
const token = localStorage.getItem('token');
if (!token && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'login.html';
}

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });
}

// Live Clock
function updateClock() {
    const clockEl = document.getElementById('liveClock');
    if (clockEl) {
        clockEl.textContent = new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    }
}
setInterval(updateClock, 1000);
updateClock();

// Elemen DOM
const elTemp = document.getElementById('currentTemp');
const elHum = document.getElementById('currentHum');
const elMoisture = document.getElementById('currentMoisture');
const elAirFlow = document.getElementById('currentAirFlow');
const elGas = document.getElementById('currentGas');
const elStatus = document.getElementById('currentStatus');
const elLast = document.getElementById('lastUpdate');
const elHistory = document.getElementById('historyTable');
const elQuality = document.getElementById('qualityResult');
const btnAnalyze = document.getElementById('analyzeBtn');

let sensorChartInstance = null;

// ===== ESP32 CONNECTION TRACKING =====
let lastDataTimestamp = 0;
const ESP32_TIMEOUT_MS = 30000; // 30 detik timeout
let esp32Connected = false;

function setESP32Connected(connected) {
    if (esp32Connected === connected) return;
    esp32Connected = connected;

    const navDot = document.getElementById('navLiveDot');
    const navText = document.getElementById('navLiveText');

    if (connected) {
        document.getElementById('status-system').textContent = 'Online';
        document.getElementById('status-system').className = 'sensor-status good';
        setCardStatus('card-system', { class: 'good' });
        elStatus.textContent = 'Online';
        elStatus.style.color = 'var(--success)';

        // Navbar LIVE indicator ON
        if (navDot) navDot.classList.remove('offline');
        if (navText) navText.textContent = 'LIVE';
    } else {
        document.getElementById('status-system').textContent = 'Offline';
        document.getElementById('status-system').className = 'sensor-status danger';
        setCardStatus('card-system', { class: 'danger' });
        elStatus.textContent = 'Offline';
        elStatus.style.color = 'var(--danger)';
        clearSensorValues();

        // Navbar LIVE indicator OFF
        if (navDot) navDot.classList.add('offline');
        if (navText) navText.textContent = 'OFF';
    }
}

function clearSensorValues() {
    elTemp.textContent = '--';
    elHum.textContent = '--';
    elMoisture.textContent = '--';
    elAirFlow.textContent = '--';
    elGas.textContent = '--';

    ['temp', 'hum', 'moisture', 'airflow', 'gas'].forEach(id => {
        const el = document.getElementById('status-' + id);
        if (el) {
            el.textContent = '--';
            el.className = 'sensor-status';
        }
        setCardStatus('card-' + id, { class: '' });
    });

    elLast.textContent = 'Terakhir update: --';
}

function checkESP32Timeout() {
    const now = Date.now();
    const timeSinceLastData = now - lastDataTimestamp;

    if (esp32Connected && timeSinceLastData > ESP32_TIMEOUT_MS) {
        setESP32Connected(false);
        console.log('[ESP32] Connection lost - no data for', Math.round(timeSinceLastData / 1000), 'seconds');
    }
}

// Check timeout setiap 5 detik
setInterval(checkESP32Timeout, 5000);

// Threshold definitions (match backend)
const THRESHOLDS = {
    temperature: { min: 40, max: 65, optimalMin: 45, optimalMax: 60 },
    humidity: { min: 10, max: 70, optimalMin: 20, optimalMax: 50 },
    moistureContent: { min: 4, max: 10, optimalMin: 6, optimalMax: 8 },
    airFlow: { min: 0.2, max: 4.0, optimalMin: 0.5, optimalMax: 2.5 },
    gasLevel: { min: 0, max: 600, optimalMin: 0, optimalMax: 300 },
};

function getSensorStatus(value, threshold) {
    if (value === undefined || value === null || isNaN(value)) return { text: '--', class: '' };
    if (value >= threshold.optimalMin && value <= threshold.optimalMax) {
        return { text: 'Optimal', class: 'good' };
    }
    if (value >= threshold.min && value <= threshold.max) {
        return { text: 'Normal', class: 'good' };
    }
    return { text: 'Warning', class: 'danger' };
}

function setCardStatus(cardId, status) {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.classList.remove('status-normal', 'status-warning', 'status-danger');
    if (status.class === 'good') {
        card.classList.add('status-normal');
    } else if (status.class === 'warning') {
        card.classList.add('status-warning');
    } else if (status.class === 'danger') {
        card.classList.add('status-danger');
    }
}

// Fetch latest
async function fetchLatest() {
    try {
        const res = await fetch(`${API_URL}/sensors/latest`);
        const json = await res.json();
        if (json.success && json.data) {
            const dataTime = new Date(json.data.createdAt).getTime();
            const ageSeconds = (Date.now() - dataTime) / 1000;

            // Hanya tampilkan di card jika data < 5 detik (sedang live streaming)
            if (ageSeconds < 5) {
                updateDashboard(json.data);
            } else {
                // Data lama di DB, ESP32 tidak aktif saat ini
                setESP32Connected(false);
            }
        } else {
            // No data in database - ESP32 is offline
            setESP32Connected(false);
        }
    } catch (err) {
        console.error('Gagal fetch latest:', err);
        setESP32Connected(false);
    }
}

// Fetch history
async function fetchHistory(limit = 20) {
    try {
        const res = await fetch(`${API_URL}/sensors/history?limit=${limit}`);
        const json = await res.json();
        if (json.success) {
            renderHistory(json.data);
            updateChart(json.data);
        }
    } catch (err) {
        console.error('Gagal fetch history:', err);
    }
}

function updateDashboard(data) {
    if (!data) return;

    // Update timestamp tracking
    const dataTime = new Date(data.createdAt || Date.now()).getTime();
    lastDataTimestamp = dataTime;
    setESP32Connected(true);

    // Update values
    elTemp.textContent = data.temperature !== undefined ? data.temperature : '--';
    elHum.textContent = data.humidity !== undefined ? data.humidity : '--';
    elMoisture.textContent = data.moistureContent !== undefined ? data.moistureContent : '--';
    elAirFlow.textContent = data.airFlow !== undefined ? data.airFlow : '--';
    elGas.textContent = data.gasLevel !== undefined ? data.gasLevel : '--';

    const temp = parseFloat(data.temperature);
    const hum = parseFloat(data.humidity);
    const moisture = parseFloat(data.moistureContent);
    const airFlow = parseFloat(data.airFlow);
    const gas = parseFloat(data.gasLevel);

    // Individual sensor statuses
    const tempStatus = getSensorStatus(temp, THRESHOLDS.temperature);
    const humStatus = getSensorStatus(hum, THRESHOLDS.humidity);
    const moistureStatus = getSensorStatus(moisture, THRESHOLDS.moistureContent);
    const airFlowStatus = getSensorStatus(airFlow, THRESHOLDS.airFlow);
    const gasStatus = getSensorStatus(gas, THRESHOLDS.gasLevel);

    document.getElementById('status-temp').textContent = tempStatus.text;
    document.getElementById('status-temp').className = 'sensor-status ' + tempStatus.class;
    setCardStatus('card-temp', tempStatus);

    document.getElementById('status-hum').textContent = humStatus.text;
    document.getElementById('status-hum').className = 'sensor-status ' + humStatus.class;
    setCardStatus('card-hum', humStatus);

    document.getElementById('status-moisture').textContent = moistureStatus.text;
    document.getElementById('status-moisture').className = 'sensor-status ' + moistureStatus.class;
    setCardStatus('card-moisture', moistureStatus);

    document.getElementById('status-airflow').textContent = airFlowStatus.text;
    document.getElementById('status-airflow').className = 'sensor-status ' + airFlowStatus.class;
    setCardStatus('card-airflow', airFlowStatus);

    document.getElementById('status-gas').textContent = gasStatus.text;
    document.getElementById('status-gas').className = 'sensor-status ' + gasStatus.class;
    setCardStatus('card-gas', gasStatus);

    // Overall system status
    const allOptimal = tempStatus.class === 'good' && humStatus.class === 'good' &&
        moistureStatus.class === 'good' && airFlowStatus.class === 'good' &&
        gasStatus.class === 'good';

    const allNormal = tempStatus.class !== 'danger' && humStatus.class !== 'danger' &&
        moistureStatus.class !== 'danger' && airFlowStatus.class !== 'danger' &&
        gasStatus.class !== 'danger';

    if (allOptimal) {
        elStatus.textContent = 'Optimal';
        elStatus.style.color = 'var(--success)';
    } else if (allNormal) {
        elStatus.textContent = 'Normal';
        elStatus.style.color = 'var(--success)';
    } else {
        elStatus.textContent = 'Warning';
        elStatus.style.color = 'var(--danger)';
    }

    elLast.textContent = 'Terakhir update: ' + new Date(data.createdAt).toLocaleString('id-ID');
}

async function deleteSensorData(id, rowEl) {
    if (!confirm('Yakin ingin menghapus data sensor ini?')) return;

    rowEl.classList.add('deleting');
    try {
        const res = await fetch(`${API_URL}/sensors/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        const json = await res.json();
        if (json.success) {
            rowEl.remove();
        } else {
            alert(json.message || 'Gagal menghapus data');
            rowEl.classList.remove('deleting');
        }
    } catch (err) {
        alert('Terjadi kesalahan saat menghapus data');
        rowEl.classList.remove('deleting');
    }
}

function renderHistory(data) {
    if (!elHistory) return;
    elHistory.innerHTML = '';
    const reversed = [...data].reverse();
    reversed.forEach((item) => {
        const tr = document.createElement('tr');
        tr.dataset.id = item._id;
        tr.innerHTML = `
      <td>${new Date(item.createdAt).toLocaleString('id-ID')}</td>
      <td>${item.temperature} °C</td>
      <td>${item.humidity} %</td>
      <td>${item.moistureContent ?? 0} %</td>
      <td>${item.airFlow ?? 0} m/s</td>
      <td>${item.gasLevel ?? 0} ppm</td>
      <td>${item.deviceId || 'ESP32_001'}</td>
      <td><button class="btn-delete" title="Hapus">🗑️ Hapus</button></td>
    `;
        const btnDelete = tr.querySelector('.btn-delete');
        btnDelete.addEventListener('click', () => deleteSensorData(item._id, tr));
        elHistory.appendChild(tr);
    });
}

// Socket.io real-time
const socket = io();

socket.on('connect', () => {
    console.log('Socket connected');
});

socket.on('sensor-update', (data) => {
    updateDashboard(data);
    fetchHistory(20);
});

// Analisis kualitas
if (btnAnalyze) {
    btnAnalyze.addEventListener('click', async () => {
        btnAnalyze.disabled = true;
        btnAnalyze.innerHTML = '<span>⏳</span> Menganalisis...';

        try {
            const sessionId = 'SESSION_' + Date.now();
            const res = await fetch(`${API_URL}/quality/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ sessionId, deviceId: 'ESP32_001' }),
            });

            const json = await res.json();
            if (json.success) {
                const q = json.data;
                const gradeLower = q.grade.toLowerCase();

                // Determine bar colors based on optimal ranges
                const tempPct = Math.min(100, Math.max(0, ((q.averageTemperature - 40) / 25) * 100));
                const humPct = Math.min(100, Math.max(0, (q.averageHumidity / 70) * 100));
                const moistPct = Math.min(100, Math.max(0, ((q.averageMoistureContent - 4) / 6) * 100));
                const airPct = Math.min(100, Math.max(0, (q.averageAirFlow / 4) * 100));
                const gasPct = Math.min(100, Math.max(0, (q.averageGasLevel / 600) * 100));

                const tempBarClass = q.averageTemperature >= 45 && q.averageTemperature <= 60 ? 'good' : (q.averageTemperature >= 40 && q.averageTemperature <= 65 ? 'warning' : 'danger');
                const humBarClass = q.averageHumidity >= 20 && q.averageHumidity <= 50 ? 'good' : (q.averageHumidity >= 10 && q.averageHumidity <= 70 ? 'warning' : 'danger');
                const moistBarClass = q.averageMoistureContent >= 6 && q.averageMoistureContent <= 8 ? 'good' : (q.averageMoistureContent >= 4 && q.averageMoistureContent <= 10 ? 'warning' : 'danger');
                const airBarClass = q.averageAirFlow >= 0.5 && q.averageAirFlow <= 2.5 ? 'good' : (q.averageAirFlow >= 0.2 && q.averageAirFlow <= 4.0 ? 'warning' : 'danger');
                const gasBarClass = q.averageGasLevel <= 300 ? 'good' : (q.averageGasLevel <= 600 ? 'warning' : 'danger');

                const recIcon = gradeLower === 'a' ? '✅' : (gradeLower === 'b' ? '⚠️' : (gradeLower === 'c' ? '🔶' : '❌'));

                elQuality.classList.remove('hidden');
                elQuality.innerHTML = `
                    <div class="quality-header grade-${gradeLower}">
                        <div class="grade-badge">${q.grade}</div>
                        <div class="grade-info">
                            <h4>Grade Kualitas ${q.grade}</h4>
                            <p>Status: ${q.status} | Durasi: ${q.durationHours} jam</p>
                        </div>
                    </div>
                    <div class="quality-body">
                        <div class="quality-metrics">
                            <div class="metric-item">
                                <div class="metric-label">🌡️ Rata-rata Suhu</div>
                                <div class="metric-value">${q.averageTemperature} °C</div>
                                <div class="metric-bar-bg"><div class="metric-bar-fill ${tempBarClass}" style="width:${tempPct}%"></div></div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-label">💧 Rata-rata Kelembaban</div>
                                <div class="metric-value">${q.averageHumidity} %</div>
                                <div class="metric-bar-bg"><div class="metric-bar-fill ${humBarClass}" style="width:${humPct}%"></div></div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-label">🌱 Rata-rata Kadar Air</div>
                                <div class="metric-value">${q.averageMoistureContent} %</div>
                                <div class="metric-bar-bg"><div class="metric-bar-fill ${moistBarClass}" style="width:${moistPct}%"></div></div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-label">🌬️ Rata-rata Sirkulasi</div>
                                <div class="metric-value">${q.averageAirFlow} m/s</div>
                                <div class="metric-bar-bg"><div class="metric-bar-fill ${airBarClass}" style="width:${airPct}%"></div></div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-label">☁️ Rata-rata Gas</div>
                                <div class="metric-value">${q.averageGasLevel} ppm</div>
                                <div class="metric-bar-bg"><div class="metric-bar-fill ${gasBarClass}" style="width:${gasPct}%"></div></div>
                            </div>
                        </div>
                        <div class="quality-recommendation grade-${gradeLower}">
                            <div class="rec-icon">${recIcon}</div>
                            <div class="rec-content">
                                <h5>Rekomendasi</h5>
                                <p>${q.recommendation}</p>
                            </div>
                        </div>
                    </div>
                    <div class="quality-footer">
                        <span>📅 Analisis pada ${new Date().toLocaleString('id-ID')}</span>
                        <span>🔖 Session: ${q.sessionId}</span>
                    </div>
                `;
            } else {
                alert(json.message || 'Gagal analisis');
            }
        } catch (err) {
            alert('Terjadi kesalahan saat analisis');
        } finally {
            btnAnalyze.disabled = false;
            btnAnalyze.innerHTML = '<span>🚀</span> Jalankan Analisis';
        }
    });
}

// Inisialisasi - set ESP32 as offline initially, cards kosong
setESP32Connected(false);
fetchHistory(20);
// fetchLatest() TIDAK dipanggil — card hanya terisi saat ESP32 kirim data real-time via Socket.io

