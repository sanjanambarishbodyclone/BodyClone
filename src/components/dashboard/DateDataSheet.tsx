import { useState, useEffect } from "react";
import { format, isSameDay, isBefore, isAfter } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Activity,
  Pill,
  Stethoscope,
  Building2,
  Calendar,
  Clock,
  Edit,
  Trash2,
  Plus,
  ChevronRight,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface DateDataSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  onAddNew: (section: "log" | "schedule") => void;
  onDataChange?: () => void;
}

interface HealthEntry {
  id: string;
  type: "symptom" | "medication" | "doctor" | "note";
  title: string;
  details?: string;
  severity?: string;
  source: "health_history";
}

interface ScheduledEntry {
  id: string;
  type: "doctor_visit" | "surgery" | "medication";
  title: string;
  details?: string;
  time?: string;
  source: "scheduled_events" | "surgery_history";
}

const DateDataSheet = ({
  open,
  onOpenChange,
  selectedDate,
  onAddNew,
  onDataChange,
}: DateDataSheetProps) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [healthEntries, setHealthEntries] = useState<HealthEntry[]>([]);
  const [scheduledEntries, setScheduledEntries] = useState<ScheduledEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    id: string;
    source: string;
    type: string;
  }>({ open: false, id: "", source: "", type: "" });

  const today = new Date();
  const isPastOrToday = isBefore(selectedDate, today) || isSameDay(selectedDate, today);
  const isFuture = isAfter(selectedDate, today);

  const fetchData = async () => {
    if (!user || !open) return;
    setLoading(true);

    const dateStr = format(selectedDate, "yyyy-MM-dd");

    try {
      // Fetch health history entries
      const { data: healthData } = await supabase
        .from("health_history")
        .select("*")
        .eq("user_id", user.id)
        .eq("diagnosis_date", dateStr);

      // Fetch surgery history
      const { data: surgeryData } = await supabase
        .from("surgery_history")
        .select("*")
        .eq("user_id", user.id)
        .eq("surgery_date", dateStr);

      // Fetch scheduled events
      const { data: scheduledData } = await supabase
        .from("scheduled_events")
        .select("*")
        .eq("user_id", user.id)
        .eq("event_date", dateStr);

      // Process health entries
      const health: HealthEntry[] = [];
      healthData?.forEach((record) => {
        let type: HealthEntry["type"] = "note";
        if (record.condition_name?.startsWith("Symptom:")) {
          type = "symptom";
        } else if (record.condition_name?.startsWith("Medication:")) {
          type = "medication";
        } else if (record.condition_name?.startsWith("Doctor Visit:")) {
          type = "doctor";
        } else if (record.status === "note") {
          type = "note";
        }

        health.push({
          id: record.id,
          type,
          title: record.condition_name?.replace(/^(Symptom|Medication|Doctor Visit|Daily Note): ?/, "") || record.condition_name || "Entry",
          details: record.notes || undefined,
          severity: record.severity || undefined,
          source: "health_history",
        });
      });

      // Process scheduled entries
      const scheduled: ScheduledEntry[] = [];
      
      scheduledData?.forEach((record) => {
        scheduled.push({
          id: record.id,
          type: record.event_type as ScheduledEntry["type"],
          title: record.title,
          details: record.doctor_name || record.hospital_clinic || record.dosage || undefined,
          time: record.event_time || undefined,
          source: "scheduled_events",
        });
      });

      surgeryData?.forEach((record) => {
        scheduled.push({
          id: record.id,
          type: "surgery",
          title: record.surgery_name,
          details: record.hospital || record.surgeon_name || undefined,
          source: "surgery_history",
        });
      });

      setHealthEntries(health);
      setScheduledEntries(scheduled);
    } catch (error) {
      console.error("Error fetching date data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, selectedDate, open]);

  const handleDelete = async () => {
    const { id, source, type } = deleteDialog;
    
    try {
      if (source === "health_history") {
        await supabase.from("health_history").delete().eq("id", id);
      } else if (source === "surgery_history") {
        await supabase.from("surgery_history").delete().eq("id", id);
      } else if (source === "scheduled_events") {
        await supabase.from("scheduled_events").delete().eq("id", id);
      }
      
      toast.success("Entry deleted successfully");
      fetchData();
      onDataChange?.();
    } catch (error) {
      console.error("Error deleting entry:", error);
      toast.error("Failed to delete entry");
    } finally {
      setDeleteDialog({ open: false, id: "", source: "", type: "" });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "symptom":
        return <Activity className="w-4 h-4 text-rose-500" />;
      case "medication":
        return <Pill className="w-4 h-4 text-emerald-500" />;
      case "doctor":
      case "doctor_visit":
        return <Stethoscope className="w-4 h-4 text-sky-500" />;
      case "surgery":
        return <Building2 className="w-4 h-4 text-violet-500" />;
      case "note":
        return <FileText className="w-4 h-4 text-muted-foreground" />;
      default:
        return <Calendar className="w-4 h-4 text-primary" />;
    }
  };

  const getTypeBgColor = (type: string) => {
    switch (type) {
      case "symptom":
        return "bg-rose-500/10";
      case "medication":
        return "bg-emerald-500/10";
      case "doctor":
      case "doctor_visit":
        return "bg-sky-500/10";
      case "surgery":
        return "bg-violet-500/10";
      default:
        return "bg-muted";
    }
  };

  const hasData = healthEntries.length > 0 || scheduledEntries.length > 0;

  const renderEntry = (
    entry: HealthEntry | ScheduledEntry,
    source: string
  ) => (
    <div
      key={entry.id}
      className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 group hover:bg-muted/50 transition-colors"
    >
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0", getTypeBgColor(entry.type))}>
        {getTypeIcon(entry.type)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{entry.title}</p>
        {entry.details && (
          <p className="text-xs text-muted-foreground truncate">{entry.details}</p>
        )}
        {"severity" in entry && entry.severity && (
          <span className={cn(
            "inline-block mt-1 text-xs px-2 py-0.5 rounded-full capitalize",
            entry.severity === "high" ? "bg-rose-500/10 text-rose-600" :
            entry.severity === "medium" ? "bg-amber-500/10 text-amber-600" :
            "bg-emerald-500/10 text-emerald-600"
          )}>
            {entry.severity}
          </span>
        )}
        {"time" in entry && entry.time && (
          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{entry.time}</span>
          </div>
        )}
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => setDeleteDialog({ open: true, id: entry.id, source, type: entry.type })}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  const content = (
    <div className="h-full flex flex-col">
      <SheetHeader className="px-4 py-3 border-b">
        <SheetTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          {format(selectedDate, "EEEE, MMMM d, yyyy")}
        </SheetTitle>
      </SheetHeader>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : !hasData ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground mb-4">No entries for this date</p>
              <div className="flex flex-col gap-2">
                {isPastOrToday && (
                  <Button
                    onClick={() => {
                      onOpenChange(false);
                      onAddNew("log");
                    }}
                    className="gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Health Log
                  </Button>
                )}
                <Button
                  variant={isPastOrToday ? "outline" : "default"}
                  onClick={() => {
                    onOpenChange(false);
                    onAddNew("schedule");
                  }}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Schedule Event
                </Button>
              </div>
            </div>
          ) : (
            <Tabs defaultValue={healthEntries.length > 0 ? "logs" : "scheduled"}>
              <TabsList className="w-full">
                <TabsTrigger value="logs" className="flex-1">
                  Logs ({healthEntries.length})
                </TabsTrigger>
                <TabsTrigger value="scheduled" className="flex-1">
                  Scheduled ({scheduledEntries.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="logs" className="space-y-3 mt-4">
                {healthEntries.length > 0 ? (
                  healthEntries.map((entry) => renderEntry(entry, "health_history"))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-2">No logs for this date</p>
                    {isPastOrToday && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          onOpenChange(false);
                          onAddNew("log");
                        }}
                        className="gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        Add Log
                      </Button>
                    )}
                  </div>
                )}
                
                {isPastOrToday && healthEntries.length > 0 && (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => {
                      onOpenChange(false);
                      onAddNew("log");
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add More
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="scheduled" className="space-y-3 mt-4">
                {scheduledEntries.length > 0 ? (
                  scheduledEntries.map((entry) => renderEntry(entry, entry.source))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-2">No scheduled events</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onOpenChange(false);
                        onAddNew("schedule");
                      }}
                      className="gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Schedule Event
                    </Button>
                  </div>
                )}
                
                {scheduledEntries.length > 0 && (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={() => {
                      onOpenChange(false);
                      onAddNew("schedule");
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add More
                  </Button>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </ScrollArea>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-[85vh] p-0 rounded-t-3xl">
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md h-[70vh] p-0 overflow-hidden">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default DateDataSheet;
