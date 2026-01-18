import { useState } from "react";
import { format } from "date-fns";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { COMMON_SYMPTOMS, SymptomSeverity } from "@/types/health";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface HealthLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  onLogSaved?: () => void;
}

type LogType = 'symptoms' | 'doctor' | 'surgery' | 'medication' | null;

const logTypes = [
  { id: 'symptoms', label: 'Log Symptoms', icon: Activity, color: 'text-rose-500', bgColor: 'bg-rose-500/10', dotColor: 'bg-rose-500' },
  { id: 'doctor', label: 'Doctor Visit', icon: Stethoscope, color: 'text-sky-500', bgColor: 'bg-sky-500/10', dotColor: 'bg-sky-500' },
  { id: 'surgery', label: 'Surgery/Procedure', icon: Building2, color: 'text-violet-500', bgColor: 'bg-violet-500/10', dotColor: 'bg-violet-500' },
  { id: 'medication', label: 'Medication', icon: Pill, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10', dotColor: 'bg-emerald-500' },
] as const;

const HealthLogSheet = ({ open, onOpenChange, selectedDate, onLogSaved }: HealthLogSheetProps) => {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [activeLogType, setActiveLogType] = useState<LogType>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Symptom form state
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState("");
  const [symptomSeverity, setSymptomSeverity] = useState<SymptomSeverity>("medium");
  const [symptomNotes, setSymptomNotes] = useState("");

  // Doctor visit form state - stored in health_history for now
  const [doctorName, setDoctorName] = useState("");
  const [doctorSpecialty, setDoctorSpecialty] = useState("");
  const [visitReason, setVisitReason] = useState("");
  const [prescriptionSummary, setPrescriptionSummary] = useState("");

  // Surgery form state
  const [surgeryName, setSurgeryName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [surgeonName, setSurgeonName] = useState("");
  const [surgeryNotes, setSurgeryNotes] = useState("");

  // Medication form state - stored in health_history for now
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [endDate, setEndDate] = useState("");
  const [setReminder, setSetReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState("09:00");

  const resetForms = () => {
    setActiveLogType(null);
    setSelectedSymptoms([]);
    setCustomSymptom("");
    setSymptomSeverity("medium");
    setSymptomNotes("");
    setDoctorName("");
    setDoctorSpecialty("");
    setVisitReason("");
    setPrescriptionSummary("");
    setSurgeryName("");
    setHospitalName("");
    setSurgeonName("");
    setSurgeryNotes("");
    setMedicineName("");
    setDosage("");
    setFrequency("daily");
    setEndDate("");
    setSetReminder(false);
    setReminderTime("09:00");
  };

  const handleClose = () => {
    resetForms();
    onOpenChange(false);
  };

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptomId)
        ? prev.filter(s => s !== symptomId)
        : [...prev, symptomId]
    );
  };

  const addCustomSymptom = () => {
    if (customSymptom.trim()) {
      setSelectedSymptoms(prev => [...prev, customSymptom.trim()]);
      setCustomSymptom("");
    }
  };

  const handleSaveSymptoms = async () => {
    if (!user || selectedSymptoms.length === 0) return;
    setIsSubmitting(true);

    try {
      // Store symptoms as health_history entries with condition type
      const logs = selectedSymptoms.map(symptom => ({
        user_id: user.id,
        condition_name: `Symptom: ${symptom}`,
        diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
        severity: symptomSeverity,
        status: 'logged',
        notes: symptomNotes || null,
      }));

      const { error } = await supabase
        .from("health_history")
        .insert(logs);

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

  const handleSaveDoctorVisit = async () => {
    if (!user || !doctorName.trim()) return;
    setIsSubmitting(true);

    try {
      // Store doctor visit as health_history entry
      const { error } = await supabase
        .from("health_history")
        .insert({
          user_id: user.id,
          condition_name: `Doctor Visit: ${visitReason || 'Consultation'}`,
          diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
          treating_physician: doctorName,
          status: 'visit',
          notes: [doctorSpecialty, prescriptionSummary].filter(Boolean).join('\n'),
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

  const handleSaveSurgery = async () => {
    if (!user || !surgeryName.trim()) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("surgery_history")
        .insert({
          user_id: user.id,
          surgery_date: format(selectedDate, "yyyy-MM-dd"),
          surgery_name: surgeryName,
          hospital: hospitalName || null,
          surgeon_name: surgeonName || null,
          recovery_notes: surgeryNotes || null,
        });

      if (error) throw error;
      toast.success("Surgery logged successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving surgery:", error);
      toast.error("Failed to save surgery");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveMedication = async () => {
    if (!user || !medicineName.trim()) return;
    setIsSubmitting(true);

    try {
      // Store medication as health_history entry
      const { error } = await supabase
        .from("health_history")
        .insert({
          user_id: user.id,
          condition_name: `Medication: ${medicineName}`,
          diagnosis_date: format(selectedDate, "yyyy-MM-dd"),
          status: 'medication',
          medications: [dosage ? `${medicineName} - ${dosage} (${frequency})` : `${medicineName} (${frequency})`],
          notes: endDate ? `End date: ${endDate}${setReminder ? ` | Reminder: ${reminderTime}` : ''}` : null,
        });

      if (error) throw error;

      toast.success("Medication added successfully");
      onLogSaved?.();
      handleClose();
    } catch (error) {
      console.error("Error saving medication:", error);
      toast.error("Failed to save medication");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogTypeSelector = () => (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        What would you like to log for this day?
      </p>
      <div className="grid grid-cols-2 gap-3">
        {logTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveLogType(type.id as LogType)}
            className={cn(
              "flex flex-col items-center gap-2 p-4 rounded-xl border border-border/50",
              "transition-all duration-200 hover:border-primary hover:bg-primary/5"
            )}
          >
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", type.bgColor)}>
              <type.icon className={cn("w-6 h-6", type.color)} />
            </div>
            <span className="text-sm font-medium">{type.label}</span>
          </button>
        ))}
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

      {/* Custom symptom input */}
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

      {/* Custom symptoms list */}
      {selectedSymptoms.filter(s => !COMMON_SYMPTOMS.find(cs => cs.id === s)).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedSymptoms
            .filter(s => !COMMON_SYMPTOMS.find(cs => cs.id === s))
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

      {/* Severity selector */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Severity</Label>
        <div className="flex gap-2">
          {(['low', 'medium', 'high'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setSymptomSeverity(level)}
              className={cn(
                "flex-1 py-2 px-3 rounded-lg border text-sm font-medium capitalize transition-all",
                symptomSeverity === level
                  ? level === 'low' ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                    : level === 'medium' ? "border-amber-500 bg-amber-500/10 text-amber-600"
                    : "border-rose-500 bg-rose-500/10 text-rose-600"
                  : "border-border/50 hover:border-primary/50"
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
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

  const renderDoctorVisitForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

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
        <Label className="text-sm font-medium mb-2 block">Specialty</Label>
        <Input
          placeholder="Cardiologist, General, etc."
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
        <Label className="text-sm font-medium mb-2 block">Prescription Summary</Label>
        <Textarea
          placeholder="Any prescriptions or recommendations..."
          value={prescriptionSummary}
          onChange={(e) => setPrescriptionSummary(e.target.value)}
          rows={3}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveDoctorVisit}
        disabled={!doctorName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Doctor Visit"}
      </Button>
    </div>
  );

  const renderSurgeryForm = () => (
    <div className="space-y-4">
      <button
        onClick={() => setActiveLogType(null)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>

      <div>
        <Label className="text-sm font-medium mb-2 block">Surgery/Procedure Name *</Label>
        <Input
          placeholder="Appendectomy, MRI Scan, etc."
          value={surgeryName}
          onChange={(e) => setSurgeryName(e.target.value)}
        />
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Hospital/Clinic</Label>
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
        <Label className="text-sm font-medium mb-2 block">Surgeon/Doctor Name</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Dr. Smith"
            value={surgeonName}
            onChange={(e) => setSurgeonName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Notes</Label>
        <Textarea
          placeholder="Recovery notes, complications, etc."
          value={surgeryNotes}
          onChange={(e) => setSurgeryNotes(e.target.value)}
          rows={3}
        />
      </div>

      <Button
        className="w-full"
        onClick={handleSaveSurgery}
        disabled={!surgeryName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Save Surgery Record"}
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

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-sm font-medium mb-2 block">Dosage</Label>
          <Input
            placeholder="500mg"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
          />
        </div>
        <div>
          <Label className="text-sm font-medium mb-2 block">Frequency</Label>
          <Select value={frequency} onValueChange={setFrequency}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="once">Once</SelectItem>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="twice_daily">Twice Daily</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">End Date (optional)</Label>
        <Input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      {/* Reminder toggle */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Set Reminder</span>
        </div>
        <Switch checked={setReminder} onCheckedChange={setSetReminder} />
      </div>

      {setReminder && (
        <div>
          <Label className="text-sm font-medium mb-2 block">Reminder Time</Label>
          <Input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
          />
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleSaveMedication}
        disabled={!medicineName.trim() || isSubmitting}
      >
        {isSubmitting ? "Saving..." : "Add Medication"}
      </Button>
    </div>
  );

  const renderActiveForm = () => {
    switch (activeLogType) {
      case 'symptoms':
        return renderSymptomsForm();
      case 'doctor':
        return renderDoctorVisitForm();
      case 'surgery':
        return renderSurgeryForm();
      case 'medication':
        return renderMedicationForm();
      default:
        return renderLogTypeSelector();
    }
  };

  const content = (
    <>
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-primary" />
        <span className="font-semibold">{format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
      </div>
      <ScrollArea className="max-h-[60vh] pr-2">
        {renderActiveForm()}
      </ScrollArea>
    </>
  );

  // Use Sheet on mobile, Dialog on desktop
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleClose}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
          <SheetHeader className="mb-4">
            <SheetTitle>Health Log</SheetTitle>
            <SheetDescription className="sr-only">
              Log your health information for the selected date
            </SheetDescription>
          </SheetHeader>
          {content}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Health Log</DialogTitle>
          <DialogDescription className="sr-only">
            Log your health information for the selected date
          </DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default HealthLogSheet;
