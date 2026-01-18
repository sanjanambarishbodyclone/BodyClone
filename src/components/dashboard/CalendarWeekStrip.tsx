import { useState } from "react";
import { format, startOfWeek, addDays, isSameDay, isToday, addWeeks } from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Pill, Stethoscope, Clock, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface CalendarWeekStripProps {
  avatarUrl?: string | null;
  userName?: string;
  userId?: string;
  onDateSelect?: (date: Date, type: string) => void;
}

const reminderTypes = [
  { id: 'appointment', label: 'Appointment', icon: Clock, color: 'bg-blue-500' },
  { id: 'surgery', label: 'Surgery', icon: Stethoscope, color: 'bg-rose-500' },
  { id: 'medication', label: 'Medication', icon: Pill, color: 'bg-emerald-500' },
  { id: 'reminder', label: 'General Reminder', icon: Bell, color: 'bg-amber-500' },
];

const CalendarWeekStrip = ({ avatarUrl, userName, onDateSelect }: CalendarWeekStripProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [clickedDate, setClickedDate] = useState<Date | null>(null);
  
  const today = new Date();
  
  // Get the start of the current week with offset
  const weekStart = startOfWeek(addWeeks(today, weekOffset), { weekStartsOn: 0 });
  
  // Generate 7 days of the week
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Check if a date has events (past dates shown as highlighted for demo)
  const hasEvents = (date: Date) => {
    return date < today && !isSameDay(date, today);
  };

  const handleDateClick = (day: Date) => {
    setSelectedDate(day);
    setClickedDate(day);
    setReminderDialogOpen(true);
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      // Calculate week offset from today
      const diffWeeks = Math.floor((date.getTime() - today.getTime()) / (7 * 24 * 60 * 60 * 1000));
      setWeekOffset(diffWeeks);
      setCalendarOpen(false);
      setClickedDate(date);
      setReminderDialogOpen(true);
    }
  };

  const handleReminderSelect = (type: string) => {
    if (clickedDate && onDateSelect) {
      onDateSelect(clickedDate, type);
    }
    setReminderDialogOpen(false);
  };

  return (
    <>
      <div className="w-full bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl p-4 sm:p-6 mb-6">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          {/* User Avatar */}
          <Avatar className="w-10 h-10 sm:w-14 sm:h-14 border-2 border-primary ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={avatarUrl || undefined} alt={userName} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm sm:text-lg font-semibold">
              {userName?.charAt(0)?.toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>

          {/* Month and Date */}
          <h2 className="text-lg sm:text-2xl font-display font-semibold text-foreground">
            {format(selectedDate, 'MMMM d')}
          </h2>

          {/* Calendar Popover Only */}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button className="p-2 hover:bg-background/50 rounded-lg transition-colors flex-shrink-0">
                <CalendarIcon className="w-6 h-6 sm:w-8 sm:h-8 text-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleCalendarSelect}
                initialFocus
                captionLayout="dropdown-buttons"
                fromYear={1900}
                toYear={2100}
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Week Navigation + Scrollable Days */}
        <div className="flex items-center gap-2">
          {/* Previous Week Button */}
          <button 
            onClick={() => setWeekOffset(prev => prev - 1)}
            className="p-1 sm:p-2 hover:bg-background/50 rounded-full transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
          </button>

          {/* Scrollable Week Days Strip */}
          <ScrollArea className="flex-1 w-full">
            <div className="flex items-center justify-center gap-2 sm:gap-4 px-1 py-2 w-full">
              {weekDays.map((day, index) => {
                const isCurrentDay = isToday(day);
                const isSelected = isSameDay(day, selectedDate);
                const hasEvent = hasEvents(day);

                return (
                  <button
                    key={index}
                    onClick={() => handleDateClick(day)}
                    className="flex flex-col items-center gap-1 sm:gap-2 flex-1 min-w-[40px] max-w-[52px]"
                  >
                    {/* Day Label */}
                    <span className={cn(
                      "text-[10px] sm:text-xs font-medium uppercase whitespace-nowrap",
                      isCurrentDay ? "text-foreground font-bold" : "text-muted-foreground"
                    )}>
                      {isCurrentDay ? "TODAY" : dayLabels[index]}
                    </span>

                    {/* Day Number */}
                    <div className={cn(
                      "w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-sm sm:text-base font-semibold transition-all",
                      isCurrentDay && "bg-muted text-foreground",
                      hasEvent && !isCurrentDay && "bg-primary text-primary-foreground",
                      !isCurrentDay && !hasEvent && "text-muted-foreground hover:bg-muted/50",
                      isSelected && "ring-2 ring-primary ring-offset-2"
                    )}>
                      {format(day, 'd')}
                    </div>
                  </button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          {/* Next Week Button */}
          <button 
            onClick={() => setWeekOffset(prev => prev + 1)}
            className="p-1 sm:p-2 hover:bg-background/50 rounded-full transition-colors flex-shrink-0"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Reminder Type Selection Dialog */}
      <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              {clickedDate && format(clickedDate, 'EEEE, MMMM d, yyyy')}
            </DialogTitle>
            <DialogDescription>
              What would you like to schedule for this day?
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-3 pt-4">
            {reminderTypes.map((type) => (
              <Button
                key={type.id}
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2 hover:border-primary hover:bg-primary/5"
                onClick={() => handleReminderSelect(type.id)}
              >
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white", type.color)}>
                  <type.icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">{type.label}</span>
              </Button>
            ))}
          </div>

          <div className="flex justify-center pt-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setReminderDialogOpen(false)}
              className="text-muted-foreground"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CalendarWeekStrip;
