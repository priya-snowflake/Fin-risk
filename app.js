// Default configuration for Chart.js to match dark theme
Chart.defaults.color = '#94A3B8';
Chart.defaults.font.family = "'Inter', sans-serif";

let riskChart;

// Format currency
const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

// Format percentage
const formatPercent = (value) => {
    return new Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value / 100);
};

// Fetch data and initialize
async function initDashboard() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        updateKPIs(data.kpis);
        renderChart(data.chartData);
        renderRiskFactors(data.riskFactors);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Fallback or error state could be implemented here
    }
}

function updateKPIs(kpis) {
    // VaR
    document.getElementById('kpi-var').textContent = formatCurrency(kpis.var.value);
    document.getElementById('kpi-var-change').textContent = formatPercent(Math.abs(kpis.var.change));
    
    // Exposure
    document.getElementById('kpi-exposure').textContent = formatCurrency(kpis.exposure.value);
    document.getElementById('kpi-exposure-change').textContent = formatPercent(Math.abs(kpis.exposure.change));
    
    // Beta
    document.getElementById('kpi-beta').textContent = kpis.beta.value.toFixed(2);
    document.getElementById('kpi-beta-change').textContent = (kpis.beta.change > 0 ? '+' : '') + kpis.beta.change.toFixed(2);
}

function renderChart(data) {
    const ctx = document.getElementById('riskChart').getContext('2d');
    
    // Create gradient for VaR line
    const gradientVaR = ctx.createLinearGradient(0, 0, 0, 400);
    gradientVaR.addColorStop(0, 'rgba(239, 68, 68, 0.5)'); // Red
    gradientVaR.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

    // Create gradient for Volatility
    const gradientVol = ctx.createLinearGradient(0, 0, 0, 400);
    gradientVol.addColorStop(0, 'rgba(59, 130, 246, 0.5)'); // Blue
    gradientVol.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    if (riskChart) {
        riskChart.destroy();
    }

    riskChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [
                {
                    label: 'Value at Risk (VaR)',
                    data: data.var,
                    borderColor: '#EF4444',
                    backgroundColor: gradientVaR,
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y'
                },
                {
                    label: 'Portfolio Volatility',
                    data: data.volatility,
                    borderColor: '#3B82F6',
                    backgroundColor: gradientVol,
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y1'
                }
            ]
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
                        boxWidth: 8,
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(19, 26, 42, 0.9)',
                    titleColor: '#FFFFFF',
                    bodyColor: '#94A3B8',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += context.datasetIndex === 0 
                                    ? formatCurrency(context.parsed.y)
                                    : formatPercent(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false,
                    }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'VaR ($)',
                        color: '#64748B'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        drawBorder: false,
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value / 1000 + 'k';
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Volatility (%)',
                        color: '#64748B'
                    },
                    grid: {
                        drawOnChartArea: false,
                    },
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function renderRiskFactors(factors) {
    const container = document.getElementById('factor-list');
    container.innerHTML = '';

    factors.forEach(factor => {
        let riskClass = 'medium';
        if (factor.impact > 15) riskClass = 'high';
        if (factor.impact < 5) riskClass = 'low';

        // Map sector to phosphor icon
        let iconClass = 'ph-buildings';
        if(factor.name.includes('Tech')) iconClass = 'ph-cpu';
        if(factor.name.includes('Interest')) iconClass = 'ph-bank';
        if(factor.name.includes('Energy')) iconClass = 'ph-lightning';

        const item = document.createElement('div');
        item.className = 'factor-item';
        item.innerHTML = `
            <div class="factor-info">
                <div class="factor-icon">
                    <i class="ph ${iconClass}"></i>
                </div>
                <div class="factor-details">
                    <h4>${factor.name}</h4>
                    <p>${factor.type}</p>
                </div>
            </div>
            <div class="factor-value">
                <h4>${formatCurrency(factor.exposure)}</h4>
                <p class="${riskClass}">${factor.impact}% impact</p>
            </div>
        `;
        container.appendChild(item);
    });
}

// Filter button interactivity
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        e.target.classList.add('active');
        // In a real app, this would fetch new data
        // For now, we'll just re-render with a slight random variation to simulate change
        fetch('data.json')
            .then(res => res.json())
            .then(data => {
                const variedData = { ...data.chartData };
                variedData.var = variedData.var.map(v => v * (1 + (Math.random() * 0.1 - 0.05)));
                renderChart(variedData);
            });
    });
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initDashboard);
