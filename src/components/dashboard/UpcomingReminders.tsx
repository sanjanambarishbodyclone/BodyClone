import { useEffect, useState } from "react";
import { format, isSameDay, addDays } from "date-fns";
import { Bell, Stethoscope, Building2, Pill, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface UpcomingEvent {
  id: string;
  type: "doctor" | "surgery" | "medication";
  title: string;
  date: Date;
  details: string;
  time?: string;
}

interface UpcomingRemindersProps {
  onEventClick?: (date: Date) => void;
}

const UpcomingReminders = ({ onEventClick }: UpcomingRemindersProps) => {
  const { user } = useAuth();
  const [events, setEvents] = useState<UpcomingEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const tomorrow = addDays(today, 1);

  useEffect(() => {
    const fetchUpcomingEvents = async () => {
      if (!user) return;

      try {
        const todayStr = format(today, "yyyy-MM-dd");

        // Fetch from scheduled_events table
        const { data: scheduledData } = await supabase
          .from("scheduled_events")
          .select("*")
          .eq("user_id", user.id)
          .gte("event_date", todayStr)
          .eq("status", "scheduled")
          .order("event_date", { ascending: true })
          .limit(10);

        // Also fetch legacy data from health_history for backwards compatibility
        const { data: healthData } = await supabase
          .from("health_history")
          .select("*")
          .eq("user_id", user.id)
          .gte("diagnosis_date", todayStr)
          .in("status", ["visit"])
          .order("diagnosis_date", { ascending: true });

        // Fetch future surgeries from surgery_history
        const { data: surgeryData } = await supabase
          .from("surgery_history")
          .select("*")
          .eq("user_id", user.id)
          .gte("surgery_date", todayStr)
          .order("surgery_date", { ascending: true });

        const upcomingEvents: UpcomingEvent[] = [];

        // Process scheduled_events
        scheduledData?.forEach((record) => {
          const eventType = record.event_type as "doctor_visit" | "surgery" | "medication";
          let type: "doctor" | "surgery" | "medication";
          let details = "";

          if (eventType === "doctor_visit") {
            type = "doctor";
            details = record.doctor_name || record.hospital_clinic || "Doctor Visit";
          } else if (eventType === "surgery") {
            type = "surgery";
            details = record.hospital_clinic || record.surgeon_name || "Surgery";
          } else {
            type = "medication";
            details = record.dosage 
              ? `${record.dosage}${record.frequency ? ` - ${record.frequency}` : ""}`
              : record.frequency || "Medication";
          }

          upcomingEvents.push({
            id: record.id,
            type,
            title: record.title,
            date: new Date(record.event_date),
            details,
            time: record.event_time || undefined,
          });
        });

        // Process legacy health_history doctor visits
        healthData?.forEach((record) => {
          if (record.diagnosis_date) {
            // Check if not already in scheduled_events
            const exists = upcomingEvents.some(
              e => e.type === "doctor" && 
              format(e.date, "yyyy-MM-dd") === record.diagnosis_date &&
              e.details === (record.treating_physician || "Doctor")
            );
            
            if (!exists) {
              upcomingEvents.push({
                id: record.id,
                type: "doctor",
                title: record.condition_name?.replace("Doctor Visit: ", "") || "Doctor Visit",
                date: new Date(record.diagnosis_date),
                details: record.treating_physician || "Doctor",
              });
            }
          }
        });

        // Process legacy surgery_history
        surgeryData?.forEach((record) => {
          // Check if not already in scheduled_events
          const exists = upcomingEvents.some(
            e => e.type === "surgery" && 
            format(e.date, "yyyy-MM-dd") === record.surgery_date &&
            e.title === record.surgery_name
          );
          
          if (!exists) {
            upcomingEvents.push({
              id: record.id,
              type: "surgery",
              title: record.surgery_name,
              date: new Date(record.surgery_date),
              details: record.hospital || "Hospital",
            });
          }
        });

        // Sort by date
        upcomingEvents.sort((a, b) => a.date.getTime() - b.date.getTime());

        setEvents(upcomingEvents.slice(0, 5)); // Show max 5 upcoming events
      } catch (error) {
        console.error("Error fetching upcoming events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingEvents();
  }, [user]);

  if (loading) {
    return null;
  }

  if (events.length === 0) {
    return null;
  }

  const getDateLabel = (date: Date) => {
    if (isSameDay(date, today)) {
      return "Today";
    }
    if (isSameDay(date, tomorrow)) {
      return "Tomorrow";
    }
    return format(date, "MMM d");
  };

  const getEventIcon = (type: "doctor" | "surgery" | "medication") => {
    switch (type) {
      case "doctor":
        return <Stethoscope className="w-5 h-5 text-sky-500" />;
      case "surgery":
        return <Building2 className="w-5 h-5 text-violet-500" />;
      case "medication":
        return <Pill className="w-5 h-5 text-emerald-500" />;
    }
  };

  const getEventBgColor = (type: "doctor" | "surgery" | "medication") => {
    switch (type) {
      case "doctor":
        return "bg-sky-500/10";
      case "surgery":
        return "bg-violet-500/10";
      case "medication":
        return "bg-emerald-500/10";
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-4 border border-border/30">
      <div className="flex items-center gap-2 mb-3">
        <Bell className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Upcoming</h3>
      </div>

      <div className="space-y-2">
        {events.map((event) => {
          const isToday = isSameDay(event.date, today);
          const isTomorrow = isSameDay(event.date, tomorrow);

          return (
            <button
              key={event.id}
              onClick={() => onEventClick?.(event.date)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all",
                "hover:bg-background/50 text-left",
                (isToday || isTomorrow) && "bg-background/50"
              )}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                  getEventBgColor(event.type)
                )}
              >
                {getEventIcon(event.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      isToday
                        ? "bg-primary text-primary-foreground"
                        : isTomorrow
                        ? "bg-accent/20 text-accent"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {getDateLabel(event.date)}
                  </span>
                  {event.time && (
                    <span className="text-xs text-muted-foreground">
                      {event.time}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-foreground truncate mt-1">
                  {event.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {event.details}
                </p>
              </div>

              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default UpcomingReminders;