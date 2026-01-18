import { Heart, Droplets, Activity, Thermometer, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface VitalMetric {
  id: string;
  label: string;
  value: number;
  unit: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  status: "normal" | "warning" | "critical";
  trend: "up" | "down" | "stable";
}

interface CompactVitalsCardProps {
  onMetricClick: (metricId: string) => void;
}

const CompactVitalsCard = ({ onMetricClick }: CompactVitalsCardProps) => {
  // Simulated real-time data - will be replaced with actual API data
  const vitals: VitalMetric[] = [
    {
      id: "heartRate",
      label: "Heart",
      value: 72,
      unit: "bpm",
      icon: Heart,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
      status: "normal",
      trend: "stable",
    },
    {
      id: "bloodPressure",
      label: "BP",
      value: 120,
      unit: "/80",
      icon: Activity,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
      status: "normal",
      trend: "down",
    },
    {
      id: "spo2",
      label: "SpO₂",
      value: 98,
      unit: "%",
      icon: Droplets,
      color: "text-sky-500",
      bgColor: "bg-sky-500/10",
      status: "normal",
      trend: "stable",
    },
    {
      id: "temperature",
      label: "Temp",
      value: 98.6,
      unit: "°F",
      icon: Thermometer,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      status: "normal",
      trend: "stable",
    },
  ];

  const getTrendIcon = (trend: VitalMetric["trend"]) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-3 h-3 text-emerald-500" />;
      case "down":
        return <TrendingDown className="w-3 h-3 text-rose-500" />;
      default:
        return <Minus className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const getStatusDot = (status: VitalMetric["status"]) => {
    switch (status) {
      case "normal":
        return "bg-emerald-500";
      case "warning":
        return "bg-amber-500";
      case "critical":
        return "bg-rose-500 animate-pulse";
      default:
        return "bg-emerald-500";
    }
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {vitals.map((vital) => {
        const Icon = vital.icon;
        return (
          <button
            key={vital.id}
            onClick={() => onMetricClick(vital.id)}
            className={cn(
              "relative flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl",
              "border border-border/50 bg-card/80 backdrop-blur-sm",
              "transition-all duration-200 hover:shadow-md hover:scale-[1.02] hover:border-primary/30",
              "min-w-[85px]"
            )}
          >
            {/* Status indicator */}
            <span className={cn("absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full", getStatusDot(vital.status))} />
            
            {/* Icon */}
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
              vital.bgColor,
              vital.id === "heartRate" && "animate-pulse"
            )}>
              <Icon className={cn("w-4 h-4", vital.color)} />
            </div>

            {/* Value & Trend */}
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1">
                <span className={cn("text-sm font-bold", vital.color)}>
                  {vital.value}
                </span>
                <span className="text-[10px] text-muted-foreground">{vital.unit}</span>
                {getTrendIcon(vital.trend)}
              </div>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wide truncate">
                {vital.label}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default CompactVitalsCard;
