
from flask import Flask, jsonify
from flask_cors import CORS
from pathlib import Path
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import json
import os
import urllib.request

import joblib
import numpy as np
import pandas as pd

from services.simulation_service import simulation


app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_PATH = BASE_DIR / "aerovision_pm25_model.pkl"

TIMEZONE = "Asia/Kolkata"
LATITUDE = 12.935
LONGITUDE = 77.625

# Load the model only when predictions are requested.
model = None


# --------------------------------------------------
# DATA LOADING HELPERS
# --------------------------------------------------

def load_json_data(filename):
    path = DATA_DIR / filename

    if not path.exists():
        return None

    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def load_csv_data(filename):
    path = DATA_DIR / filename

    if not path.exists():
        return None

    return pd.read_csv(path)


def clean_records(df):
    """Convert DataFrame records into JSON-safe Python values."""
    records = []

    for record in df.to_dict(orient="records"):
        clean_record = {}

        for key, value in record.items():
            if pd.isna(value):
                clean_record[key] = None
            elif isinstance(value, (pd.Timestamp, datetime)):
                clean_record[key] = value.isoformat()
            elif isinstance(value, np.generic):
                clean_record[key] = value.item()
            else:
                clean_record[key] = value

        records.append(clean_record)

    return records


def get_latest_bus_records():
    df = load_csv_data("bus_sensor_data_24h.csv")

    if df is None or df.empty:
        raise ValueError("Bus sensor dataset is unavailable")

    required = ["bus_id", "timestamp"]

    if not all(column in df.columns for column in required):
        raise ValueError("Required bus dataset columns are missing")

    df["timestamp"] = pd.to_datetime(
        df["timestamp"], errors="coerce"
    )

    df = df.dropna(subset=["timestamp", "bus_id"])

    latest = (
        df.sort_values("timestamp")
        .groupby("bus_id")
        .tail(1)
        .copy()
    )

    return latest


def load_prediction_model():
    global model

    if model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError("AI model file not found")

        model = joblib.load(MODEL_PATH)

    return model


# --------------------------------------------------
# HOME AND HEALTH
# --------------------------------------------------

@app.route("/")
def home():
    return jsonify({
        "status": "success",
        "message": "AEROVISION AI Backend is running!"
    })


@app.route("/api/health", methods=["GET"])
def health():
    files = [
        "bus_sensor_data_24h.csv",
        "pollution_grid_24h.csv",
        "pollution_hotspots_24h.csv",
        "weather_data_24h.csv",
        "buses.json",
        "pollution_grid.json",
        "pollution_hotspots.json",
        "koramangala_roads.geojson"
    ]

    dataset_status = {
        filename: (DATA_DIR / filename).exists()
        for filename in files
    }

    return jsonify({
        "status": "success",
        "message": "AEROVISION AI backend is healthy",
        "model_available": MODEL_PATH.exists(),
        "datasets": dataset_status
    })


# --------------------------------------------------
# SIMULATION CONTROLS
# --------------------------------------------------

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


# --------------------------------------------------
# BUS DATA
# --------------------------------------------------

@app.route("/api/buses", methods=["GET"])
def get_buses():
    try:
        buses = get_latest_bus_records()

        return jsonify(clean_records(buses))

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# POLLUTION GRID
# --------------------------------------------------

@app.route("/api/pollution-grid", methods=["GET"])
def get_pollution_grid():
    try:
        data = load_csv_data("pollution_grid_24h.csv")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "Pollution grid dataset not found"
            }), 404

        return jsonify(clean_records(data))

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# POLLUTION HOTSPOTS
# --------------------------------------------------

@app.route("/api/hotspots", methods=["GET"])
def get_hotspots():
    try:
        data = load_csv_data("pollution_hotspots_24h.csv")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "Pollution hotspots dataset not found"
            }), 404

        return jsonify(clean_records(data))

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# LIVE WEATHER FROM OPEN-METEO
# --------------------------------------------------

@app.route("/api/weather", methods=["GET"])
def get_weather():
    try:
        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={LATITUDE}"
            f"&longitude={LONGITUDE}"
            "&hourly=temperature_2m,relative_humidity_2m,"
            "precipitation,wind_speed_10m"
            "&forecast_days=2"
            f"&timezone={TIMEZONE}"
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
            ZoneInfo(TIMEZONE)
        ).replace(minute=0, second=0, microsecond=0)

        weather = []

        for i, timestamp in enumerate(times):
            forecast_time = datetime.fromisoformat(
                timestamp
            ).replace(tzinfo=ZoneInfo(TIMEZONE))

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

        # Frontend expects a direct array.
        return jsonify(weather)

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# POLLUTION SUMMARY
# --------------------------------------------------

