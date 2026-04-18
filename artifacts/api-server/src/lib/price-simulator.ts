export type PricePrediction = {
  day: number;
  date: string;
  price: number;
};

const BASE_PRICES: Record<string, Record<string, number>> = {
  tomato: {
    hyderabad: 1100,
    guntur: 1000,
    vijayawada: 1050,
    bangalore: 1200,
    chennai: 1150,
    mumbai: 1300,
    delhi: 1400,
    pune: 1180,
  },
  onion: {
    hyderabad: 800,
    guntur: 750,
    vijayawada: 780,
    bangalore: 900,
    chennai: 850,
    mumbai: 950,
    delhi: 1000,
    pune: 820,
  },
  potato: {
    hyderabad: 600,
    guntur: 550,
    vijayawada: 570,
    bangalore: 650,
    chennai: 620,
    mumbai: 700,
    delhi: 750,
    pune: 630,
  },
  rice: {
    hyderabad: 2200,
    guntur: 2100,
    vijayawada: 2150,
    bangalore: 2400,
    chennai: 2300,
    mumbai: 2500,
    delhi: 2600,
    pune: 2350,
  },
  wheat: {
    hyderabad: 1900,
    guntur: 1850,
    vijayawada: 1870,
    bangalore: 2100,
    chennai: 2000,
    mumbai: 2200,
    delhi: 2300,
    pune: 2050,
  },
  chili: {
    hyderabad: 3500,
    guntur: 3200,
    vijayawada: 3300,
    bangalore: 3800,
    chennai: 3700,
    mumbai: 4000,
    delhi: 4200,
    pune: 3600,
  },
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function predictPricesLocally(
  crop: string,
  location: string,
  days = 7,
): PricePrediction[] {
  const cropL = crop.toLowerCase();
  const locationL = location.toLowerCase();
  const basePrice = BASE_PRICES[cropL]?.[locationL] ?? 1000;
  const seedKey = `${cropL}:${locationL}:${new Date().toISOString().slice(0, 10)}`;
  const random = seededRandom(hashString(seedKey));

  const predictions: PricePrediction[] = [];
  const now = new Date();
  const trendSlope = (random() - 0.5) * basePrice * 0.03;

  for (let i = 1; i <= days; i++) {
    const trend = trendSlope * i;
    const seasonal = basePrice * 0.05 * Math.sin((i / days) * 2 * Math.PI);
    const noise = (random() - 0.5) * basePrice * 0.04;
    const rawPrice = basePrice + trend + seasonal + noise;
    const minPrice = Math.round(basePrice * 0.6);
    const maxPrice = Math.round(basePrice * 1.5);
    const price = Math.max(minPrice, Math.min(maxPrice, Math.round(rawPrice)));

    const date = new Date(now);
    date.setDate(now.getDate() + i);

    predictions.push({
      day: i,
      date: date.toISOString().split("T")[0],
      price,
    });
  }

  return predictions;
}
