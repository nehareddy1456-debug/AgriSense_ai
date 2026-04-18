from datetime import datetime, timedelta
from functools import lru_cache
from pathlib import Path
from typing import List

import numpy as np
import os
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sklearn.linear_model import LinearRegression

app = FastAPI(title="AgriSense AI Service", description="Crop price prediction service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_PRICES = {
    "tomato": {
        "hyderabad": 1100,
        "guntur": 1000,
        "vijayawada": 1050,
        "bangalore": 1200,
        "chennai": 1150,
        "mumbai": 1300,
        "delhi": 1400,
        "pune": 1180,
    },
    "onion": {
        "hyderabad": 800,
        "guntur": 750,
        "vijayawada": 780,
        "bangalore": 900,
        "chennai": 850,
        "mumbai": 950,
        "delhi": 1000,
        "pune": 820,
    },
    "potato": {
        "hyderabad": 600,
        "guntur": 550,
        "vijayawada": 570,
        "bangalore": 650,
        "chennai": 620,
        "mumbai": 700,
        "delhi": 750,
        "pune": 630,
    },
    "rice": {
        "hyderabad": 2200,
        "guntur": 2100,
        "vijayawada": 2150,
        "bangalore": 2400,
        "chennai": 2300,
        "mumbai": 2500,
        "delhi": 2600,
        "pune": 2350,
    },
    "wheat": {
        "hyderabad": 1900,
        "guntur": 1850,
        "vijayawada": 1870,
        "bangalore": 2100,
        "chennai": 2000,
        "mumbai": 2200,
        "delhi": 2300,
        "pune": 2050,
    },
    "chili": {
        "hyderabad": 3500,
        "guntur": 3200,
        "vijayawada": 3300,
        "bangalore": 3800,
        "chennai": 3700,
        "mumbai": 4000,
        "delhi": 4200,
        "pune": 3600,
    },
}

DEFAULT_PRICE = 1000
DATASET_PATH = Path(__file__).resolve().parent / "data" / "sample_prices.csv"
HISTORICAL_DAYS = 180


def stable_seed(value: str) -> int:
    return sum((index + 1) * ord(ch) for index, ch in enumerate(value)) % (2**31 - 1)


def synthesize_price_series(base_price: int, days: int, seed_key: str) -> np.ndarray:
    rng = np.random.default_rng(stable_seed(seed_key))
    trend = np.linspace(-0.04 * base_price, 0.12 * base_price, days)
    seasonal = base_price * 0.08 * np.sin(np.linspace(0, 5 * np.pi, days))
    noise = rng.normal(0, base_price * 0.03, days)
    prices = base_price + trend + seasonal + noise
    return np.clip(prices, base_price * 0.65, base_price * 1.6)


def synthesize_dataset_for_pair(crop: str, location: str, days: int = HISTORICAL_DAYS) -> pd.DataFrame:
    crop_l = crop.lower().strip()
    location_l = location.lower().strip()
    base_price = BASE_PRICES.get(crop_l, {}).get(location_l, DEFAULT_PRICE)
    dates = pd.date_range(end=datetime.today(), periods=days, freq="D")
    prices = synthesize_price_series(base_price, days, f"{crop_l}:{location_l}")

    return pd.DataFrame(
        {
            "date": dates,
            "crop": crop_l,
            "location": location_l,
            "price": prices.astype(int),
        }
    )


def build_sample_dataset(days: int = HISTORICAL_DAYS) -> pd.DataFrame:
    frames: List[pd.DataFrame] = []
    for crop, location_prices in BASE_PRICES.items():
        for location in location_prices:
            frames.append(synthesize_dataset_for_pair(crop, location, days))

    return pd.concat(frames, ignore_index=True)


def normalize_dataset_columns(df: pd.DataFrame) -> pd.DataFrame:
    normalized = df.copy()
    normalized["date"] = pd.to_datetime(normalized["date"], errors="coerce")
    normalized["crop"] = normalized["crop"].astype(str).str.strip().str.lower()
    normalized["location"] = normalized["location"].astype(str).str.strip().str.lower()
    normalized["price"] = pd.to_numeric(normalized["price"], errors="coerce")
    normalized = normalized.dropna(subset=["date", "crop", "location", "price"])
    normalized["price"] = normalized["price"].astype(int)
    return normalized


