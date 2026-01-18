import { useState, useEffect } from "react";
import { format, startOfWeek, addDays, isSameDay, isToday, addWeeks } from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
interface EnhancedCalendarProps {
  avatarUrl?: string | null;
  userName?: string;
  onDateSelect: (date: Date) => void;
  onCalendarIconClick?: () => void;
}
interface DateLogData {
  [dateStr: string]: {
    hasSymptoms: boolean;
    hasMedication: boolean;
    hasDoctorVisit: boolean;
    hasSurgery: boolean;
  };
}
const EnhancedCalendar = ({
  avatarUrl,
  userName,
  onDateSelect,
  onCalendarIconClick
}: EnhancedCalendarProps) => {
  const {
    user
  } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [dateLogData, setDateLogData] = useState<DateLogData>({});
  const today = new Date();
  const weekStart = startOfWeek(addWeeks(today, weekOffset), {
    weekStartsOn: 0
  });
  const weekDays = Array.from({
    length: 7
  }, (_, i) => addDays(weekStart, i));
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Fetch health log data for visible dates
  useEffect(() => {
    const fetchLogData = async () => {
      if (!user) return;
      const startDate = format(weekDays[0], "yyyy-MM-dd");
      const endDate = format(weekDays[6], "yyyy-MM-dd");
      try {
        // Fetch health history (symptoms, doctor visits, medications)
        const {
          data: healthData
        } = await supabase.from("health_history").select("diagnosis_date, condition_name, status").eq("user_id", user.id).gte("diagnosis_date", startDate).lte("diagnosis_date", endDate);

        // Fetch surgery history
        const {
          data: surgeryData
        } = await supabase.from("surgery_history").select("surgery_date").eq("user_id", user.id).gte("surgery_date", startDate).lte("surgery_date", endDate);

        // Process data into date-based lookup
        const logData: DateLogData = {};
        healthData?.forEach(record => {
          const dateStr = record.diagnosis_date;
          if (!dateStr) return;
          if (!logData[dateStr]) {
            logData[dateStr] = {
              hasSymptoms: false,
              hasMedication: false,
              hasDoctorVisit: false,
              hasSurgery: false
            };
          }
          if (record.condition_name?.startsWith('Symptom:') || record.status === 'logged') {
            logData[dateStr].hasSymptoms = true;
          }
          if (record.condition_name?.startsWith('Medication:') || record.status === 'medication') {
            logData[dateStr].hasMedication = true;
          }
          if (record.condition_name?.startsWith('Doctor Visit:') || record.status === 'visit') {
            logData[dateStr].hasDoctorVisit = true;
          }
        });
        surgeryData?.forEach(record => {
          const dateStr = record.surgery_date;
          if (!logData[dateStr]) {
            logData[dateStr] = {
              hasSymptoms: false,
              hasMedication: false,
              hasDoctorVisit: false,
              hasSurgery: false
            };
          }
          logData[dateStr].hasSurgery = true;
        });
        setDateLogData(logData);
      } catch (error) {
        console.error("Error fetching log data:", error);
      }
    };
    fetchLogData();
  }, [user, weekOffset]);
  const handleDateClick = (day: Date) => {
    setSelectedDate(day);
    onDateSelect(day);
  };
  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      const diffWeeks = Math.floor((date.getTime() - today.getTime()) / (7 * 24 * 60 * 60 * 1000));
      setWeekOffset(diffWeeks);
      setCalendarOpen(false);
      onDateSelect(date);
    }
  };
  const getDateDots = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const data = dateLogData[dateStr];
    if (!data) return null;
    const dots = [];
    if (data.hasSymptoms) dots.push({
      color: 'bg-rose-500',
      key: 'symptoms'
    });
    if (data.hasMedication) dots.push({
      color: 'bg-emerald-500',
      key: 'medication'
    });
    if (data.hasDoctorVisit) dots.push({
      color: 'bg-sky-500',
      key: 'doctor'
    });
    if (data.hasSurgery) dots.push({
      color: 'bg-violet-500',
      key: 'surgery'
    });
    if (dots.length === 0) return null;
    return <div className="flex gap-0.5 justify-center mt-1">
        {dots.slice(0, 4).map(dot => <span key={dot.key} className={cn("w-1.5 h-1.5 rounded-full", dot.color)} />)}
      </div>;
  };
  return <div className="w-full bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-4 border border-border/30">
      <div className="flex items-center justify-between mb-4">
        {/* User Avatar */}
        <Avatar className="w-10 h-10 border-2 border-primary ring-2 ring-primary/20 flex-shrink-0">
          <AvatarImage src={avatarUrl || undefined} alt={userName} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
            {userName?.charAt(0)?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>

        {/* Month and Date */}
        <h2 className="text-lg font-display font-semibold text-foreground">
          {format(selectedDate, 'MMMM d')}
        </h2>

        {/* Calendar Icon - Opens Full Calendar */}
        <button 
          onClick={onCalendarIconClick}
          className="p-2 hover:bg-background/50 rounded-lg transition-colors flex-shrink-0"
        >
          <CalendarIcon className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Color Legend */}
      

      {/* Week Navigation */}
      <div className="flex items-center gap-2">
        <button onClick={() => setWeekOffset(prev => prev - 1)} className="p-1.5 hover:bg-background/50 rounded-full transition-colors flex-shrink-0">
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </button>

        <ScrollArea className="flex-1 w-full">
          <div className="flex items-center justify-center gap-1.5 px-1 py-2 w-full">
            {weekDays.map((day, index) => {
            const isCurrentDay = isToday(day);
            const isSelected = isSameDay(day, selectedDate);
            return <button key={index} onClick={() => handleDateClick(day)} className="flex flex-col items-center gap-0.5 flex-1 min-w-[38px] max-w-[48px]">
                  <span className={cn("text-[9px] font-medium uppercase", isCurrentDay ? "text-primary font-bold" : "text-muted-foreground")}>
                    {isCurrentDay ? "TODAY" : dayLabels[index]}
                  </span>

                  <div className={cn("w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all", isCurrentDay && !isSelected && "bg-primary/10 text-primary", isSelected && "bg-primary text-primary-foreground shadow-md", !isCurrentDay && !isSelected && "text-muted-foreground hover:bg-muted/50")}>
                    {format(day, 'd')}
                  </div>

                  {/* Color-coded dots */}
                  {getDateDots(day)}
                </button>;
          })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <button onClick={() => setWeekOffset(prev => prev + 1)} className="p-1.5 hover:bg-background/50 rounded-full transition-colors flex-shrink-0">
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>;
};
export default EnhancedCalendar;