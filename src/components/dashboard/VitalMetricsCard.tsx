import { Heart, Droplets, Activity } from "lucide-react";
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
  trend?: "up" | "down" | "stable";
}

interface VitalMetricsCardProps {
  onMetricClick: (metricId: string) => void;
}

const VitalMetricsCard = ({ onMetricClick }: VitalMetricsCardProps) => {
  // Simulated real-time data - will be replaced with actual API data
  const vitals: VitalMetric[] = [
    {
      id: "heartRate",
      label: "Heart Rate",
      value: 72,
      unit: "bpm",
      icon: Heart,
      color: "text-rose-500",
      bgColor: "bg-rose-500/10",
      status: "normal",
      trend: "stable",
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
      id: "bloodPressure",
      label: "Blood Pressure",
      value: 120,
      unit: "/80 mmHg",
      icon: Activity,
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
      status: "normal",
      trend: "stable",
    },
  ];

  const getStatusIndicator = (status: VitalMetric["status"]) => {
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
    <div className="grid grid-cols-3 gap-3">
      {vitals.map((vital) => {
        const Icon = vital.icon;
        return (
          <button
            key={vital.id}
            onClick={() => onMetricClick(vital.id)}
            className={cn(
              "relative group p-4 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm",
              "transition-all duration-300 hover:shadow-elevated hover:scale-[1.02] hover:border-primary/30",
              "flex flex-col items-center gap-2 cursor-pointer"
            )}
          >
            {/* Status indicator */}
            <div className="absolute top-2 right-2 flex items-center gap-1">
              <span
                className={cn(
                  "w-2 h-2 rounded-full",
                  getStatusIndicator(vital.status)
                )}
              />
            </div>

            {/* Icon container with pulse animation for heart */}
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                vital.bgColor,
                vital.id === "heartRate" && "animate-pulse"
              )}
            >
              <Icon className={cn("w-6 h-6", vital.color)} />
            </div>

            {/* Value */}
            <div className="text-center">
              <p className={cn("text-2xl font-bold tracking-tight", vital.color)}>
                {vital.value}
                <span className="text-xs font-medium text-muted-foreground ml-1">
                  {vital.unit}
                </span>
              </p>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">
                {vital.label}
              </p>
            </div>

            {/* Tap indicator */}
            <span className="text-[9px] text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity">
              Tap for details
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default VitalMetricsCard;
