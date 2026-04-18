import React, { useState } from "react";
import { 
  useGetCrops, 
  useGetRecommendation, 
  getGetRecommendationQueryKey 
} from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { Leaf, MapPin, TrendingUp, AlertCircle, IndianRupee } from "lucide-react";

export default function Dashboard() {
  const [crop, setCrop] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [isQueryEnabled, setIsQueryEnabled] = useState<boolean>(false);

  const { data: cropsData, isLoading: isLoadingCrops } = useGetCrops();

  const { 
    data: recommendationData, 
    isLoading: isLoadingRecommendation,
    isError: isRecommendationError,
    error: recommendationError
  } = useGetRecommendation(
    { crop, location },
    { 
      query: { 
        enabled: isQueryEnabled && !!crop && !!location,
        queryKey: getGetRecommendationQueryKey({ crop, location })
      } 
    }
  );
  const recommendationErrorMessage =
    recommendationError instanceof Error
      ? recommendationError.message
      : "There was a problem analyzing the data. Please try again.";

  const handleGetRecommendation = () => {
    if (crop && location) {
      setIsQueryEnabled(true);
    }
  };

  const resetQuery = () => {
    setIsQueryEnabled(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-md text-primary">
              <Leaf className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-primary">AgriSense AI</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Smart Crop Advisor</h2>
          <p className="text-muted-foreground text-lg">
            Get AI-powered price predictions and market recommendations for your harvest.
          </p>
        </div>

        <Card className="border-primary/20 shadow-sm">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle className="text-lg">Input Details</CardTitle>
            <CardDescription>Select your crop and location to get personalized recommendations</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
              <div className="md:col-span-4 space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Select Crop
                </label>
                <Select 
                  value={crop} 
                  onValueChange={(val) => { setCrop(val); resetQuery(); }}
                >
                  <SelectTrigger data-testid="select-crop" className="w-full">
                    <SelectValue placeholder="Select a crop" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingCrops ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading crops...</div>
                    ) : (
                      cropsData?.crops.map((c) => (
                        <SelectItem key={c} value={c} className="capitalize">
                          {c}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-5 space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Location (City/District)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. Hyderabad, Pune, Nashik" 
                    value={location}
                    onChange={(e) => { setLocation(e.target.value); resetQuery(); }}
                    className="pl-9"
                    data-testid="input-location"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <Button 
                  onClick={handleGetRecommendation}
                  disabled={!crop || !location || isLoadingRecommendation}
                  className="w-full"
                  data-testid="button-get-recommendation"
                  size="lg"
                >
                  {isLoadingRecommendation ? "Analyzing..." : "Get Recommendation"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {isQueryEnabled && isLoadingRecommendation && (
          <div className="space-y-6">
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-[400px] w-full rounded-xl" />
              <Skeleton className="h-[400px] w-full rounded-xl" />
            </div>
          </div>
        )}

        {isQueryEnabled && isRecommendationError && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6 flex items-center gap-4 text-destructive">
              <AlertCircle className="w-8 h-8" />
              <div>
                <h3 className="font-semibold text-lg">Failed to get recommendations</h3>
                <p className="text-sm opacity-90">
                  {recommendationErrorMessage}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {isQueryEnabled && recommendationData && !isLoadingRecommendation && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Highlighted Recommendation */}
            <Card className="bg-primary text-primary-foreground overflow-hidden relative shadow-md">
              <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
                <TrendingUp className="w-64 h-64 -mt-12 -mr-12" />
              </div>
              <CardContent className="pt-6 pb-8 relative z-10">
                <div className="flex flex-col gap-2 text-center md:text-left">
                  <span className="text-primary-foreground/80 font-medium uppercase tracking-wider text-sm">
                    AI Recommendation
                  </span>
                  <h3 className="text-2xl md:text-4xl font-bold leading-tight">
                    Sell in <span className="underline decoration-secondary decoration-4 underline-offset-4">{recommendationData.best_market}</span> market after {recommendationData.best_day} days
                  </h3>
                  <p className="text-primary-foreground/90 text-lg md:text-xl mt-2 max-w-3xl">
                    Expected profit of <span className="font-bold">₹{recommendationData.expected_profit.toLocaleString()}</span> at ₹{recommendationData.predicted_price.toLocaleString()}/quintal on {recommendationData.best_date}.
                  </p>
                  <p className="text-sm mt-4 p-4 bg-black/20 rounded-lg backdrop-blur-sm border border-white/10 max-w-4xl">
                    {recommendationData.summary}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Price Prediction Chart */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>7-Day Price Forecast</CardTitle>
                  <CardDescription>Predicted price per quintal for {crop} in {location}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={recommendationData.predictions}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                        <XAxis 
                          dataKey="day" 
                          tickFormatter={(val) => `Day ${val}`} 
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis 
                          tickFormatter={(val) => `₹${val}`}
                          tick={{ fill: "hsl(var(--muted-foreground))" }}
                          axisLine={false}
                          tickLine={false}
                          domain={['auto', 'auto']}
                        />
                        <Tooltip 
                          formatter={(value: number) => [`₹${value}`, 'Predicted Price']}
                          labelFormatter={(label: number) => `Day ${label}`}
                          contentStyle={{ 
                            backgroundColor: "hsl(var(--card))",
                            borderColor: "hsl(var(--border))",
                            color: "hsl(var(--foreground))",
                            borderRadius: "0.5rem",
                            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                          }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="price" 
                          name="Price (₹/q)" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={3}
                          dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, fill: "hsl(var(--secondary))" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Market Comparison Table */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>Market Analysis</CardTitle>
                  <CardDescription>Comparing nearby markets for {crop}</CardDescription>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 sm:pt-0">
                  <div className="rounded-md border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead className="font-semibold text-foreground">Market</TableHead>
                          <TableHead className="text-right font-semibold text-foreground">Dist. (km)</TableHead>
                          <TableHead className="text-right font-semibold text-foreground hidden sm:table-cell">Transport</TableHead>
                          <TableHead className="text-right font-semibold text-foreground hidden sm:table-cell">Price</TableHead>
                          <TableHead className="text-right font-semibold text-primary">Profit (₹)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recommendationData.markets.map((market) => {
                          const isBest = market.market_name === recommendationData.best_market;
                          return (
                            <TableRow 
                              key={market.market_name}
                              className={isBest ? "bg-primary/5 hover:bg-primary/10 border-l-4 border-l-primary" : ""}
                            >
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-2">
                                  {market.market_name}
                                  {isBest && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary border border-primary/20">
                                      Best
                                    </span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">{market.distance_km}</TableCell>
                              <TableCell className="text-right hidden sm:table-cell text-muted-foreground">₹{market.transport_cost}</TableCell>
                              <TableCell className="text-right hidden sm:table-cell">₹{market.predicted_price}</TableCell>
                              <TableCell className={`text-right font-bold ${isBest ? 'text-primary' : ''}`}>
                                ₹{market.expected_profit.toLocaleString()}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
