import { Router } from "express";
import { GetRecommendationQueryParams } from "@workspace/api-zod";
import { getPredictions } from "../lib/ai-client";

const router = Router();

const MARKETS = [
  {
    name: "Guntur",
    distance_km: 120,
    price_multiplier: 1.15,
    state: "Andhra Pradesh",
  },
  {
    name: "Vijayawada",
    distance_km: 90,
    price_multiplier: 1.1,
    state: "Andhra Pradesh",
  },
  {
    name: "Hyderabad",
    distance_km: 0,
    price_multiplier: 1.0,
    state: "Telangana",
  },
  {
    name: "Bangalore",
    distance_km: 570,
    price_multiplier: 1.25,
    state: "Karnataka",
  },
  {
    name: "Chennai",
    distance_km: 630,
    price_multiplier: 1.2,
    state: "Tamil Nadu",
  },
  { name: "Pune", distance_km: 580, price_multiplier: 1.18, state: "Maharashtra" },
  {
    name: "Mumbai",
    distance_km: 710,
    price_multiplier: 1.3,
    state: "Maharashtra",
  },
  { name: "Delhi", distance_km: 1500, price_multiplier: 1.35, state: "Delhi" },
];

router.get("/recommend", async (req, res) => {
  const result = GetRecommendationQueryParams.safeParse(req.query);
  if (!result.success) {
    res.status(400).json({ error: "crop and location query parameters are required" });
    return;
  }

  const { crop, location } = result.data;
  const predictionResult = await getPredictions(crop, location, 7);
  const predictions = predictionResult.predictions;

  if (predictions.length === 0) {
    res.status(502).json({ error: "No predictions returned by AI service" });
    return;
  }

  let bestDay = 1;
  let bestDayPrice = predictions[0].price;

  for (const prediction of predictions) {
    if (prediction.price > bestDayPrice) {
      bestDayPrice = prediction.price;
      bestDay = prediction.day;
    }
  }

  const bestPrediction = predictions[bestDay - 1];

  const marketsWithProfit = MARKETS.map((market) => {
    const transportCost = market.distance_km * 2;
    const predictedPrice = bestPrediction?.price ?? 0;
    const expectedProfit = Math.round(
      predictedPrice * market.price_multiplier - transportCost,
    );

    return {
      market_name: market.name,
      distance_km: market.distance_km,
      price_multiplier: market.price_multiplier,
      transport_cost: transportCost,
      predicted_price: predictedPrice,
      expected_profit: expectedProfit,
    };
  });

  marketsWithProfit.sort((a, b) => b.expected_profit - a.expected_profit);

  const best = marketsWithProfit[0];
  const summary = `Best to sell in ${best?.market_name} after ${bestDay} day${
    bestDay !== 1 ? "s" : ""
  } with Rs${best?.expected_profit} profit`;

  res.json({
    crop: predictionResult.crop,
    location: predictionResult.location,
    best_day: bestDay,
    best_date: bestPrediction?.date ?? "",
    best_market: best?.market_name ?? "",
    expected_profit: best?.expected_profit ?? 0,
    predicted_price: bestPrediction?.price ?? 0,
    markets: marketsWithProfit,
    predictions,
    summary,
    prediction_source: predictionResult.predictionSource,
  });
});

export { router as recommendRouter };
