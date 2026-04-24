function updateChart(data) {
    const ctx = document.getElementById('sensorChart');
    if (!ctx) return;

    const labels = data.map((d) =>
        new Date(d.createdAt).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
        })
    );
    const temps = data.map((d) => d.temperature);
    const hums = data.map((d) => d.humidity);
    const moistures = data.map((d) => d.moistureContent ?? 0);

    if (sensorChartInstance) {
        sensorChartInstance.destroy();
    }

    sensorChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Suhu (°C)',
                    data: temps,
                    borderColor: '#e65100',
                    backgroundColor: 'rgba(230, 81, 0, 0.08)',
                    borderWidth: 2.5,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#e65100',
                },
                {
                    label: 'Kelembaban (%)',
                    data: hums,
                    borderColor: '#0277bd',
                    backgroundColor: 'rgba(2, 119, 189, 0.08)',
                    borderWidth: 2.5,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#0277bd',
                },
                {
                    label: 'Kadar Air (%)',
                    data: moistures,
                    borderColor: '#2e7d32',
                    backgroundColor: 'rgba(46, 125, 50, 0.08)',
                    borderWidth: 2.5,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#2e7d32',
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20,
                        font: {
                            family: "'Inter', sans-serif",
                            size: 12,
                        },
                    },
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 46, 0.9)',
                    titleFont: { family: "'Inter', sans-serif", size: 13 },
                    bodyFont: { family: "'Inter', sans-serif", size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true,
                },
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(0,0,0,0.04)',
                    },
                    ticks: {
                        font: { family: "'Inter', sans-serif", size: 11 },
                        color: '#6c757d',
                    },
                },
                y: {
                    grid: {
                        color: 'rgba(0,0,0,0.04)',
                    },
                    ticks: {
                        font: { family: "'Inter', sans-serif", size: 11 },
                        color: '#6c757d',
                    },
                    title: {
                        display: true,
                        text: 'Nilai',
                        font: { family: "'Inter', sans-serif", size: 12, weight: 500 },
                        color: '#6c757d',
                    },
                },
            },
        },
    });
}

