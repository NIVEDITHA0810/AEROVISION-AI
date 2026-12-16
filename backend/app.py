
from flask import Flask, jsonify
import joblib
import numpy as np
from flask_cors import CORS
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

# Dataset folder
DATA_FOLDER = os.path.join(os.path.dirname(__file__), "data")
MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "aerovision_pm25_model.pkl"
)

model = joblib.load(MODEL_PATH)

# Dataset file paths
FILES = {
    "buses": "bus_sensor_data_24h.csv",
    "weather": "weather_data_24h.csv",
    "grid": "pollution_grid_24h.csv",
    "hotspots": "pollution_hotspots_24h.csv"
}


def load_data(dataset):
    filename = FILES[dataset]
    filepath = os.path.join(DATA_FOLDER, filename)

    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Dataset not found: {filename}")

    return pd.read_csv(filepath)


def make_records(df):
    # Convert timestamps into text
    for column in df.columns:
        if "timestamp" in column.lower():
            df[column] = df[column].astype(str)

    # Replace missing values with JSON null
    df = df.astype(object).where(pd.notna(df), None)

    return df.to_dict(orient="records")


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to AEROVISION-AI Backend!",
        "status": "running"
    })


@app.route("/api/health")
def health():
    dataset_status = {}

    for name, filename in FILES.items():
        path = os.path.join(DATA_FOLDER, filename)
        dataset_status[name] = os.path.exists(path)

    return jsonify({
        "status": "healthy",
        "datasets": dataset_status
    })


@app.route("/api/buses")
def buses():
    df = load_data("buses")

    # Get the latest location of each bus
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    latest = (
        df.sort_values("timestamp")
        .groupby("bus_id")
        .tail(1)
    )

    return jsonify(make_records(latest))


@app.route("/api/pollution-grid")
def pollution_grid():
    df = load_data("grid")
    return jsonify(make_records(df))


@app.route("/api/weather")
def weather():
    df = load_data("weather")
    return jsonify(make_records(df))


@app.route("/api/hotspots")
def hotspots():
    df = load_data("hotspots")
    return jsonify(make_records(df))


@app.route("/api/roads")
def roads():
    df = load_data("buses")

    result = (
        df.groupby("road_type")
        .agg(
            average_traffic=("road_traffic_intensity", "mean"),
            average_pm25=("PM2_5", "mean"),
            average_pm10=("PM10", "mean"),
            average_no2=("NO2", "mean")
        )
        .reset_index()
    )

    return jsonify(make_records(result))


@app.route("/api/pollution")
def pollution():
    df = load_data("buses")

    return jsonify({
        "average_pm25": round(float(df["PM2_5"].mean()), 2),
        "average_pm10": round(float(df["PM10"].mean()), 2),
        "average_no2": round(float(df["NO2"].mean()), 2),
        "maximum_pm25": round(float(df["PM2_5"].max()), 2)
    })



@app.route("/api/predict", methods=["POST"])
def predict():
    df = load_data("buses")

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    # Get the latest reading for every bus
    latest = (
        df.sort_values("timestamp")
        .groupby("bus_id")
        .tail(1)
    )

    numeric_features = [
        "latitude", "longitude",
        "traffic_factor",
        "road_traffic_intensity",
        "traffic_intensity",
        "PM2_5", "PM10", "NO2",
        "temperature", "humidity",
        "wind_speed", "wind_direction",
        "precipitation",
        "hour_sin", "hour_cos"
    ]

    categorical_features = ["bus_id", "road_type"]

    feature_columns = numeric_features + categorical_features

    prediction_rows = []
    bus_details = []

    for _, row in latest.iterrows():
        timestamp = row["timestamp"]
        hour = timestamp.hour

        features = {
            "latitude": row["latitude"],
            "longitude": row["longitude"],
            "traffic_factor": row["traffic_factor"],
            "road_traffic_intensity": row["road_traffic_intensity"],
            "traffic_intensity": row["traffic_intensity"],
            "PM2_5": row["PM2_5"],
            "PM10": row["PM10"],
            "NO2": row["NO2"],
            "temperature": row["temperature"],
            "humidity": row["humidity"],
            "wind_speed": row["wind_speed"],
            "wind_direction": row["wind_direction"],
            "precipitation": row["precipitation"],
            "hour_sin": np.sin(2 * np.pi * hour / 24),
            "hour_cos": np.cos(2 * np.pi * hour / 24),
            "bus_id": row["bus_id"],
            "road_type": row["road_type"]
        }

        prediction_rows.append(features)
        bus_details.append({
            "bus_id": row["bus_id"],
            "current_pm25": float(row["PM2_5"]),
            "timestamp": timestamp.isoformat(),
            "forecast_timestamp": (
                timestamp + pd.Timedelta(hours=1)
            ).isoformat()
        })

    X_prediction = pd.DataFrame(
        prediction_rows,
        columns=feature_columns
    )

    predictions = model.predict(X_prediction)

    results = []

    for details, predicted_value in zip(bus_details, predictions):
        results.append({
            **details,
            "predicted_pm25": round(float(predicted_value), 2)
        })

    return jsonify({
        "status": "success",
        "forecast": "1 hour ahead",
        "prediction_type": "experimental",
        "predictions": results
    })



if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
