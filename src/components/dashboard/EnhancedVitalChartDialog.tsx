import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, Droplets, Activity, Thermometer, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { useState } from "react";

interface VitalChartDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  metricId: string | null;
}

// Simulated historical data
const generateMockData = (metricId: string) => {
  const now = new Date();
  const data = [];
  
  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hour = time.getHours();
    
    let value: number;
    switch (metricId) {
      case "heartRate":
        value = 65 + Math.sin(hour / 3) * 15 + Math.random() * 10;
        break;
      case "spo2":
        value = 96 + Math.random() * 3;
        break;
      case "bloodPressure":
        value = 115 + Math.sin(hour / 4) * 10 + Math.random() * 8;
        break;
      case "temperature":
        value = 97.5 + Math.sin(hour / 6) * 0.8 + Math.random() * 0.5;
        break;
      default:
        value = 0;
    }
    
    data.push({
      time: `${hour}:00`,
      value: metricId === "temperature" ? parseFloat(value.toFixed(1)) : Math.round(value),
    });
  }
  
  return data;
};

const metricConfig: Record<string, {
  title: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  gradientFrom: string;
  gradientTo: string;
  unit: string;
  normalRange: string;
  currentValue: number;
  trend: "up" | "down" | "stable";
  trendPercentage: number;
}> = {
  heartRate: {
    title: "Heart Rate",
    icon: Heart,
    color: "#f43f5e",
    bgColor: "bg-rose-500/10",
    gradientFrom: "#f43f5e",
    gradientTo: "#fda4af",
    unit: "bpm",
    normalRange: "60-100 bpm",
    currentValue: 72,
    trend: "stable",
    trendPercentage: 2,
  },
  spo2: {
    title: "Blood Oxygen (SpO₂)",
    icon: Droplets,
    color: "#0ea5e9",
    bgColor: "bg-sky-500/10",
    gradientFrom: "#0ea5e9",
    gradientTo: "#7dd3fc",
    unit: "%",
    normalRange: "95-100%",
    currentValue: 98,
    trend: "up",
    trendPercentage: 1,
  },
  bloodPressure: {
    title: "Blood Pressure",
    icon: Activity,
    color: "#8b5cf6",
    bgColor: "bg-violet-500/10",
    gradientFrom: "#8b5cf6",
    gradientTo: "#c4b5fd",
    unit: "mmHg",
    normalRange: "90/60 - 120/80",
    currentValue: 120,
    trend: "down",
    trendPercentage: 3,
  },
  temperature: {
    title: "Body Temperature",
    icon: Thermometer,
    color: "#f59e0b",
    bgColor: "bg-amber-500/10",
    gradientFrom: "#f59e0b",
    gradientTo: "#fcd34d",
    unit: "°F",
    normalRange: "97.8-99.1°F",
    currentValue: 98.6,
    trend: "stable",
    trendPercentage: 0,
  },
};

const EnhancedVitalChartDialog = ({ open, onOpenChange, metricId }: VitalChartDialogProps) => {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("24h");
  
  if (!metricId) return null;
  
  const config = metricConfig[metricId];
  if (!config) return null;
  
  const data = generateMockData(metricId);
  const Icon = config.icon;
  
  const TrendIcon = config.trend === "up" ? TrendingUp : config.trend === "down" ? TrendingDown : Minus;
  const trendColor = config.trend === "up" ? "text-emerald-500" : config.trend === "down" ? "text-rose-500" : "text-muted-foreground";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", config.bgColor)}>
              <Icon className="w-5 h-5" style={{ color: config.color }} />
            </div>
            <span>{config.title}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Current Value Card */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50 border border-border/50">
            <div>
              <p className="text-sm text-muted-foreground">Current</p>
              <p className="text-3xl font-bold" style={{ color: config.color }}>
                {config.currentValue}
                <span className="text-base font-medium text-muted-foreground ml-1">
                  {config.unit}
                </span>
              </p>
            </div>
            <div className="text-right">
              <div className={cn("flex items-center gap-1", trendColor)}>
                <TrendIcon className="w-4 h-4" />
                <span className="text-sm font-medium">{config.trendPercentage}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">vs yesterday</p>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-2">
            {(["24h", "7d", "30d"] as const).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range)}
                className="flex-1"
              >
                {range}
              </Button>
            ))}
          </div>

          {/* Chart */}
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`gradient-${metricId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={config.gradientFrom} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={config.gradientTo} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  domain={['dataMin - 5', 'dataMax + 5']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    boxShadow: "var(--shadow-elevated)",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                  itemStyle={{ color: config.color }}
                  formatter={(value: number) => [`${value} ${config.unit}`, config.title]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={config.color}
                  strokeWidth={2}
                  fill={`url(#gradient-${metricId})`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-muted/30 text-center">
              <p className="text-xs text-muted-foreground">Min</p>
              <p className="font-semibold" style={{ color: config.color }}>
                {Math.min(...data.map(d => d.value))} {config.unit}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 text-center">
              <p className="text-xs text-muted-foreground">Avg</p>
              <p className="font-semibold" style={{ color: config.color }}>
                {metricId === "temperature" 
                  ? (data.reduce((a, b) => a + b.value, 0) / data.length).toFixed(1)
                  : Math.round(data.reduce((a, b) => a + b.value, 0) / data.length)
                } {config.unit}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-muted/30 text-center">
              <p className="text-xs text-muted-foreground">Max</p>
              <p className="font-semibold" style={{ color: config.color }}>
                {Math.max(...data.map(d => d.value))} {config.unit}
              </p>
            </div>
          </div>

          {/* Normal Range Info */}
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              <span className="font-medium">Normal range:</span> {config.normalRange}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedVitalChartDialog;
