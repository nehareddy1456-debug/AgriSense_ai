# AgriSense AI – Crop Price Prediction & Smart Selling System

## Overview

Full-stack AI system for Indian farmers to predict crop prices and get smart market selling recommendations.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (available, not used for predictions — uses algorithmic model)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Architecture

### 3 Modules

1. **Frontend** (`artifacts/agrisense/`) — React + Vite + Tailwind dashboard
   - Crop & location input form
   - 7-day price prediction line chart (Recharts)
   - Market recommendation panel (best day, best mandi, profit)
   - Markets comparison table

2. **Backend API** (`artifacts/api-server/`) — Node.js + Express
   - `GET /api/predict?crop=&location=` — 7-day ML-style price predictions
   - `GET /api/recommend?crop=&location=` — Smart selling recommendations across 8 markets
   - `GET /api/crops` — List of available crops
   - `GET /api/markets` — List of available markets
   - Market profit calculation: `profit = predicted_price × multiplier − transport_cost`

3. **AI Service** (`artifacts/ai-service/`) — Python + FastAPI (standalone)
   - `GET /predict?crop=&location=` — Linear regression based price prediction
   - Uses pandas + scikit-learn with sample dataset
   - Can run separately with `pip install -r requirements.txt && python main.py`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/agrisense run dev` — run frontend locally

## Available Crops
tomato, onion, potato, rice, wheat, chili

## Available Markets
Hyderabad, Guntur, Vijayawada, Bangalore, Chennai, Pune, Mumbai, Delhi

## Market Profit Formula
```
transport_cost = distance_km × 2
expected_profit = predicted_price × multiplier − transport_cost
```