@app.route("/api/pollution", methods=["GET"])
def get_pollution():
    try:
        buses = get_latest_bus_records()

        required = ["PM2_5", "PM10", "NO2"]

        if not all(column in buses.columns for column in required):
            raise ValueError("Pollution columns are missing")

        pm25 = pd.to_numeric(buses["PM2_5"], errors="coerce").dropna()
        pm10 = pd.to_numeric(buses["PM10"], errors="coerce").dropna()
        no2 = pd.to_numeric(buses["NO2"], errors="coerce").dropna()

        if pm25.empty or pm10.empty or no2.empty:
            raise ValueError("Pollution measurements are unavailable")

        return jsonify({
            "average_pm25": round(float(pm25.mean()), 2),
            "average_pm10": round(float(pm10.mean()), 2),
            "average_no2": round(float(no2.mean()), 2),
            "maximum_pm25": round(float(pm25.max()), 2)
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# ROAD ANALYTICS
# --------------------------------------------------

@app.route("/api/roads", methods=["GET"])
def get_roads():
    try:
        data = load_csv_data("bus_sensor_data_24h.csv")

        if data is None or data.empty:
            raise ValueError("Bus sensor dataset unavailable")

        required = [
            "road_type",
            "road_traffic_intensity",
            "PM2_5"
        ]

        if not all(column in data.columns for column in required):
            raise ValueError("Road analytics columns are missing")

        for column in ["road_traffic_intensity", "PM2_5"]:
            data[column] = pd.to_numeric(
                data[column], errors="coerce"
            )

        road_data = (
            data.dropna(subset=required)
            .groupby("road_type")
            .agg(
                average_traffic=("road_traffic_intensity", "mean"),
                average_pm25=("PM2_5", "mean")
            )
            .reset_index()
        )

        road_data["average_traffic"] = road_data[
            "average_traffic"
        ].round(4)

        road_data["average_pm25"] = road_data[
            "average_pm25"
        ].round(2)

        return jsonify(clean_records(road_data))

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# ORIGINAL GEOJSON ROAD NETWORK
# --------------------------------------------------

@app.route("/api/road-network", methods=["GET"])
def get_road_network():
    try:
        data = load_json_data("koramangala_roads.geojson")

        if data is None:
            return jsonify({
                "status": "error",
                "message": "Road network file not found"
            }), 404

        return jsonify(data)

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# ONE-HOUR-AHEAD AI PREDICTION
# --------------------------------------------------

@app.route("/api/predict", methods=["POST"])
def predict_pollution():
    try:
        prediction_model = load_prediction_model()

        buses = get_latest_bus_records()

        feature_columns = [
            "latitude",
            "longitude",
            "traffic_factor",
            "road_traffic_intensity",
            "traffic_intensity",
            "PM2_5",
            "PM10",
            "NO2",
            "temperature",
            "humidity",
            "wind_speed",
            "wind_direction",
            "precipitation",
            "hour_sin",
            "hour_cos",
            "bus_id",
            "road_type"
        ]

        required_columns = [
            column for column in feature_columns
            if column not in ["hour_sin", "hour_cos"]
        ]

        missing = [
            column for column in required_columns
            if column not in buses.columns
        ]

        if missing:
            raise ValueError(
                "Missing prediction features: " + ", ".join(missing)
            )

        buses["timestamp"] = pd.to_datetime(
            buses["timestamp"], errors="coerce"
        )

        buses = buses.dropna(subset=["timestamp"]).copy()

        if buses.empty:
            raise ValueError("No valid bus timestamps available")

        hours = buses["timestamp"].dt.hour

        buses["hour_sin"] = np.sin(
            2 * np.pi * hours / 24
        )

        buses["hour_cos"] = np.cos(
            2 * np.pi * hours / 24
        )

        X_prediction = buses[feature_columns].copy()

        numeric_columns = [
            column for column in feature_columns
            if column not in ["bus_id", "road_type"]
        ]

        for column in numeric_columns:
            X_prediction[column] = pd.to_numeric(
                X_prediction[column], errors="coerce"
            )

        if X_prediction[numeric_columns].isna().any().any():
            raise ValueError("Some prediction features are missing or invalid")

        predicted_values = prediction_model.predict(X_prediction)

        predictions = []

        for (_, row), predicted_pm25 in zip(
            buses.iterrows(), predicted_values
        ):
            timestamp = row["timestamp"]

            predictions.append({
                "bus_id": str(row["bus_id"]),
                "current_pm25": round(float(row["PM2_5"]), 2),
                "timestamp": timestamp.isoformat(),
                "forecast_timestamp": (
                    timestamp + timedelta(hours=1)
                ).isoformat(),
                "predicted_pm25": round(float(predicted_pm25), 2)
            })

        return jsonify({
            "status": "success",
            "forecast": "1 hour ahead",
            "prediction_type": "experimental",
            "predictions": predictions
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# --------------------------------------------------
# RUN SERVER
# --------------------------------------------------

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
