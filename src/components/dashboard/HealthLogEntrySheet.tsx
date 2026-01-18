import { useState, useEffect } from "react";
import { format, isBefore, isSameDay, isAfter, addDays } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Stethoscope,
  Pill,
  Calendar,
  Bell,
  User,
  Building2,
  Plus,
  X,
  Clock,
  AlertCircle,
  Repeat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { COMMON_SYMPTOMS, SymptomSeverity } from "@/types/health";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface HealthLogEntrySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  initialSection?: "log" | "schedule";
  onLogSaved?: () => void;
}

type LogType = "symptoms" | "medication" | "notes" | "doctor" | "surgery" | null;
type ScheduleType = "doctor" | "surgery" | "medication" | null;

const HealthLogEntrySheet = ({
  open,
  onOpenChange,
  selectedDate,
  initialSection = "log",
  onLogSaved,
}: HealthLogEntrySheetProps) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"log" | "schedule">(initialSection);
  const [activeLogType, setActiveLogType] = useState<LogType>(null);
  const [activeScheduleType, setActiveScheduleType] = useState<ScheduleType>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const today = new Date();
  const isPastOrToday = isBefore(selectedDate, today) || isSameDay(selectedDate, today);
  const isFuture = isAfter(selectedDate, today);

  // Reset tab when initialSection changes
  useEffect(() => {
    setActiveTab(initialSection);
  }, [initialSection]);

  // Symptom form state
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState("");
  const [symptomSeverity, setSymptomSeverity] = useState<SymptomSeverity>("medium");
  const [symptomNotes, setSymptomNotes] = useState("");

  // Medication log form state
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [medicationNotes, setMedicationNotes] = useState("");

  // Daily notes
  const [dailyNotes, setDailyNotes] = useState("");

  // Doctor visit log form state (for past visits)
  const [logDoctorName, setLogDoctorName] = useState("");
  const [logDoctorSpecialty, setLogDoctorSpecialty] = useState("");
  const [logVisitReason, setLogVisitReason] = useState("");
  const [logDoctorNotes, setLogDoctorNotes] = useState("");

  // Surgery log form state (for past surgeries)
  const [logSurgeryName, setLogSurgeryName] = useState("");
  const [logHospitalName, setLogHospitalName] = useState("");
  const [logSurgeonName, setLogSurgeonName] = useState("");
  const [logSurgeryNotes, setLogSurgeryNotes] = useState("");
  const [logComplications, setLogComplications] = useState("");

  // Doctor visit schedule form state
  const [doctorName, setDoctorName] = useState("");
  const [doctorSpecialty, setDoctorSpecialty] = useState("");
  const [visitReason, setVisitReason] = useState("");
  const [hospitalClinic, setHospitalClinic] = useState("");
  const [doctorReminder, setDoctorReminder] = useState(true);
  const [doctorReminderTime, setDoctorReminderTime] = useState("1_day_before");

  // Surgery schedule form state
  const [surgeryName, setSurgeryName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [surgeonName, setSurgeonName] = useState("");
  const [surgeryType, setSurgeryType] = useState("");
  const [surgeryNotes, setSurgeryNotes] = useState("");
  const [surgeryReminder, setSurgeryReminder] = useState(true);
  const [surgeryReminderTime, setSurgeryReminderTime] = useState("1_day_before");

  // Medication schedule form state
  const [schedMedName, setSchedMedName] = useState("");
  const [schedMedDosage, setSchedMedDosage] = useState("");
  const [schedMedFrequency, setSchedMedFrequency] = useState("daily");
  const [schedMedTimesPerDay, setSchedMedTimesPerDay] = useState("1");
  const [schedMedTimes, setSchedMedTimes] = useState<string[]>(["08:00"]);
  const [schedMedDuration, setSchedMedDuration] = useState("");
  const [schedMedNotes, setSchedMedNotes] = useState("");
  const [schedMedReminder, setSchedMedReminder] = useState(true);

  const resetForms = () => {
    setActiveLogType(null);
    setActiveScheduleType(null);
    setSelectedSymptoms([]);
    setCustomSymptom("");
    setSymptomSeverity("medium");
    setSymptomNotes("");
    setMedicineName("");
    setDosage("");
    setMedicationNotes("");
    setDailyNotes("");
    setLogDoctorName("");
    setLogDoctorSpecialty("");
    setLogVisitReason("");
    setLogDoctorNotes("");
    setLogSurgeryName("");
    setLogHospitalName("");
    setLogSurgeonName("");
    setLogSurgeryNotes("");
    setLogComplications("");
    setDoctorName("");
    setDoctorSpecialty("");
    setVisitReason("");
    setHospitalClinic("");
    setDoctorReminder(true);
    setDoctorReminderTime("1_day_before");
    setSurgeryName("");
    setHospitalName("");
    setSurgeonName("");
    setSurgeryType("");
    setSurgeryNotes("");
    setSurgeryReminder(true);
    setSurgeryReminderTime("1_day_before");
    setSchedMedName("");
    setSchedMedDosage("");
    setSchedMedFrequency("daily");
    setSchedMedTimesPerDay("1");
    setSchedMedTimes(["08:00"]);
    setSchedMedDuration("");
    setSchedMedNotes("");
    setSchedMedReminder(true);
  };

  const handleClose = () => {
    resetForms();
    onOpenChange(false);
  };

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId)
        ? prev.filter((s) => s !== symptomId)
        : [...prev, symptomId]
    );
  };

  const addCustomSymptom = () => {
    if (customSymptom.trim()) {
      setSelectedSymptoms((prev) => [...prev, customSymptom.trim()]);
      setCustomSymptom("");
    }
  };

  const handleTimesPerDayChange = (value: string) => {
    const num = parseInt(value);
    setSchedMedTimesPerDay(value);
    const defaultTimes = ["08:00", "12:00", "18:00", "22:00"];
    setSchedMedTimes(defaultTimes.slice(0, num));
  };

  const updateScheduledTime = (index: number, value: string) => {
    const newTimes = [...schedMedTimes];
    newTimes[index] = value;
    setSchedMedTimes(newTimes);
  };

  const handleSaveSymptoms = async () => {
    if (!user || selectedSymptoms.length === 0) return;
    setIsSubmitting(true);

    try {
      const logs = selectedSymptoms.map((symptom) => ({
        user_id: user.id,
        condition_name: `Symptom: ${symptom}`,
        diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
        severity: symptomSeverity,
        status: "logged",
        notes: symptomNotes || null,
      }));

      const { error } = await supabase.from("health_history").insert(logs);

      if (error) throw error;
      toast.success("Symptoms logged successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving symptoms:", error);
      toast.error("Failed to save symptoms");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveMedication = async () => {
    if (!user || !medicineName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("health_history").insert({
        user_id: user.id,
        condition_name: `Medication: ${medicineName}`,
        diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
        status: "medication",
        medications: dosage ? [`${medicineName} - ${dosage}`] : [medicineName],
        notes: medicationNotes || null,
      });

      if (error) throw error;
      toast.success("Medication logged successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving medication:", error);
      toast.error("Failed to save medication");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!user || !dailyNotes.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("health_history").insert({
        user_id: user.id,
        condition_name: `Daily Note`,
        diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
        status: "note",
        notes: dailyNotes,
      });

      if (error) throw error;
      toast.success("Notes saved successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving notes:", error);
      toast.error("Failed to save notes");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveLogDoctorVisit = async () => {
    if (!user || !logDoctorName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("health_history").insert({
        user_id: user.id,
        condition_name: `Doctor Visit: ${logVisitReason || "Consultation"}`,
        diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
        treating_physician: logDoctorName,
        status: "visit",
        notes: [
          logDoctorSpecialty && `Specialty: ${logDoctorSpecialty}`,
          logDoctorNotes,
        ]
          .filter(Boolean)
          .join("\n"),
      });

      if (error) throw error;
      toast.success("Doctor visit logged successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving doctor visit:", error);
      toast.error("Failed to save doctor visit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveLogSurgery = async () => {
    if (!user || !logSurgeryName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("surgery_history").insert({
        user_id: user.id,
        surgery_date: format(selectedDate, "yyyy-MM-dd"),
        surgery_name: logSurgeryName,
        hospital: logHospitalName || null,
        surgeon_name: logSurgeonName || null,
        complications: logComplications || null,
        recovery_notes: logSurgeryNotes || null,
      });

      if (error) throw error;
      toast.success("Surgery/Procedure logged successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving surgery:", error);
      toast.error("Failed to save surgery");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveScheduledDoctorVisit = async () => {
    if (!user || !doctorName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("scheduled_events").insert({
        user_id: user.id,
        event_type: "doctor_visit",
        event_date: format(selectedDate, "yyyy-MM-dd"),
        title: visitReason || "Doctor Consultation",
        doctor_name: doctorName,
        doctor_specialty: doctorSpecialty || null,
        hospital_clinic: hospitalClinic || null,
        reminder_enabled: doctorReminder,
        reminder_time: doctorReminderTime,
        status: "scheduled",
      });

      if (error) throw error;
      toast.success("Doctor visit scheduled successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error scheduling doctor visit:", error);
      toast.error("Failed to schedule doctor visit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveScheduledSurgery = async () => {
    if (!user || !surgeryName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("scheduled_events").insert({
        user_id: user.id,
        event_type: "surgery",
        event_date: format(selectedDate, "yyyy-MM-dd"),
        title: surgeryName,
        hospital_clinic: hospitalName || null,
        surgeon_name: surgeonName || null,
        surgery_type: surgeryType || null,
        notes: surgeryNotes || null,
        reminder_enabled: surgeryReminder,
        reminder_time: surgeryReminderTime,
        status: "scheduled",
      });

      if (error) throw error;
      toast.success("Surgery/Procedure scheduled successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error scheduling surgery:", error);
      toast.error("Failed to schedule surgery");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveScheduledMedication = async () => {
    if (!user || !schedMedName.trim()) return;
    setIsSubmitting(true);

    try {
      const durationDays = schedMedDuration ? parseInt(schedMedDuration) : null;
      
      const { error } = await supabase.from("scheduled_events").insert({
        user_id: user.id,
        event_type: "medication",
        event_date: format(selectedDate, "yyyy-MM-dd"),
        title: `${schedMedName}${schedMedDosage ? ` - ${schedMedDosage}` : ""}`,
        medication_name: schedMedName,
        dosage: schedMedDosage || null,
        frequency: schedMedFrequency,
        times_per_day: parseInt(schedMedTimesPerDay),
        scheduled_times: schedMedTimes,
        duration_days: durationDays,
        notes: schedMedNotes || null,
        reminder_enabled: schedMedReminder,
        is_recurring: schedMedFrequency !== "once",
        recurrence_pattern: schedMedFrequency,
        status: "scheduled",
      });

      if (error) throw error;
      toast.success("Medication schedule saved successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error scheduling medication:", error);
      toast.error("Failed to schedule medication");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogTypeSelector = () => (
    <div className="space-y-3">
      {!isPastOrToday && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>Daily health logs can only be added for today or past dates.</span>
        </div>
      )}

      {isPastOrToday && (
        <>
          <p className="text-sm text-muted-foreground">
            What would you like to log for this day?
          </p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setActiveLogType("symptoms")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-rose-500" />
              </div>
              <span className="text-xs font-medium">Symptoms</span>
            </button>

            <button
              onClick={() => setActiveLogType("medication")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <Pill className="w-5 h-5 text-emerald-500" />
              </div>
              <span className="text-xs font-medium">Medication</span>
            </button>

            <button
              onClick={() => setActiveLogType("notes")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-sky-500" />
              </div>
              <span className="text-xs font-medium">Notes</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <button
              onClick={() => setActiveLogType("doctor")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-blue-500" />
              </div>
              <span className="text-xs font-medium">Doctor Visit</span>
            </button>

            <button
              onClick={() => setActiveLogType("surgery")}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-violet-500" />
              </div>
              <span className="text-xs font-medium">Surgery/Procedure</span>
            </button>
          </div>
        </>
      )}
    </div>
  );

  const renderScheduleTypeSelector = () => (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        What would you like to schedule?
      </p>
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => setActiveScheduleType("doctor")}
          className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
        >
          <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-sky-500" />
          </div>
          <span className="text-xs font-medium text-center">Doctor Visit</span>
        </button>

        <button
          onClick={() => setActiveScheduleType("surgery")}
          className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
        >
          <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-violet-500" />
          </div>
          <span className="text-xs font-medium text-center">Surgery</span>
        </button>

        <button
          onClick={() => setActiveScheduleType("medication")}
          className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50 transition-all duration-200 hover:border-primary hover:bg-primary/5"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <Pill className="w-5 h-5 text-emerald-500" />
          </div>
          <span className="text-xs font-medium text-center">Medication</span>
        </button>
      </div>
    </div>
  );

  const renderSymptomsForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div>
        <Label className="text-sm font-medium mb-2 block">Select Symptoms</Label>
        <div className="grid grid-cols-2 gap-2">
          {COMMON_SYMPTOMS.map((symptom) => (
            <button
              key={symptom.id}
              onClick={() => handleSymptomToggle(symptom.id)}
              className={cn(
                "flex items-center gap-2 p-2.5 rounded-lg border transition-all",
                selectedSymptoms.includes(symptom.id)
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/50 hover:border-primary/50"
              )}
            >
              <span>{symptom.icon}</span>
              <span className="text-sm">{symptom.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Add custom symptom..."
          value={customSymptom}
          onChange={(e) => setCustomSymptom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCustomSymptom()}
        />
        <Button variant="outline" size="icon" onClick={addCustomSymptom}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {selectedSymptoms.filter((s) => !COMMON_SYMPTOMS.find((cs) => cs.id === s))
        .length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedSymptoms
            .filter((s) => !COMMON_SYMPTOMS.find((cs) => cs.id === s))
            .map((symptom) => (
              <span
                key={symptom}
                className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-sm"
              >
                {symptom}
                <button onClick={() => handleSymptomToggle(symptom)}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
        </div>
      )}

      <div>
        <Label className="text-sm font-medium mb-2 block">Severity</Label>
        <div className="flex gap-2">
          {(["low", "medium", "high"] as const).map((level) => (
            <button
              key={level}
              onClick={() => setSymptomSeverity(level)}
              className={cn(
                "flex-1 py-2 px-3 rounded-lg border text-sm font-medium capitalize transition-all",
                symptomSeverity === level
                  ? level === "low"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                    : level === "medium"
                    ? "border-amber-500 bg-amber-500/10 text-amber-600"
                    : "border-rose-500 bg-rose-500/10 text-rose-600"
                  : "border-border/50 hover:border-primary/50"
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes (optional)</Label>
        <Textarea
          placeholder="Any additional details..."
          value={symptomNotes}
          onChange={(e) => setSymptomNotes(e.target.value)}
          rows={2}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveSymptoms}
        disabled={selectedSymptoms.length === 0 || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Symptoms"}
      </Button>
    </div>
  );

  const renderMedicationForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div>
        <Label className="text-sm font-medium mb-2 block">Medicine Name *</Label>
        <div className="relative">
          <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Aspirin, Metformin, etc."
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Dosage</Label>
        <Input
          placeholder="500mg"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes (optional)</Label>
        <Textarea
          placeholder="Any notes about taking this medication..."
          value={medicationNotes}
          onChange={(e) => setMedicationNotes(e.target.value)}
          rows={2}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveMedication}
        disabled={!medicineName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Medication"}
      </Button>
    </div>
  );

  const renderNotesForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div>
        <Label className="text-sm font-medium mb-2 block">Daily Notes</Label>
        <Textarea
          placeholder="How are you feeling today? Any observations..."
          value={dailyNotes}
          onChange={(e) => setDailyNotes(e.target.value)}
          rows={4}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveNotes}
        disabled={!dailyNotes.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Notes"}
      </Button>
    </div>
  );

  const renderLogDoctorVisitForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span>Visit Date: {format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Doctor Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dr. Smith"
            value={logDoctorName}
            onChange={(e) => setLogDoctorName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Specialization</Label>
        <Input
          placeholder="Cardiologist, General Physician, etc."
          value={logDoctorSpecialty}
          onChange={(e) => setLogDoctorSpecialty(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Reason for Visit</Label>
        <Input
          placeholder="Annual checkup, follow-up, etc."
          value={logVisitReason}
          onChange={(e) => setLogVisitReason(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes</Label>
        <Textarea
          placeholder="Diagnosis, prescriptions, follow-up instructions..."
          value={logDoctorNotes}
          onChange={(e) => setLogDoctorNotes(e.target.value)}
          rows={3}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveLogDoctorVisit}
        disabled={!logDoctorName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Log Doctor Visit"}
      </Button>
    </div>
  );

  const renderLogSurgeryForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span>Surgery Date: {format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgery/Procedure Name *</Label>
        <Input
          placeholder="Appendectomy, MRI Scan, etc."
          value={logSurgeryName}
          onChange={(e) => setLogSurgeryName(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Hospital</Label>
        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Hospital name"
            value={logHospitalName}
            onChange={(e) => setLogHospitalName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgeon Name</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dr. Johnson"
            value={logSurgeonName}
            onChange={(e) => setLogSurgeonName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Complications (if any)</Label>
        <Input
          placeholder="None, or describe..."
          value={logComplications}
          onChange={(e) => setLogComplications(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Recovery Notes</Label>
        <Textarea
          placeholder="Post-surgery instructions, recovery progress..."
          value={logSurgeryNotes}
          onChange={(e) => setLogSurgeryNotes(e.target.value)}
          rows={2}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveLogSurgery}
        disabled={!logSurgeryName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Log Surgery/Procedure"}
      </Button>
    </div>
  );

  const renderScheduleDoctorVisitForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveScheduleType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span>Visit Date: {format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Doctor Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dr. Smith"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Specialization</Label>
        <Input
          placeholder="Cardiologist, General Physician, etc."
          value={doctorSpecialty}
          onChange={(e) => setDoctorSpecialty(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Reason for Visit</Label>
        <Input
          placeholder="Annual checkup, follow-up, etc."
          value={visitReason}
          onChange={(e) => setVisitReason(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Hospital/Clinic</Label>
        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Hospital or clinic name"
            value={hospitalClinic}
            onChange={(e) => setHospitalClinic(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Set Reminder</span>
        </div>
        <Switch checked={doctorReminder} onCheckedChange={setDoctorReminder} />
      </div>

      {doctorReminder && (
        <div>
          <Label className="text-sm font-medium mb-2 block">Reminder Time</Label>
          <Select value={doctorReminderTime} onValueChange={setDoctorReminderTime}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="same_day">Same day</SelectItem>
              <SelectItem value="1_day_before">1 day before</SelectItem>
              <SelectItem value="3_days_before">3 days before</SelectItem>
              <SelectItem value="1_week_before">1 week before</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleSaveScheduledDoctorVisit}
        disabled={!doctorName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Schedule Visit"}
      </Button>
    </div>
  );

  const renderScheduleSurgeryForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveScheduleType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span>Surgery Date: {format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgery/Procedure Name *</Label>
        <Input
          placeholder="Appendectomy, MRI Scan, etc."
          value={surgeryName}
          onChange={(e) => setSurgeryName(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgery Type</Label>
        <Select value={surgeryType} onValueChange={setSurgeryType}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="elective">Elective</SelectItem>
            <SelectItem value="emergency">Emergency</SelectItem>
            <SelectItem value="diagnostic">Diagnostic</SelectItem>
            <SelectItem value="cosmetic">Cosmetic</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Hospital</Label>
        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Hospital name"
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgeon Name</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dr. Johnson"
            value={surgeonName}
            onChange={(e) => setSurgeonName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes</Label>
        <Textarea
          placeholder="Pre-surgery instructions, things to prepare..."
          value={surgeryNotes}
          onChange={(e) => setSurgeryNotes(e.target.value)}
          rows={2}
        />
      </div>

      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Set Reminder</span>
        </div>
        <Switch checked={surgeryReminder} onCheckedChange={setSurgeryReminder} />
      </div>

      {surgeryReminder && (
        <div>
          <Label className="text-sm font-medium mb-2 block">Reminder Time</Label>
          <Select value={surgeryReminderTime} onValueChange={setSurgeryReminderTime}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="same_day">Same day</SelectItem>
              <SelectItem value="1_day_before">1 day before</SelectItem>
              <SelectItem value="3_days_before">3 days before</SelectItem>
              <SelectItem value="1_week_before">1 week before</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleSaveScheduledSurgery}
        disabled={!surgeryName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Schedule Surgery"}
      </Button>
    </div>
  );

  const renderScheduleMedicationForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveScheduleType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
        <Calendar className="w-4 h-4 text-primary" />
        <span>Starting: {format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Medication Name *</Label>
        <div className="relative">
          <Pill className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Metformin, Aspirin, etc."
            value={schedMedName}
            onChange={(e) => setSchedMedName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Dosage</Label>
        <Input
          placeholder="500mg, 2 tablets, etc."
          value={schedMedDosage}
          onChange={(e) => setSchedMedDosage(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Frequency</Label>
        <Select value={schedMedFrequency} onValueChange={setSchedMedFrequency}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="once">Once only</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="as_needed">As needed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {schedMedFrequency === "daily" && (
        <>
          <div>
            <Label className="text-sm font-medium mb-2 block">Times per day</Label>
            <Select value={schedMedTimesPerDay} onValueChange={handleTimesPerDayChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Once a day</SelectItem>
                <SelectItem value="2">Twice a day</SelectItem>
                <SelectItem value="3">Three times a day</SelectItem>
                <SelectItem value="4">Four times a day</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Schedule Times
              </div>
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {schedMedTimes.map((time, index) => (
                <div key={index} className="relative">
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => updateScheduledTime(index, e.target.value)}
                    className="text-center"
                  />
                  <span className="absolute -top-2 left-2 text-[10px] bg-background px-1 text-muted-foreground">
                    Dose {index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {schedMedFrequency !== "once" && schedMedFrequency !== "as_needed" && (
        <div>
          <Label className="text-sm font-medium mb-2 block">Duration (days)</Label>
          <Input
            type="number"
            placeholder="e.g., 7, 14, 30 (leave empty for ongoing)"
            value={schedMedDuration}
            onChange={(e) => setSchedMedDuration(e.target.value)}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Leave empty for ongoing medication
          </p>
        </div>
      )}

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes</Label>
        <Textarea
          placeholder="Take with food, before bedtime, etc."
          value={schedMedNotes}
          onChange={(e) => setSchedMedNotes(e.target.value)}
          rows={2}
        />
      </div>

      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Enable Reminders</span>
        </div>
        <Switch checked={schedMedReminder} onCheckedChange={setSchedMedReminder} />
      </div>

      {schedMedFrequency !== "once" && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-sm">
          <Repeat className="w-4 h-4 flex-shrink-0" />
          <span>
            This medication will be scheduled{" "}
            {schedMedFrequency === "daily"
              ? `${schedMedTimesPerDay} time(s) daily`
              : schedMedFrequency === "weekly"
              ? "weekly"
              : "as needed"}
            {schedMedDuration && ` for ${schedMedDuration} days`}
          </span>
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleSaveScheduledMedication}
        disabled={!schedMedName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Medication Schedule"}
      </Button>
    </div>
  );

  const renderLogContent = () => {
    switch (activeLogType) {
      case "symptoms":
        return renderSymptomsForm();
      case "medication":
        return renderMedicationForm();
      case "notes":
        return renderNotesForm();
      case "doctor":
        return renderLogDoctorVisitForm();
      case "surgery":
        return renderLogSurgeryForm();
      default:
        return renderLogTypeSelector();
    }
  };

  const renderScheduleContent = () => {
    switch (activeScheduleType) {
      case "doctor":
        return renderScheduleDoctorVisitForm();
      case "surgery":
        return renderScheduleSurgeryForm();
      case "medication":
        return renderScheduleMedicationForm();
      default:
        return renderScheduleTypeSelector();
    }
  };

  const content = (
    <div className="flex flex-col h-full max-h-full overflow-hidden">
      <div className="flex items-center gap-2 mb-4 flex-shrink-0">
        <Calendar className="w-5 h-5 text-primary" />
        <span className="font-semibold">{format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "log" | "schedule")} className="flex flex-col flex-1 min-h-0">
        <TabsList className="w-full mb-4 flex-shrink-0">
          <TabsTrigger value="log" className="flex-1">
            <Activity className="w-4 h-4 mr-2" />
            Daily Health Log
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex-1">
            <Clock className="w-4 h-4 mr-2" />
            Schedule Event
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 min-h-0 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="pr-4 pb-4">
              <TabsContent value="log" className="mt-0 data-[state=inactive]:hidden">
                {renderLogContent()}
              </TabsContent>
              <TabsContent value="schedule" className="mt-0 data-[state=inactive]:hidden">
                {renderScheduleContent()}
              </TabsContent>
            </div>
          </ScrollArea>
        </div>
      </Tabs>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleClose}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl flex flex-col">
          <SheetHeader className="mb-4 flex-shrink-0">
            <SheetTitle>Health Entry</SheetTitle>
            <SheetDescription className="sr-only">
              Log health information or schedule events for the selected date
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0 overflow-hidden">
            {content}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[85vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Health Entry</DialogTitle>
          <DialogDescription className="sr-only">
            Log health information or schedule events for the selected date
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0 overflow-hidden">
          {content}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HealthLogEntrySheet;