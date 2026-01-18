import { useState, useEffect } from "react";
import { format } from "date-fns";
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
  Bell,
  Trash2,
  Calendar,
  Clock,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface TodaySummarySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewType: "symptoms" | "medications" | "reminders";
  onDataChange?: () => void;
}

interface Entry {
  id: string;
  title: string;
  details?: string;
  time?: string;
  severity?: string;
  source: string;
  status?: string;
  isScheduled?: boolean;
}

const TodaySummarySheet = ({
  open,
  onOpenChange,
  viewType,
  onDataChange,
}: TodaySummarySheetProps) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    id: string;
    source: string;
  }>({ open: false, id: "", source: "" });

  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  const fetchData = async () => {
    if (!user || !open) return;
    setLoading(true);

    try {
      const items: Entry[] = [];

      if (viewType === "symptoms") {
        const { data } = await supabase
          .from("health_history")
          .select("*")
          .eq("user_id", user.id)
          .eq("diagnosis_date", todayStr)
          .like("condition_name", "Symptom:%");

        data?.forEach((record) => {
          items.push({
            id: record.id,
            title: record.condition_name?.replace("Symptom: ", "") || "Symptom",
            details: record.notes || undefined,
            severity: record.severity || undefined,
            source: "health_history",
          });
        });
      } else if (viewType === "medications") {
        // Fetch logged medications from health_history
        const { data: loggedMeds } = await supabase
          .from("health_history")
          .select("*")
          .eq("user_id", user.id)
          .eq("diagnosis_date", todayStr)
          .like("condition_name", "Medication:%");

        loggedMeds?.forEach((record) => {
          items.push({
            id: record.id,
            title: record.condition_name?.replace("Medication: ", "") || "Medication",
            details: record.medications?.join(", ") || record.notes || undefined,
            source: "health_history",
            status: "taken",
          });
        });

        // Fetch scheduled medications for today
        const { data: scheduledMeds } = await supabase
          .from("scheduled_events")
          .select("*")
          .eq("user_id", user.id)
          .eq("event_date", todayStr)
          .eq("event_type", "medication");

        scheduledMeds?.forEach((record) => {
          items.push({
            id: record.id,
            title: record.medication_name || record.title,
            details: record.dosage || undefined,
            time: record.event_time || undefined,
            source: "scheduled_events",
            status: record.status || "scheduled",
            isScheduled: true,
          });
        });
      } else if (viewType === "reminders") {
        const { data: scheduledData } = await supabase
          .from("scheduled_events")
          .select("*")
          .eq("user_id", user.id)
          .eq("event_date", todayStr)
          .eq("status", "scheduled");

        scheduledData?.forEach((record) => {
          items.push({
            id: record.id,
            title: record.title,
            details: record.doctor_name || record.hospital_clinic || record.dosage || undefined,
            time: record.event_time || undefined,
            source: "scheduled_events",
          });
        });
      }

      setEntries(items);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, open, viewType]);

  const handleDelete = async () => {
    const { id, source } = deleteDialog;
    
    try {
      if (source === "health_history") {
        await supabase.from("health_history").delete().eq("id", id);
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
      setDeleteDialog({ open: false, id: "", source: "" });
    }
  };

  const handleMarkAsTaken = async (entryId: string) => {
    try {
      const { error } = await supabase
        .from("scheduled_events")
        .update({ status: "completed" })
        .eq("id", entryId);

      if (error) throw error;
      
      toast.success("Medication marked as taken!");
      fetchData();
      onDataChange?.();
    } catch (error) {
      console.error("Error updating medication:", error);
      toast.error("Failed to update medication");
    }
  };

  const handleSkipMedication = async (entryId: string) => {
    try {
      const { error } = await supabase
        .from("scheduled_events")
        .update({ status: "skipped" })
        .eq("id", entryId);

      if (error) throw error;
      
      toast.success("Medication skipped");
      fetchData();
      onDataChange?.();
    } catch (error) {
      console.error("Error updating medication:", error);
      toast.error("Failed to update medication");
    }
  };

  const getIcon = () => {
    switch (viewType) {
      case "symptoms":
        return <Activity className="w-5 h-5 text-rose-500" />;
      case "medications":
        return <Pill className="w-5 h-5 text-emerald-500" />;
      case "reminders":
        return <Bell className="w-5 h-5 text-primary" />;
    }
  };

  const getTitle = () => {
    switch (viewType) {
      case "symptoms":
        return "Today's Symptoms";
      case "medications":
        return "Today's Medications";
      case "reminders":
        return "Today's Reminders";
    }
  };

  const getEmptyMessage = () => {
    switch (viewType) {
      case "symptoms":
        return "No symptoms logged today";
      case "medications":
        return "No medications for today";
      case "reminders":
        return "No reminders for today";
    }
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      completed: { bg: "bg-emerald-500/10", text: "text-emerald-600", label: "Taken" },
      taken: { bg: "bg-emerald-500/10", text: "text-emerald-600", label: "Taken" },
      skipped: { bg: "bg-amber-500/10", text: "text-amber-600", label: "Skipped" },
      scheduled: { bg: "bg-primary/10", text: "text-primary", label: "Pending" },
    };
    
    const config = statusConfig[status] || statusConfig.scheduled;
    
    return (
      <span className={cn("inline-block text-xs px-2 py-0.5 rounded-full", config.bg, config.text)}>
        {config.label}
      </span>
    );
  };

  const content = (
    <div className="h-full flex flex-col">
      <SheetHeader className="px-4 py-3 border-b">
        <SheetTitle className="flex items-center gap-2">
          {getIcon()}
          {getTitle()}
        </SheetTitle>
        <p className="text-xs text-muted-foreground">{format(today, "MMMM d, yyyy")}</p>
      </SheetHeader>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                {getIcon()}
              </div>
              <p className="text-muted-foreground">{getEmptyMessage()}</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 group hover:bg-muted/50 transition-colors"
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                  viewType === "symptoms" ? "bg-rose-500/10" :
                  viewType === "medications" ? "bg-emerald-500/10" :
                  "bg-primary/10"
                )}>
                  {viewType === "symptoms" && <Activity className="w-5 h-5 text-rose-500" />}
                  {viewType === "medications" && <Pill className="w-5 h-5 text-emerald-500" />}
                  {viewType === "reminders" && <Bell className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{entry.title}</p>
                  {entry.details && (
                    <p className="text-xs text-muted-foreground truncate">{entry.details}</p>
                  )}
                  {entry.severity && (
                    <span className={cn(
                      "inline-block mt-1 text-xs px-2 py-0.5 rounded-full capitalize",
                      entry.severity === "high" ? "bg-rose-500/10 text-rose-600" :
                      entry.severity === "medium" ? "bg-amber-500/10 text-amber-600" :
                      "bg-emerald-500/10 text-emerald-600"
                    )}>
                      {entry.severity}
                    </span>
                  )}
                  {viewType === "medications" && entry.isScheduled && (
                    <div className="mt-1">
                      {getStatusBadge(entry.status)}
                    </div>
                  )}
                  {entry.time && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>{entry.time}</span>
                    </div>
                  )}
                </div>
                
                {/* Actions for medications */}
                {viewType === "medications" && entry.isScheduled && entry.status === "scheduled" ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10"
                      onClick={() => handleMarkAsTaken(entry.id)}
                      title="Mark as taken"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                      onClick={() => handleSkipMedication(entry.id)}
                      title="Skip"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteDialog({ open: true, id: entry.id, source: entry.source })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))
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
        <SheetContent side="bottom" className="h-[70vh] p-0 rounded-t-3xl">
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md h-[60vh] p-0 overflow-hidden">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default TodaySummarySheet;
