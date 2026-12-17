
from flask import Flask, jsonify
from flask_cors import CORS
from pathlib import Path
import json
import os
import urllib.request
import urllib.error
from datetime import datetime
from zoneinfo import ZoneInfo

from services.simulation_service import simulation

app = Flask(__name__)
CORS(app)

DATA_DIR = Path(__file__).resolve().parent / "data"


# Load JSON datasets safely
def load_data(filename):
    file_path = DATA_DIR / filename

    if not file_path.exists():
        return None

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


# Homepage
@app.route("/")
def home():
    return "AEROVISION AI Backend is running!"


# Health check
@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "AEROVISION AI backend is healthy"
    })


# Simulation controls
@app.route("/api/simulation/start", methods=["POST"])
def start_simulation():
    return jsonify({
        "message": "Simulation started",
        "simulation": simulation.start()
    })


@app.route("/api/simulation/pause", methods=["POST"])
def pause_simulation():
    return jsonify({
        "message": "Simulation paused",
        "simulation": simulation.pause()
    })


@app.route("/api/simulation/reset", methods=["POST"])
def reset_simulation():
    return jsonify({
        "message": "Simulation reset",
        "simulation": simulation.reset()
    })


@app.route("/api/simulation/status", methods=["GET"])
def simulation_status():
    return jsonify(simulation.get_status())


# Bus data
@app.route("/api/buses", methods=["GET"])
def get_buses():
    try:
        data = load_data("buses.json")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "buses.json not found"
            }), 404

        return jsonify({
            "status": "success",
            "data_available": len(data) > 0,
            "data_type": "simulated",
            "count": len(data),
            "buses": data
        })

    except (json.JSONDecodeError, OSError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# Pollution grid
@app.route("/api/pollution-grid", methods=["GET"])
def get_pollution_grid():
    try:
        data = load_data("pollution_grid.json")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "pollution_grid.json not found"
            }), 404

        return jsonify({
            "status": "success",
            "data_available": len(data) > 0,
            "data_type": "estimated_idw_interpolation",
            "count": len(data),
            "pollution_grid": data
        })

    except (json.JSONDecodeError, OSError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500



# Live weather forecast from Open-Meteo

@app.route("/api/weather", methods=["GET"])
def get_weather():
    try:
        latitude = 12.935
        longitude = 77.625
        timezone = "Asia/Kolkata"

        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={latitude}"
            f"&longitude={longitude}"
            "&hourly=temperature_2m,relative_humidity_2m,"
            "precipitation,wind_speed_10m"
            "&forecast_days=2"
            f"&timezone={timezone}"
        )

        request = urllib.request.Request(
            url,
            headers={"User-Agent": "AeroVision-AI/1.0"}
        )

        with urllib.request.urlopen(request, timeout=15) as response:
            forecast_data = json.loads(
                response.read().decode("utf-8")
            )

        hourly = forecast_data["hourly"]
        times = hourly["time"]

        current_time = datetime.now(
            ZoneInfo(timezone)
        ).replace(minute=0, second=0, microsecond=0)

        weather = []

        for i, timestamp in enumerate(times):
            forecast_time = datetime.fromisoformat(
                timestamp
            ).replace(tzinfo=ZoneInfo(timezone))

            if forecast_time < current_time:
                continue

            weather.append({
                "timestamp": timestamp,
                "temperature": hourly["temperature_2m"][i],
                "humidity": hourly["relative_humidity_2m"][i],
                "precipitation": hourly["precipitation"][i],
                "wind_speed": hourly["wind_speed_10m"][i]
            })

            if len(weather) >= 24:
                break

        return jsonify({
            "status": "success",
            "data_type": "forecast",
            "source": "Open-Meteo",
            "timezone": timezone,
            "count": len(weather),
            "weather": weather
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# Pollution summary
@app.route("/api/pollution", methods=["GET"])
def get_pollution():
    try:
        data = load_data("pollution_grid.json")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "pollution_grid.json not found"
            }), 404

        if not data:
            return jsonify({
                "status": "error",
                "message": "No pollution data available"
            }), 404

        pm25_values = [point["PM2_5"] for point in data]
        pm10_values = [point["PM10"] for point in data]
        no2_values = [point["NO2"] for point in data]

        return jsonify({
            "status": "success",
            "data_type": "estimated_idw_interpolation",
            "source": "pollution_grid.json",
            "count": len(data),
            "summary": {
                "average_PM2_5": round(sum(pm25_values) / len(pm25_values), 2),
                "average_PM10": round(sum(pm10_values) / len(pm10_values), 2),
                "average_NO2": round(sum(no2_values) / len(no2_values), 2)
            }
        })

    except (json.JSONDecodeError, OSError, KeyError, TypeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# Road network
@app.route("/api/roads", methods=["GET"])
def get_roads():
    try:
        data = load_data("koramangala_roads.geojson")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "Road network file not found"
            }), 404

        return jsonify({
            "status": "success",
            "data_available": len(data.get("features", [])) > 0,
            "count": len(data.get("features", [])),
            "roads": data
        })

    except (json.JSONDecodeError, OSError, AttributeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
