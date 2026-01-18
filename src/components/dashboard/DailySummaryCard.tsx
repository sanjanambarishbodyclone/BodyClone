import { Activity, Pill, Calendar, Bell, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface DailySummaryCardProps {
  symptomsCount: number;
  medicationsTaken: number;
  medicationsTotal: number;
  upcomingReminders: number;
  onViewDetails?: () => void;
  onSymptomsClick?: () => void;
  onMedicationsClick?: () => void;
  onRemindersClick?: () => void;
}

const DailySummaryCard = ({
  symptomsCount,
  medicationsTaken,
  medicationsTotal,
  upcomingReminders,
  onViewDetails,
  onSymptomsClick,
  onMedicationsClick,
  onRemindersClick,
}: DailySummaryCardProps) => {
  const today = new Date();
  
  const summaryItems = [
    {
      icon: Activity,
      label: "Symptoms",
      value: symptomsCount > 0 ? `${symptomsCount} logged` : "None",
      color: symptomsCount > 0 ? "text-rose-500" : "text-emerald-500",
      bgColor: symptomsCount > 0 ? "bg-rose-500/10" : "bg-emerald-500/10",
      onClick: onSymptomsClick,
    },
    {
      icon: Pill,
      label: "Medications",
      value: `${medicationsTaken}/${medicationsTotal}`,
      color: medicationsTaken === medicationsTotal ? "text-emerald-500" : "text-amber-500",
      bgColor: medicationsTaken === medicationsTotal ? "bg-emerald-500/10" : "bg-amber-500/10",
      onClick: onMedicationsClick,
    },
    {
      icon: Bell,
      label: "Reminders",
      value: upcomingReminders > 0 ? `${upcomingReminders} upcoming` : "None",
      color: upcomingReminders > 0 ? "text-primary" : "text-muted-foreground",
      bgColor: upcomingReminders > 0 ? "bg-primary/10" : "bg-muted",
      onClick: onRemindersClick,
    },
  ];

  return (
    <div className="p-4 rounded-2xl bg-card border border-border/50 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">
            Today's Summary
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">
          {format(today, "MMM d")}
        </span>
      </div>

      {/* Summary Items */}
      <div className="flex items-center gap-2 overflow-hidden">
        {summaryItems.map((item, index) => {
          const Icon = item.icon;
          const isClickable = !!item.onClick;
          
          return (
            <button
              key={index}
              onClick={item.onClick}
              disabled={!isClickable}
              className={cn(
                "flex-1 min-w-0 flex items-center gap-1.5 p-2 rounded-lg bg-muted/30 transition-all",
                isClickable && "hover:bg-muted/50 cursor-pointer active:scale-95"
              )}
            >
              <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0", item.bgColor)}>
                <Icon className={cn("w-3 h-3", item.color)} />
              </div>
              <div className="min-w-0 text-left flex-1 overflow-hidden">
                <p className={cn("text-[10px] font-medium truncate", item.color)}>
                  {item.value}
                </p>
                <p className="text-[8px] text-muted-foreground uppercase tracking-wide truncate">
                  {item.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* View Details Link */}
      {onViewDetails && (
        <button
          onClick={onViewDetails}
          className="mt-3 w-full flex items-center justify-center gap-1 py-2 text-xs text-primary hover:text-primary/80 transition-colors"
        >
          View all details
          <ChevronRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};

export default DailySummaryCard;
