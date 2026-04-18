<<<<<<< HEAD
# AgriSense_ai
AI-powered mandi price predictor for Indian farmers — get 7-day forecasts and best market recommendations by crop and location. Built with React + Vite + Groq (Llama 3.3 70B).
=======
# AgriSense AI - Crop Price Prediction & Smart Selling

AgriSense is a full-stack project for farmers to forecast crop prices and identify the best market and day to sell.

## Tech Stack

- Frontend: React.js + Vite + Tailwind (`artifacts/agrisense`)
- Backend: Node.js + Express (`artifacts/api-server`)
- AI Service: Python + FastAPI + scikit-learn (`artifacts/ai-service`)

## What This Version Improves

- Keeps your required stack: React.js frontend and Node.js backend.
- Integrates Node backend with FastAPI prediction service (via Axios).
- Adds resilient fallback in backend if AI service is temporarily unavailable.
- Adds cross-platform backend `dev` script support (`cross-env`).
- Adds sample historical dataset file:
  - `artifacts/ai-service/data/sample_prices.csv`
- Uses crop/location filtering before model training in AI service.

## Architecture

1. Frontend calls Node API: `/api/recommend`
2. Node API calls FastAPI: `/predict?crop=...&location=...`
3. FastAPI trains Linear Regression on filtered historical data and returns predictions
4. Node computes market-wise profit and returns best day + best market

## Project Structure

```text
artifacts/
  agrisense/      # React frontend
  api-server/     # Node.js backend
  ai-service/     # FastAPI ML service
```

## Prerequisites

- Node.js 20+ (tested with Node 24)
- pnpm (via Corepack recommended)
- Python 3.10+

## Setup

### 1) Install Node dependencies

```powershell
corepack pnpm install --no-frozen-lockfile
```

If `corepack enable` gives `EPERM` on `C:\Program Files\nodejs\pnpx`, skip `corepack enable` and use `corepack pnpm ...` commands directly.

### 1.1) Configure backend environment variables

```powershell
cd artifacts/api-server
Copy-Item .env.example .env -Force
```

Update `artifacts/api-server/.env` and set `MARKET_API_KEY` with your real key when you integrate an external market API.

### 2) Install Python dependencies

```powershell
cd artifacts/ai-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ../..
```

## Run the App Locally

### Terminal A: Start AI service

```powershell
cd artifacts/ai-service
$env:AI_SERVICE_PORT=8001
python main.py
```

### Terminal B: Start Node backend

```powershell
cd artifacts/api-server
corepack pnpm run dev
```

### Terminal C: Start React frontend

```powershell
cd artifacts/agrisense
corepack pnpm run dev
```

Open the frontend URL printed by Vite and test with:

- Crop: `tomato`
- Location: `hyderabad`

## API Endpoints

- Node backend
  - `GET /api/predict?crop=tomato&location=hyderabad`
  - `GET /api/recommend?crop=tomato&location=hyderabad`
  - `GET /api/crops`
  - `GET /api/markets`
- AI service
  - `GET /predict?crop=tomato&location=hyderabad&days=7`
  - `GET /crops`
  - `GET /locations`

## Notes

- If AI service is down, backend falls back to a local simulator so the prototype stays usable.
- Sample dataset is automatically used from `artifacts/ai-service/data/sample_prices.csv`.
>>>>>>> edf204d (change)
