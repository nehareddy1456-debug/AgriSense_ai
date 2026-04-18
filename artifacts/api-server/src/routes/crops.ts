import { Router } from "express";

const router = Router();

const CROPS = ["chili", "onion", "potato", "rice", "tomato", "wheat"];

const MARKETS = [
  { name: "Guntur", distance_km: 120, price_multiplier: 1.15, state: "Andhra Pradesh" },
  { name: "Vijayawada", distance_km: 90, price_multiplier: 1.10, state: "Andhra Pradesh" },
  { name: "Hyderabad", distance_km: 0, price_multiplier: 1.00, state: "Telangana" },
  { name: "Bangalore", distance_km: 570, price_multiplier: 1.25, state: "Karnataka" },
  { name: "Chennai", distance_km: 630, price_multiplier: 1.20, state: "Tamil Nadu" },
  { name: "Pune", distance_km: 580, price_multiplier: 1.18, state: "Maharashtra" },
  { name: "Mumbai", distance_km: 710, price_multiplier: 1.30, state: "Maharashtra" },
  { name: "Delhi", distance_km: 1500, price_multiplier: 1.35, state: "Delhi" },
];

router.get("/crops", (_req, res) => {
  res.json({ crops: CROPS });
});

router.get("/markets", (_req, res) => {
  res.json({ markets: MARKETS });
});

export { router as cropsRouter };
