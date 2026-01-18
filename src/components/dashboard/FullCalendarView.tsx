import { useState, useEffect, useMemo, useRef } from "react";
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
  addMonths,
  isSameMonth,
  getYear,
  parse,
  isValid,
} from "date-fns";
import { X, Settings, Calendar as CalendarIcon, CalendarDays, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Stethoscope, Bell, Clock, Activity, Pill } from "lucide-react";
import YearCalendarView from "./YearCalendarView";

interface FullCalendarViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDateSelect: (date: Date, section: "log" | "schedule") => void;
}

interface DateEventData {
  hasSymptoms: boolean;
  hasMedication: boolean;
  hasDoctorVisit: boolean;
  hasSurgery: boolean;
  hasScheduledEvent: boolean;
  symptoms?: string[];
  medications?: string[];
  doctorVisits?: { name: string; reason: string }[];
  surgeries?: { name: string; hospital: string }[];
  scheduledEvents?: { type: string; title: string; time?: string }[];
}

type ViewMode = "month" | "year";

const FullCalendarView = ({
  open,
  onOpenChange,
  onDateSelect,
}: FullCalendarViewProps) => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [dateEventData, setDateEventData] = useState<Record<string, DateEventData>>({});
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedYear, setSelectedYear] = useState(getYear(new Date()));
  const [goToDateOpen, setGoToDateOpen] = useState(false);
  const [goToDateValue, setGoToDateValue] = useState<Date | undefined>(undefined);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const currentMonthRef = useRef<HTMLDivElement>(null);
  const monthRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const today = new Date();
  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  // Generate months: 21 years before and 21 years after current year (total 43 years = 516 months)
  const months = useMemo(() => {
    const startYear = getYear(today) - 21;
    const startDate = new Date(startYear, 0, 1); // January of 21 years ago
    return Array.from({ length: 516 }, (_, i) => addMonths(startDate, i));
  }, []);

  // Find the index of the current month for auto-scrolling
  const currentMonthIndex = useMemo(() => {
    const currentYear = getYear(today);
    const currentMonth = today.getMonth();
    const startYear = currentYear - 21;
    return (currentYear - startYear) * 12 + currentMonth;
  }, []);

  // Function to scroll to today
  const scrollToToday = () => {
    if (currentMonthRef.current) {
      currentMonthRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Function to go to a specific date
  const goToSpecificDate = (date: Date) => {
    const monthKey = format(date, "yyyy-MM");
    const monthElement = monthRefs.current.get(monthKey);
    
    if (monthElement) {
      monthElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    
    // Also update year view if in year mode
    if (viewMode === "year") {
      setSelectedYear(getYear(date));
      setViewMode("month");
      // Give time for view to switch, then scroll
      setTimeout(() => {
        const el = monthRefs.current.get(monthKey);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
    
    setGoToDateOpen(false);
    setGoToDateValue(undefined);
  };

  // Fetch all events data
  useEffect(() => {
    const fetchEventData = async () => {
      if (!user) return;

      try {
        // Fetch health history
        const { data: healthData } = await supabase
          .from("health_history")
          .select("*")
          .eq("user_id", user.id);

        // Fetch surgery history
        const { data: surgeryData } = await supabase
          .from("surgery_history")
          .select("*")
          .eq("user_id", user.id);

        const eventData: Record<string, DateEventData> = {};

        // Process health data
        healthData?.forEach((record) => {
          const dateStr = record.diagnosis_date;
          if (!dateStr) return;

          if (!eventData[dateStr]) {
            eventData[dateStr] = {
              hasSymptoms: false,
              hasMedication: false,
              hasDoctorVisit: false,
              hasSurgery: false,
              hasScheduledEvent: false,
              symptoms: [],
              medications: [],
              doctorVisits: [],
              surgeries: [],
              scheduledEvents: [],
            };
          }

          if (record.condition_name?.startsWith("Symptom:")) {
            eventData[dateStr].hasSymptoms = true;
            eventData[dateStr].symptoms?.push(
              record.condition_name.replace("Symptom: ", "")
            );
          }
          if (record.condition_name?.startsWith("Medication:")) {
            eventData[dateStr].hasMedication = true;
            eventData[dateStr].medications?.push(
              record.condition_name.replace("Medication: ", "")
            );
          }
          if (record.condition_name?.startsWith("Doctor Visit:")) {
            eventData[dateStr].hasDoctorVisit = true;
            eventData[dateStr].doctorVisits?.push({
              name: record.treating_physician || "Doctor",
              reason: record.condition_name.replace("Doctor Visit: ", ""),
            });
          }

          // Check if it's a future scheduled event
          const recordDate = new Date(dateStr);
          if (isBefore(today, recordDate)) {
            eventData[dateStr].hasScheduledEvent = true;
            eventData[dateStr].scheduledEvents?.push({
              type: record.status || "event",
              title: record.condition_name || "Scheduled Event",
            });
          }
        });

        // Process surgery data
        surgeryData?.forEach((record) => {
          const dateStr = record.surgery_date;
          if (!eventData[dateStr]) {
            eventData[dateStr] = {
              hasSymptoms: false,
              hasMedication: false,
              hasDoctorVisit: false,
              hasSurgery: false,
              hasScheduledEvent: false,
              symptoms: [],
              medications: [],
              doctorVisits: [],
              surgeries: [],
              scheduledEvents: [],
            };
          }

          eventData[dateStr].hasSurgery = true;
          eventData[dateStr].surgeries?.push({
            name: record.surgery_name,
            hospital: record.hospital || "",
          });

          // Check if it's a future scheduled surgery
          const recordDate = new Date(dateStr);
          if (isBefore(today, recordDate)) {
            eventData[dateStr].hasScheduledEvent = true;
            eventData[dateStr].scheduledEvents?.push({
              type: "surgery",
              title: record.surgery_name,
            });
          }
        });

        setDateEventData(eventData);
      } catch (error) {
        console.error("Error fetching event data:", error);
      }
    };

    if (open) {
      fetchEventData();
    }
  }, [user, open]);

  // Auto-scroll to current month when calendar opens
  useEffect(() => {
    if (open && viewMode === "month") {
      // Delay to ensure DOM is ready
      const timeoutId = setTimeout(() => {
        if (currentMonthRef.current) {
          currentMonthRef.current.scrollIntoView({ behavior: "auto", block: "start" });
        }
      }, 150);
      return () => clearTimeout(timeoutId);
    }
  }, [open, viewMode]);

  const getMonthDays = (month: Date) => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    const dateStr = format(date, "yyyy-MM-dd");
    const isPastOrToday = isBefore(date, today) || isSameDay(date, today);
    const data = dateEventData[dateStr];

    // Determine what to show based on date and existing data
    if (isPastOrToday) {
      onDateSelect(date, "log");
    } else {
      onDateSelect(date, "schedule");
    }
    onOpenChange(false);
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
      <div className="flex gap-0.5 justify-center mt-0.5">
        {dots.slice(0, 4).map((dot) => (
          <span
            key={dot.key}
            className={cn("w-1 h-1 rounded-full", dot.color)}
          />
        ))}
      </div>
    );
  };

  const renderDateHoverContent = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const data = dateEventData[dateStr];
    const isPastOrToday = isBefore(date, today) || isSameDay(date, today);

    if (!data) return null;

    return (
      <div className="space-y-2 text-xs">
        <div className="font-semibold border-b pb-1 text-foreground">
          {format(date, "MMM d")}
        </div>

        {isPastOrToday && data.hasSymptoms && (
          <div className="flex items-center gap-1.5 text-rose-600">
            <Activity className="w-3 h-3" />
            <span>Symptoms logged</span>
          </div>
        )}

        {isPastOrToday && data.hasMedication && (
          <div className="flex items-center gap-1.5 text-emerald-600">
            <Pill className="w-3 h-3" />
            <span>Medication taken</span>
          </div>
        )}

        {data.hasDoctorVisit && (
          <div className="flex items-center gap-1.5 text-sky-600">
            <Stethoscope className="w-3 h-3" />
            <span>Doctor Visit {isPastOrToday ? "logged" : "scheduled"}</span>
          </div>
        )}

        {data.hasSurgery && (
          <div className="flex items-center gap-1.5 text-violet-600">
            <Clock className="w-3 h-3" />
            <span>Surgery {isPastOrToday ? "logged" : "scheduled"}</span>
          </div>
        )}

        <div className="pt-1 border-t flex gap-2 text-muted-foreground">
          {isPastOrToday && <span className="hover:text-primary cursor-pointer">View log →</span>}
          {data.hasScheduledEvent && <span className="hover:text-primary cursor-pointer">View schedule →</span>}
        </div>
      </div>
    );
  };

  const renderMonth = (month: Date, index: number) => {
    const days = getMonthDays(month);
    const monthYear = getYear(month);
    const isJanuary = month.getMonth() === 0;
    const isCurrentMonth = isSameMonth(month, today);
    const monthKey = format(month, "yyyy-MM");

    // Store ref for this month
    const setRef = (el: HTMLDivElement | null) => {
      if (el) {
        monthRefs.current.set(monthKey, el);
        if (isCurrentMonth) {
          (currentMonthRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        }
      }
    };

    return (
      <div 
        key={index} 
        className="mb-6"
        ref={setRef}
      >
        {/* Show year header for January or first month in the list */}
        {(isJanuary || index === 0) && (
          <div className="text-center font-bold text-lg text-primary mb-4 py-2 border-b border-primary/20">
            {monthYear}
          </div>
        )}
        <h3 className="text-center font-semibold text-foreground mb-3">
          {format(month, "MMMM yyyy")}
        </h3>

        {/* Day labels */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {dayLabels.map((label, i) => (
            <div
              key={i}
              className="text-center text-[10px] font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, dayIndex) => {
            const isCurrentMonth = isSameMonth(day, month);
            const isCurrentDay = isToday(day);
            const dateStr = format(day, "yyyy-MM-dd");
            const hasData = dateEventData[dateStr];
            const isPastOrToday = isBefore(day, today) || isSameDay(day, today);

            if (!isCurrentMonth) {
              return <div key={dayIndex} className="w-full aspect-square" />;
            }

            const dateButton = (
              <button
                onClick={() => handleDateClick(day)}
                className={cn(
                  "w-full aspect-square flex flex-col items-center justify-center rounded-full text-sm transition-all relative",
                  isCurrentDay && "bg-primary text-primary-foreground font-bold",
                  !isCurrentDay && isPastOrToday && hasData && "text-primary font-medium",
                  !isCurrentDay && !isPastOrToday && hasData && "text-accent font-medium",
                  !isCurrentDay && !hasData && "text-foreground hover:bg-muted/50"
                )}
              >
                <span>{format(day, "d")}</span>
                {getDateDots(day)}
              </button>
            );

            if (hasData) {
              return (
                <HoverCard key={dayIndex} openDelay={300} closeDelay={100}>
                  <HoverCardTrigger asChild>{dateButton}</HoverCardTrigger>
                  <HoverCardContent className="w-48 p-2" align="center" side="top">
                    {renderDateHoverContent(day)}
                  </HoverCardContent>
                </HoverCard>
              );
            }

            return <div key={dayIndex}>{dateButton}</div>;
          })}
        </div>
      </div>
    );
  };

  const content = (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <button
          onClick={() => onOpenChange(false)}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* View Mode Toggle */}
        <div className="flex items-center bg-muted rounded-full p-1">
          <button
            onClick={() => setViewMode("month")}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              viewMode === "month"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            Month
          </button>
          <button
            onClick={() => setViewMode("year")}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              viewMode === "year"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            Year
          </button>
        </div>

        <button className="p-2 hover:bg-muted rounded-lg transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Jump to Today & Go to Date */}
      <div className="px-4 py-2 border-b flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={scrollToToday}
          className="flex-1 flex items-center justify-center gap-2"
        >
          <CalendarDays className="w-4 h-4" />
          Today
        </Button>
        
        <Popover open={goToDateOpen} onOpenChange={setGoToDateOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              Go to Date
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="center">
            <Calendar
              mode="single"
              selected={goToDateValue}
              onSelect={(date) => {
                if (date) {
                  setGoToDateValue(date);
                  goToSpecificDate(date);
                }
              }}
              initialFocus
              fromYear={getYear(today) - 21}
              toYear={getYear(today) + 21}
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 px-4 py-2 border-b bg-muted/30">
        {dayLabels.map((label, i) => (
          <div
            key={i}
            className="text-center text-xs font-medium text-muted-foreground"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar Content */}
      {viewMode === "month" ? (
        <ScrollArea className="flex-1 px-4">
          <div className="py-4">
            {months.map((month, index) => renderMonth(month, index))}
          </div>
        </ScrollArea>
      ) : (
        <YearCalendarView
          dateEventData={dateEventData}
          onDateClick={handleDateClick}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
        />
      )}

      {/* Legend */}
      <div className="px-4 py-3 border-t bg-muted/20">
        <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Symptoms</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Medication</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-500" />
            <span>Doctor</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-violet-500" />
            <span>Surgery</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-[95vh] p-0 rounded-t-3xl">
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md h-[85vh] p-0 overflow-hidden">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default FullCalendarView;
