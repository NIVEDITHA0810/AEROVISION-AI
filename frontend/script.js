
// AeroVision AI - Dashboard functionality

// 1. Sample pollution readings
const pollutionData = {
    aqi: 78,
    pm25: 32,
    pm10: 65,
    temperature: 29
};

// Display readings
document.getElementById("aqi").textContent = pollutionData.aqi;
document.getElementById("pm25").textContent = pollutionData.pm25;
document.getElementById("pm10").textContent = pollutionData.pm10;
document.getElementById("temperature").textContent =
    pollutionData.temperature;

document.getElementById("aqi-label").textContent = "Moderate";

// 2. Pollution monitoring chart
const chartCanvas = document.getElementById("pollutionChart");

new Chart(chartCanvas, {
    type: "line",

    data: {
        labels: [
            "6 AM",
            "8 AM",
            "10 AM",
            "12 PM",
            "2 PM",
            "4 PM",
            "6 PM"
        ],

        datasets: [{
            label: "PM2.5 Levels",
            data: [18, 24, 35, 42, 38, 30, 25],

            borderColor: "#38d9a9",
            backgroundColor: "rgba(56, 217, 169, 0.15)",
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                labels: {
                    color: "#e5edf7"
                }
            }
        },

        scales: {
            x: {
                ticks: {
                    color: "#a8b8cb"
                }
            },

            y: {
                beginAtZero: true,
                ticks: {
                    color: "#a8b8cb"
                }
            }
        }
    }
});

// 3. Demo AI prediction
document.getElementById("predictBtn").addEventListener("click", function () {

    const result = document.getElementById("predictionResult");

    result.textContent = "Analysing pollution patterns...";

    setTimeout(function () {
        result.textContent =
            "Demo Prediction: AQI may remain around 80. Moderate air quality expected.";
    }, 1000);

});

// 4. Console confirmation
console.log("AeroVision AI dashboard loaded successfully!");
