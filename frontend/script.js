
// ==========================================
// AEROVISION AI - DASHBOARD
// ==========================================


// ==========================================
// 1. CONNECT TO BACKEND
// ==========================================

const API_BASE_URL =
    "https://aerovision-backend-jzs0.onrender.com";


// ==========================================
// 2. FETCH POLLUTION DATA
// ==========================================

async function getPollutionData() {

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/pollution`
        );

        if (!response.ok) {
            throw new Error("Could not fetch pollution data");
        }

        const result = await response.json();

        if (result.status !== "success" || !result.summary) {
            throw new Error("Pollution data unavailable");
        }

        const data = result.summary;

        // Display actual backend values

        document.getElementById("pm25").textContent =
            data.average_PM2_5 ?? "--";

        document.getElementById("pm10").textContent =
            data.average_PM10 ?? "--";

        console.log("Backend pollution data:", data);

    }

    catch (error) {

        console.error("Backend error:", error);

    }

}

getPollutionData();


// ==========================================
// 3. POLLUTION MONITORING CHART
// ==========================================

const chartCanvas =
    document.getElementById("pollutionChart");

if (chartCanvas && typeof Chart !== "undefined") {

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

                label: "PM2.5 Levels (Sample Data)",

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

}

else {

    console.warn("Chart.js or chart canvas not found.");

}


// ==========================================
// 4. DEMO AI PREDICTION
// ==========================================

const predictBtn =
    document.getElementById("predictBtn");

if (predictBtn) {

    predictBtn.addEventListener("click", function () {

        const result =
            document.getElementById("predictionResult");

        if (!result) return;

        result.textContent =
            "Analysing pollution patterns...";

        setTimeout(function () {

            result.textContent =
                "Demo Prediction: AQI may remain around 80. Moderate air quality expected. This is sample output, not an actual ML prediction.";

        }, 1000);

    });

}


// ==========================================
// 5. BENGALURU INTERACTIVE MAP
// ==========================================

const mapContainer =
    document.getElementById("pollutionMap");

if (mapContainer && typeof L !== "undefined") {

    // Initialize Bengaluru map

    const map = L.map("pollutionMap").setView(
        [12.9716, 77.5946],
        11
    );

    // OpenStreetMap alternative tile provider
    // No API key normally required

    L.tileLayer(
        "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
        {

            attribution:
                "&copy; OpenStreetMap contributors",

            maxZoom: 19,

            crossOrigin: true

        }
    ).addTo(map);

    // Add Bengaluru marker

    L.marker([12.9716, 77.5946])

        .addTo(map)

        .bindPopup(
            "<b>Bengaluru</b><br>Air Pollution Monitoring"
        )

        .openPopup();

    console.log(
        "Bengaluru interactive map initialized!"
    );

}

else {

    console.warn(
        "Leaflet or pollution map container not found."
    );

}


// ==========================================
// 6. DASHBOARD LOADED
// ==========================================

console.log(
    "AeroVision AI dashboard loaded successfully!"
);
