import { useState, useMemo, useRef } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  isBefore,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  getYear,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DateEventData {
  hasSymptoms: boolean;
  hasMedication: boolean;
  hasDoctorVisit: boolean;
  hasSurgery: boolean;
  hasScheduledEvent: boolean;
}

interface YearCalendarViewProps {
  dateEventData: Record<string, DateEventData>;
  onDateClick: (date: Date) => void;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const YearCalendarView = ({
  dateEventData,
  onDateClick,
  selectedYear,
  onYearChange,
}: YearCalendarViewProps) => {
  const today = new Date();
  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  // Generate all 12 months for the selected year
  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => new Date(selectedYear, i, 1));
  }, [selectedYear]);

  const getMonthDays = (month: Date) => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  };

  const getDateDots = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const data = dateEventData[dateStr];
    if (!data) return null;

    const dots = [];
    if (data.hasSymptoms) dots.push({ color: "bg-rose-500", key: "symptoms" });
    if (data.hasMedication) dots.push({ color: "bg-emerald-500", key: "medication" });
    if (data.hasDoctorVisit) dots.push({ color: "bg-sky-500", key: "doctor" });
    if (data.hasSurgery) dots.push({ color: "bg-violet-500", key: "surgery" });

    if (dots.length === 0) return null;

    return (
      <div className="flex gap-[1px] justify-center mt-[1px]">
        {dots.slice(0, 3).map((dot) => (
          <span
            key={dot.key}
            className={cn("w-[3px] h-[3px] rounded-full", dot.color)}
          />
        ))}
      </div>
    );
  };

  const renderMiniMonth = (month: Date, index: number) => {
    const days = getMonthDays(month);

    return (
      <div key={index} className="p-2">
        <h4 className="text-xs font-semibold text-center text-foreground mb-1">
          {format(month, "MMMM")}
        </h4>

        {/* Day labels */}
        <div className="grid grid-cols-7 gap-[2px] mb-[2px]">
          {dayLabels.map((label, i) => (
            <div
              key={i}
              className="text-center text-[8px] font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-[2px]">
          {days.map((day, dayIndex) => {
            const isCurrentMonth = isSameMonth(day, month);
            const isCurrentDay = isToday(day);
            const dateStr = format(day, "yyyy-MM-dd");
            const hasData = dateEventData[dateStr];
            const isPastOrToday = isBefore(day, today) || isSameDay(day, today);

            if (!isCurrentMonth) {
              return <div key={dayIndex} className="w-full aspect-square" />;
            }

            return (
              <button
                key={dayIndex}
                onClick={() => onDateClick(day)}
                className={cn(
                  "w-full aspect-square flex flex-col items-center justify-center rounded-full text-[9px] transition-all",
                  isCurrentDay && "bg-primary text-primary-foreground font-bold",
                  !isCurrentDay && isPastOrToday && hasData && "text-primary font-medium",
                  !isCurrentDay && !isPastOrToday && hasData && "text-teal-500 font-medium",
                  !isCurrentDay && !hasData && "text-foreground/70 hover:bg-muted/50"
                )}
              >
                <span>{format(day, "d")}</span>
                {getDateDots(day)}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Generate year range for quick navigation (21 years back and forward)
  const yearRange = useMemo(() => {
    const currentYear = getYear(today);
    return Array.from({ length: 43 }, (_, i) => currentYear - 21 + i);
  }, []);

  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const currentYear = getYear(today);
  const yearGridRef = useRef<HTMLDivElement>(null);

  const jumpToCurrentYear = () => {
    onYearChange(currentYear);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Year Header with Navigation */}
      <div className="flex items-center justify-center gap-4 py-3 border-b bg-muted/30">
        <button
          onClick={() => onYearChange(selectedYear - 1)}
          className="p-1.5 hover:bg-muted rounded-full transition-colors"
          disabled={selectedYear <= yearRange[0]}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <Popover open={yearPickerOpen} onOpenChange={setYearPickerOpen}>
          <PopoverTrigger asChild>
            <button className="text-2xl font-bold text-foreground bg-transparent cursor-pointer hover:text-primary transition-colors text-center px-2 py-1 rounded-lg hover:bg-muted">
              {selectedYear}
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3" align="center">
            <div className="space-y-3">
              <div className="text-sm font-medium text-center text-muted-foreground">
                Select Year
              </div>
              <div 
                ref={yearGridRef}
                className="grid grid-cols-4 gap-1 max-h-48 overflow-y-auto"
              >
                {yearRange.map((year) => (
                  <button
                    key={year}
                    onClick={() => {
                      onYearChange(year);
                      setYearPickerOpen(false);
                    }}
                    className={cn(
                      "px-2 py-1.5 text-sm rounded-md transition-colors",
                      year === selectedYear && "bg-primary text-primary-foreground font-bold",
                      year === currentYear && year !== selectedYear && "border border-primary text-primary",
                      year !== selectedYear && year !== currentYear && "hover:bg-muted"
                    )}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onYearChange(currentYear);
                  setYearPickerOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2"
              >
                <CalendarDays className="w-4 h-4" />
                Jump to {currentYear}
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <button
          onClick={() => onYearChange(selectedYear + 1)}
          className="p-1.5 hover:bg-muted rounded-full transition-colors"
          disabled={selectedYear >= yearRange[yearRange.length - 1]}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Jump to Today Button */}
      <div className="px-4 py-2 border-b">
        <Button
          variant="outline"
          size="sm"
          onClick={jumpToCurrentYear}
          className="w-full flex items-center justify-center gap-2"
        >
          <CalendarDays className="w-4 h-4" />
          Jump to Today
        </Button>
      </div>

      {/* Months Grid - 3x4 layout */}
      <ScrollArea className="flex-1">
        <div className="grid grid-cols-3 gap-1 p-2">
          {months.map((month, index) => renderMiniMonth(month, index))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default YearCalendarView;