def load_dataset_from_disk() -> pd.DataFrame | None:
    if not DATASET_PATH.exists():
        return None

    try:
        disk_df = pd.read_csv(DATASET_PATH)
    except Exception:
        return None

    required_columns = {"date", "crop", "location", "price"}
    if not required_columns.issubset(set(disk_df.columns)):
        return None

    normalized = normalize_dataset_columns(disk_df)
    if normalized.empty:
        return None

    return normalized


@lru_cache(maxsize=1)
def get_historical_dataset() -> pd.DataFrame:
    disk_dataset = load_dataset_from_disk()
    if disk_dataset is not None:
        return disk_dataset

    generated = build_sample_dataset()
    DATASET_PATH.parent.mkdir(parents=True, exist_ok=True)
    generated.to_csv(DATASET_PATH, index=False)
    return generated


def get_filtered_dataset(crop: str, location: str) -> pd.DataFrame:
    crop_l = crop.lower().strip()
    location_l = location.lower().strip()
    dataset = get_historical_dataset()

    filtered = dataset[
        (dataset["crop"] == crop_l) & (dataset["location"] == location_l)
    ].copy()

    if filtered.empty:
        return synthesize_dataset_for_pair(crop_l, location_l)

    return filtered.sort_values("date")


def predict_prices(crop: str, location: str, days: int = 7) -> List[dict]:
    historical = get_filtered_dataset(crop, location)
    historical["day_num"] = (historical["date"] - historical["date"].min()).dt.days

    X = historical[["day_num"]].values
    y = historical["price"].values

    model = LinearRegression()
    model.fit(X, y)

    last_day = int(historical["day_num"].max())
    future_days = np.array([[last_day + i] for i in range(1, days + 1)])
    future_prices = model.predict(future_days)

    base_price = BASE_PRICES.get(crop.lower(), {}).get(location.lower(), DEFAULT_PRICE)
    residuals = y - model.predict(X)
    residual_std = float(np.std(residuals)) if len(residuals) > 1 else base_price * 0.02
    rng = np.random.default_rng(stable_seed(f"{crop}:{location}:{days}"))

    predictions: List[dict] = []
    today = datetime.today()

    for i, predicted_value in enumerate(future_prices, 1):
        adjusted_price = int(predicted_value + rng.normal(0, max(1.0, residual_std * 0.1)))
        adjusted_price = max(int(base_price * 0.6), min(int(base_price * 1.5), adjusted_price))
        confidence_band = int(max(base_price * 0.02, residual_std * 0.5))
        future_date = today + timedelta(days=i)
        predictions.append(
            {
                "day": i,
                "date": future_date.strftime("%Y-%m-%d"),
                "price": adjusted_price,
                "low_price": max(0, adjusted_price - confidence_band),
                "high_price": adjusted_price + confidence_band,
            }
        )

    return predictions


@app.get("/")
def root():
    return {
        "message": "AgriSense AI Service is running",
        "dataset_path": str(DATASET_PATH),
    }


@app.get("/predict")
def predict(
    crop: str = Query(..., description="Crop name"),
    location: str = Query(..., description="Location/city name"),
    days: int = Query(7, description="Number of days to predict", ge=1, le=14),
):
    if not crop or not location:
        raise HTTPException(status_code=400, detail="crop and location are required")

    predictions = predict_prices(crop, location, days)

    return {
        "crop": crop.lower().strip(),
        "location": location.lower().strip(),
        "predictions": predictions,
        "dataset_size": int(len(get_filtered_dataset(crop, location))),
        "model": "linear_regression",
    }


@app.get("/crops")
def get_crops():
    return {"crops": sorted(BASE_PRICES.keys())}


@app.get("/locations")
def get_locations():
    locations = set()
    for crop_locations in BASE_PRICES.values():
        locations.update(crop_locations.keys())
    return {"locations": sorted(locations)}


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("AI_SERVICE_PORT", 8001))
    uvicorn.run(app, host="0.0.0.0", port=port)
