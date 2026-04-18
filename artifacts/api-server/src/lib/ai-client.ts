import axios from "axios";
import { GetPredictionResponse } from "@workspace/api-zod";
import { logger } from "./logger";
import { predictPricesLocally, type PricePrediction } from "./price-simulator";

export type PredictionSource = "ai-service" | "local-fallback";

type PredictionResult = {
  crop: string;
  location: string;
  predictions: PricePrediction[];
  predictionSource: PredictionSource;
};

function resolveAiServiceUrl(): string {
  const raw = process.env["AI_SERVICE_URL"] ?? "http://127.0.0.1:8001";
  return raw.replace(/\/+$/, "");
}

function resolveAiServiceTimeoutMs(): number {
  const raw = process.env["AI_SERVICE_TIMEOUT_MS"] ?? "5000";
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 5000;
  }
  return parsed;
}

async function getPredictionsFromAiService(
  crop: string,
  location: string,
  days: number,
): Promise<PredictionResult> {
  const response = await axios.get(`${resolveAiServiceUrl()}/predict`, {
    params: { crop, location, days },
    timeout: resolveAiServiceTimeoutMs(),
  });

  const parsed = GetPredictionResponse.parse(response.data);

  return {
    crop: parsed.crop,
    location: parsed.location,
    predictions: parsed.predictions,
    predictionSource: "ai-service",
  };
}

export async function getPredictions(
  crop: string,
  location: string,
  days = 7,
): Promise<PredictionResult> {
  try {
    return await getPredictionsFromAiService(crop, location, days);
  } catch (error) {
    logger.warn(
      {
        err: error,
        crop,
        location,
        days,
        aiServiceUrl: resolveAiServiceUrl(),
      },
      "AI service unavailable, using local fallback predictions",
    );

    return {
      crop: crop.toLowerCase(),
      location: location.toLowerCase(),
      predictions: predictPricesLocally(crop, location, days),
      predictionSource: "local-fallback",
    };
  }
}
