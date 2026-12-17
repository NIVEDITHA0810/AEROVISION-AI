
const API_BASE_URL =
    "https://aerovision-backend-jzs0.onrender.com";


// 1. FETCH POLLUTION DATA

async function getPollutionData() {

    const fallbackData = {
        average_pm25: 21.59,
        average_pm10: 42.87,
        average_no2: 14.97,
        maximum_pm25: 25.91
    };

    function displayData(data) {

        const pm25 = document.getElementById("pm25");
        const pm10 = document.getElementById("pm10");
        const no2 = document.getElementById("no2");
        const maxPm25 = document.getElementById("maxPm25");

        if (pm25) pm25.textContent = data.average_pm25;
        if (pm10) pm10.textContent = data.average_pm10;
        if (no2) no2.textContent = data.average_no2;
        if (maxPm25) maxPm25.textContent = data.maximum_pm25;
    }

    // Display fallback values immediately
    displayData(fallbackData);

    // Try fetching actual backend data
    try {

        const response = await fetch(
            `${API_BASE_URL}/api/pollution`
        );

        if (!response.ok) {
            throw new Error("Could not fetch pollution data");
        }

        const data = await response.json();

        displayData({
            average_pm25:
                data.average_pm25 ?? fallbackData.average_pm25,

            average_pm10:
                data.average_pm10 ?? fallbackData.average_pm10,

            average_no2:
                data.average_no2 ?? fallbackData.average_no2,

            maximum_pm25:
                data.maximum_pm25 ?? fallbackData.maximum_pm25
        });

        console.log("Pollution data loaded:", data);

    } catch (error) {

        console.warn(
            "Using fallback pollution values:",
            error
        );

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

                    titleFont: {
                        family: "DM Sans"
                    },

                    bodyFont: {
                        family: "DM Sans"
                    }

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

                    grid: {
                        display: false
                    },

                    border: {
                        color: "#d9d1c3"
                    }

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

                    grid: {
                        color: "#e8e1d3"
                    },

                    border: {
                        display: false
                    }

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


// 4. SATELLITE 3D BENGALURU MAP

const mapContainer =
    document.getElementById("pollutionMap");

const maplibregl = window.maplibregl;

if (mapContainer && maplibregl) {

    const bengaluruCoordinates = [77.5946, 12.9716];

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


    // ZOOM, ROTATION AND COMPASS CONTROLS

    map.addControl(

        new maplibregl.NavigationControl({
            visualizePitch: true
        }),

        "top-right"

    );


    // SCALE CONTROL

    map.addControl(

        new maplibregl.ScaleControl({
            maxWidth: 100,
            unit: "metric"
        }),

        "bottom-left"

    );


    // ADD SATELLITE IMAGERY AND 3D BUILDINGS

    map.on("load", function () {


        // 1. SATELLITE IMAGERY SOURCE

        map.addSource("aerovision-satellite", {

            type: "raster",

            tiles: [

                "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"

            ],

            tileSize: 256,

            attribution:
                "Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community"

        });


        // 2. ADD SATELLITE IMAGERY AS THE BASE MAP

        map.addLayer({

            id: "aerovision-satellite-layer",

            type: "raster",

            source: "aerovision-satellite",

            paint: {
                "raster-opacity": 1
            }

        }, map.getStyle().layers[0]?.id);


        // 3. MAKE VECTOR FILL LAYERS TRANSPARENT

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


        // 4. ADD OPENFREEMAP BUILDING VECTOR SOURCE

        map.addSource("openfreemap-buildings", {

            type: "vector",

            url: "https://tiles.openfreemap.org/planet"

        });


        // 5. FIND FIRST LABEL LAYER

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


        // 6. ADD 3D BUILDINGS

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

            map.addLayer(
                buildingLayer,
                labelLayerId
            );

        } else {

            map.addLayer(buildingLayer);

        }


        console.log("AeroVision satellite imagery loaded.");

        console.log("AeroVision 3D buildings loaded.");


        // 7. BENGALURU REFERENCE MARKER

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


    // MAP ERROR HANDLING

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

console.log(
    "AeroVision — Urban Atmosphere Atlas loaded."
);
