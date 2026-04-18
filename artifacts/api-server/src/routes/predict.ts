import { Router } from "express";
import { GetPredictionQueryParams } from "@workspace/api-zod";
import { getPredictions } from "../lib/ai-client";

const router = Router();

router.get("/predict", async (req, res) => {
  const result = GetPredictionQueryParams.safeParse(req.query);
  if (!result.success) {
    res.status(400).json({ error: "crop and location query parameters are required" });
    return;
  }

  const { crop, location } = result.data;
  const predictionResult = await getPredictions(crop, location, 7);

  res.json({
    crop: predictionResult.crop,
    location: predictionResult.location,
    predictions: predictionResult.predictions,
    prediction_source: predictionResult.predictionSource,
  });
});

export { router as predictRouter };
