
const API_BASE_URL =
    "https://aerovision-backend-jzs0.onrender.com";

// 1. FETCH POLLUTION DATA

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

        document.getElementById("pm25").textContent =
            data.average_PM2_5 ?? "--";

        document.getElementById("pm10").textContent =
            data.average_PM10 ?? "--";

        console.log("Pollution data loaded:", data);

    } catch (error) {
        console.error("Pollution API error:", error);
    }
}

getPollutionData();


// 2. POLLUTION CHART

const chartCanvas =
    document.getElementById("pollutionChart");

if (chartCanvas && typeof Chart !== "undefined") {

    new Chart(chartCanvas, {
        type: "line",

        data: {
            labels: [
                "06:00", "08:00", "10:00",
                "12:00", "14:00", "16:00", "18:00"
            ],

            datasets: [{
                label: "PM2.5 (illustrative data)",
                data: [18, 24, 35, 42, 38, 30, 25],
                borderColor: "#c45b36",
                backgroundColor: "rgba(196, 91, 54, 0.12)",
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: "#c45b36",
                pointBorderColor: "#faf8f2",
                pointBorderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#827d70",
                        font: {
                            family: "DM Sans",
                            size: 11
                        }
                    }
                },

                tooltip: {
                    backgroundColor: "#24251f",
                    titleFont: { family: "DM Sans" },
                    bodyFont: { family: "DM Sans" }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#827d70",
                        font: {
                            family: "DM Mono",
                            size: 10
                        }
                    },
                    grid: { display: false },
                    border: { color: "#d9d1c3" }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#827d70",
                        font: {
                            family: "DM Mono",
                            size: 10
                        }
                    },
                    grid: { color: "#e8e1d3" },
                    border: { display: false }
                }
            }
        }
    });

} else {
    console.warn("Chart.js or chart canvas not found.");
}


// 3. DEMONSTRATION PREDICTION

const predictBtn =
    document.getElementById("predictBtn");

if (predictBtn) {
    predictBtn.addEventListener("click", function () {

        const result =
            document.getElementById("predictionResult");

        if (!result) return;

        result.textContent =
            "Analysing illustrative pollution patterns...";

        setTimeout(function () {
            result.textContent =
                "Demonstration only: this is sample output, not a prediction from the integrated machine-learning model.";
        }, 1000);
    });
}


// 4. BENGALURU MAP

const mapContainer =
    document.getElementById("pollutionMap");

if (mapContainer && typeof L !== "undefined") {

    const map = L.map("pollutionMap").setView(
        [12.9716, 77.5946],
        11
    );

    L.tileLayer(
        "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(map);

    const cityMarker = L.circleMarker(
        [12.9716, 77.5946],
        {
            radius: 9,
            color: "#c45b36",
            weight: 2,
            fillColor: "#c45b36",
            fillOpacity: 0.8
        }
    ).addTo(map);

    cityMarker.bindPopup(
        "<b>Bengaluru</b><br>City reference location"
    );

    console.log("Bengaluru map initialized.");

} else {
    console.warn("Leaflet or map container not found.");
}


// 5. NAVIGATION ACTIVE STATE

const navLinks =
    document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


// 6. DASHBOARD STATUS

console.log("AeroVision — Urban Atmosphere Atlas loaded.");
