
import pandas as pd
import os

# Locate the data folder
DATA_FOLDER = os.path.join(
    os.path.dirname(__file__),
    "data"
)

# All four datasets
files = [
    "bus_sensor_data_24h.csv",
    "weather_data_24h.csv",
    "pollution_grid_24h.csv",
    "pollution_hotspots_24h.csv"
]

# Inspect each dataset
for file in files:

    path = os.path.join(DATA_FOLDER, file)

    print("\n" + "=" * 60)
    print("FILE:", file)
    print("=" * 60)

    if not os.path.exists(path):
        print("FILE NOT FOUND!")
        continue

    df = pd.read_csv(path)

    print("\nDataset shape:", df.shape)

    print("\nColumn names:")
    print(df.columns.tolist())

    print("\nData types:")
    print(df.dtypes)

    print("\nMissing values:")
    print(df.isnull().sum())

    print("\nDuplicate rows:")
    print(df.duplicated().sum())

    print("\nFirst five records:")
    print(df.head().to_string(index=False))

print("\nINSPECTION COMPLETED!")
