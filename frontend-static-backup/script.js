
const API_BASE_URL =
    "https://aerovision-backend-jzs0.onrender.com";

const BENGALURU_LAT = 12.9716;
const BENGALURU_LON = 77.5946;


// ==========================================
// 1. UPDATE DASHBOARD VALUES
// ==========================================

function updateValue(id, value) {
    const element = document.getElementById(id);

    if (element && value !== null && value !== undefined) {
        element.textContent = value;
    }
}


// ==========================================
// 2. FETCH POLLUTION DATA
// ==========================================

async function getPollutionData() {

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/pollution`
        );

        if (!response.ok) {
            throw new Error(`Pollution API error: ${response.status}`);
        }

        // Backend returns a direct JSON object.
        // It does NOT return result.summary.

        const data = await response.json();

        console.log("Pollution data loaded:", data);

        updateValue("pm25", data.average_pm25?.toFixed(2));
        updateValue("pm10", data.average_pm10?.toFixed(2));

        // Calculate estimated US AQI using PM2.5.

        if (data.average_pm25 !== null &&
            data.average_pm25 !== undefined) {

            const aqi = calculatePM25AQI(data.average_pm25);

            updateValue("aqi", aqi);

            const aqiLabel = document.getElementById("aqi-label");

            if (aqiLabel) {
                aqiLabel.textContent = "Estimated US AQI";
            }
        }

    } catch (error) {

        console.error("Pollution API error:", error);

    }
}


// ==========================================
// 3. CALCULATE ESTIMATED US AQI
// ==========================================

function calculatePM25AQI(pm25) {

    const breakpoints = [
        [0.0, 9.0, 0, 50],
        [9.1, 35.4, 51, 100],
        [35.5, 55.4, 101, 150],
        [55.5, 125.4, 151, 200],
        [125.5, 225.4, 201, 300],
        [225.5, 325.4, 301, 500]
    ];

    const concentration = Math.floor(pm25 * 10) / 10;

    for (const bp of breakpoints) {

        const [cLow, cHigh, iLow, iHigh] = bp;

        if (concentration >= cLow && concentration <= cHigh) {

            const aqi =
                ((iHigh - iLow) / (cHigh - cLow)) *
                (concentration - cLow) + iLow;

            return Math.round(aqi);
        }
    }

    return concentration > 325.4 ? 500 : 0;
}


// ==========================================
// 4. FETCH BENGALURU TEMPERATURE
// ==========================================

async function getWeatherData() {

    try {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${BENGALURU_LAT}&longitude=${BENGALURU_LON}&current=temperature_2m&timezone=Asia%2FKolkata`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather API unavailable");
        }

        const data = await response.json();

        const temperature = data.current.temperature_2m;

        updateValue("temperature", temperature);

        console.log("Temperature loaded:", temperature);

    } catch (error) {

        console.error("Weather API error:", error);

    }
}


// ==========================================
// 5. LOAD DASHBOARD DATA
// ==========================================

getPollutionData();
getWeatherData();


// ==========================================
// 6. POLLUTION CHART
// ==========================================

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


// ==========================================
// 7. DEMONSTRATION PREDICTION
// ==========================================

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


// ==========================================
// 8. SATELLITE 3D BENGALURU MAP
// ==========================================

const mapContainer =
    document.getElementById("pollutionMap");

const maplibregl = window.maplibregl;

if (mapContainer && maplibregl) {

    const bengaluruCoordinates = [
        BENGALURU_LON,
        BENGALURU_LAT
    ];

    const map = new maplibregl.Map({

        container: "pollutionMap",

        style: "https://tiles.openfreemap.org/styles/liberty",

        center: bengaluruCoordinates,

        zoom: 15,

        pitch: 60,

        bearing: -20,

        maxPitch: 75,

        canvasContextAttributes: {
            antialias: true
        },

        attributionControl: {
            compact: false
        }

    });


    map.addControl(
        new maplibregl.NavigationControl({
            visualizePitch: true
        }),
        "top-right"
    );


    map.addControl(
        new maplibregl.ScaleControl({
            maxWidth: 100,
            unit: "metric"
        }),
        "bottom-left"
    );


    map.on("load", function () {

        map.addSource("aerovision-satellite", {

            type: "raster",

            tiles: [
                "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            ],

            tileSize: 256,

            attribution:
                "Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community"

        });


        map.addLayer({

            id: "aerovision-satellite-layer",

            type: "raster",

            source: "aerovision-satellite",

            paint: {
                "raster-opacity": 1
            }

        }, map.getStyle().layers[0].id);


        const existingLayers = map.getStyle().layers;

        existingLayers.forEach(function (layer) {

            if (layer.type === "fill") {

                map.setPaintProperty(
                    layer.id,
                    "fill-opacity",
                    0
                );

            }

            if (layer.type === "background") {

                map.setPaintProperty(
                    layer.id,
                    "background-opacity",
                    0
                );

            }

        });


        map.addSource("openfreemap-buildings", {

            type: "vector",

            url: "https://tiles.openfreemap.org/planet"

        });


        const layers = map.getStyle().layers;

        let labelLayerId;

        for (const layer of layers) {

            if (
                layer.type === "symbol" &&
                layer.layout &&
                layer.layout["text-field"]
            ) {

                labelLayerId = layer.id;
                break;

            }

        }


        const buildingLayer = {

            id: "aerovision-3d-buildings",

            source: "openfreemap-buildings",

            "source-layer": "building",

            type: "fill-extrusion",

            minzoom: 13,

            filter: [
                "!=",
                ["get", "hide_3d"],
                true
            ],

            paint: {

                "fill-extrusion-color": [
                    "case",
                    ["has", "colour"],
                    ["get", "colour"],
                    "#c9a88d"
                ],

                "fill-extrusion-height": [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    13, 0,
                    15, [
                        "coalesce",
                        ["get", "render_height"],
                        8
                    ]
                ],

                "fill-extrusion-base": [
                    "interpolate",
                    ["linear"],
                    ["zoom"],
                    13, 0,
                    15, [
                        "coalesce",
                        ["get", "render_min_height"],
                        0
                    ]
                ],

                "fill-extrusion-opacity": 0.85

            }

        };


        if (labelLayerId) {

            map.addLayer(buildingLayer, labelLayerId);

        } else {

            map.addLayer(buildingLayer);

        }


        console.log("AeroVision satellite imagery loaded.");
        console.log("AeroVision 3D buildings loaded.");


        const cityPopup = new maplibregl.Popup({
            offset: 25
        }).setHTML(
            "<strong>Bengaluru</strong><br>City reference location"
        );


        new maplibregl.Marker({
            color: "#c45b36"
        })

            .setLngLat(bengaluruCoordinates)

            .setPopup(cityPopup)

            .addTo(map);


        console.log("Bengaluru satellite 3D map initialized.");

    });


    map.on("error", function (event) {

        console.error(
            "Satellite 3D map error:",
            event.error
        );

    });

} else {

    console.warn(
        "MapLibre or map container not found."
    );

}


// ==========================================
// 9. NAVIGATION ACTIVE STATE
// ==========================================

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


// ==========================================
// 10. DASHBOARD STATUS
// ==========================================

console.log(
    "AeroVision — Urban Atmosphere Atlas loaded."
);
