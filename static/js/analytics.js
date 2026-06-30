import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const auth = getAuth();

    onAuthStateChanged(auth, (user) => {
        if (user) {
            initializePerformanceAnalyticGraphs();
            instantiateSystemActivityHeatmap();
        } else {
            window.location.href = "/login";
        }
    });

    function initializePerformanceAnalyticGraphs() {
        // --- 1. Line & Bar Blend Chart: Productivity Trend Velocity Profiles ---
        const trendsCtx = document.getElementById('chart-productivity-trends').getContext('2m');
        new Chart(trendsCtx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
                datasets: [
                    {
                        label: 'Completed Tasks',
                        data: [24, 32, 18, 45, 30, 38],
                        backgroundColor: 'rgba(3, 110, 121, 0.75)',
                        borderRadius: 4
                    },
                    {
                        label: 'Rolling Growth Trend',
                        data: [20, 25, 26, 33, 31, 36],
                        type: 'line',
                        borderColor: '#FFBAD0',
                        borderWidth: 3,
                        pointBackgroundColor: '#FFBAD0',
                        fill: false,
                        tension: 0.3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { font: { family: 'Inter' } } } },
                scales: {
                    y: { grid: { color: 'rgba(16, 42, 67, 0.04)' } },
                    x: { grid: { display: false } }
                }
            }
        });

        // --- 2. Doughnut Chart: Done vs Missed Distribution Ratios ---
        const distributionCtx = document.getElementById('chart-completion-distribution').getContext('2d');
        new Chart(distributionCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed Operations', 'Missed Windows'],
                datasets: [{
                    data: [142, 8],
                    backgroundColor: ['#036E79', '#DC2626'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
                cutout: '75%'
            }
        });

        // --- 3. Horizontal Bar Chart: Key OKR Goals Scale Target Tracking ---
        const goalsCtx = document.getElementById('chart-goal-progression').getContext('2d');
        new Chart(goalsCtx, {
            type: 'bar',
            data: {
                labels: ['Core MVP Platform', 'Latency Optimization', 'Data Architecture Mapping'],
                datasets: [{
                    label: 'Current Completion %',
                    data: [75, 30, 90],
                    backgroundColor: 'rgba(255, 186, 208, 0.85)',
                    borderRadius: 4,
                    barThickness: 16
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { max: 100, grid: { color: 'rgba(16, 42, 67, 0.04)' } },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    function instantiateSystemActivityHeatmap() {
        const gridSink = document.getElementById('heatmap-grid-sink');
        if (!gridSink) return;

        gridSink.innerHTML = '';
        
        // Simulates 168 nodes mapping out contextual density records
        for (let i = 0; i < 168; i++) {
            const cell = document.createElement('div');
            
            // Generates randomized mock intensity weights (0-3) to populate the matrix UI elements
            const pseudoWeight = Math.floor(Math.random() * 4);
            cell.className = `heatmap-node-cell intensity-${pseudoWeight}`;
            
            // Context tooltip marker hints
            cell.title = `Index Window Node [${i}]: Activity Value Weight Level ${pseudoWeight}`;
            gridSink.appendChild(cell);
        }
    }
});