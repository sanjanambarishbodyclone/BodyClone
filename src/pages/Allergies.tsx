import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import BottomNavigation from "@/components/dashboard/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  AlertTriangle,
  Plus,
  Loader2,
  ArrowLeft,
  Pencil,
  Trash2,
  ShieldAlert,
  Apple,
  Pill,
  TreeDeciduous,
  HelpCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface Allergy {
  id: string;
  allergy_type: string;
  allergen_name: string;
  reaction_description: string | null;
  severity: string;
  diagnosed_date: string | null;
  notes: string | null;
  created_at: string;
}

const allergyTypes = [
  { value: "food", label: "Food", icon: Apple },
  { value: "drug", label: "Drug/Medication", icon: Pill },
  { value: "environmental", label: "Environmental", icon: TreeDeciduous },
  { value: "other", label: "Other", icon: HelpCircle },
];

const severityOptions = [
  { value: "mild", label: "Mild", color: "bg-success/10 text-success border-success/30" },
  { value: "moderate", label: "Moderate", color: "bg-warning/10 text-warning border-warning/30" },
  { value: "severe", label: "Severe", color: "bg-destructive/10 text-destructive border-destructive/30" },
];

const Allergies = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAllergy, setSelectedAllergy] = useState<Allergy | null>(null);
  const [formData, setFormData] = useState({
    allergy_type: "food",
    allergen_name: "",
    reaction_description: "",
    severity: "moderate",
    diagnosed_date: "",
    notes: "",
  });

  useEffect(() => {
    if (user) {
      fetchAllergies();
    }
  }, [user]);

  const fetchAllergies = async () => {
    try {
      const { data, error } = await supabase
        .from("allergy")
        .select("*")
        .eq("user_id", user?.id)
        .order("severity", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAllergies(data || []);
    } catch (error) {
      console.error("Error fetching allergies:", error);
      toast({
        title: "Error",
        description: "Failed to load allergies.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      allergy_type: "food",
      allergen_name: "",
      reaction_description: "",
      severity: "moderate",
      diagnosed_date: "",
      notes: "",
    });
    setSelectedAllergy(null);
  };

  const handleEdit = (allergy: Allergy) => {
    setSelectedAllergy(allergy);
    setFormData({
      allergy_type: allergy.allergy_type,
      allergen_name: allergy.allergen_name,
      reaction_description: allergy.reaction_description || "",
      severity: allergy.severity,
      diagnosed_date: allergy.diagnosed_date || "",
      notes: allergy.notes || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.allergen_name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter the allergen name.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    try {
      const allergyData = {
        user_id: user?.id,
        allergy_type: formData.allergy_type,
        allergen_name: formData.allergen_name.trim(),
        reaction_description: formData.reaction_description.trim() || null,
        severity: formData.severity,
        diagnosed_date: formData.diagnosed_date || null,
        notes: formData.notes.trim() || null,
      };

      if (selectedAllergy) {
        const { error } = await supabase
          .from("allergy")
          .update(allergyData)
          .eq("id", selectedAllergy.id);

        if (error) throw error;
        toast({ title: "Success", description: "Allergy updated successfully." });
      } else {
        const { error } = await supabase.from("allergy").insert(allergyData);

        if (error) throw error;
        toast({ title: "Success", description: "Allergy added successfully." });
      }

      setDialogOpen(false);
      resetForm();
      fetchAllergies();
    } catch (error) {
      console.error("Error saving allergy:", error);
      toast({
        title: "Error",
        description: "Failed to save allergy.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAllergy) return;

    try {
      const { error } = await supabase
        .from("allergy")
        .delete()
        .eq("id", selectedAllergy.id);

      if (error) throw error;
      toast({ title: "Success", description: "Allergy deleted successfully." });
      setDeleteDialogOpen(false);
      setSelectedAllergy(null);
      fetchAllergies();
    } catch (error) {
      console.error("Error deleting allergy:", error);
      toast({
        title: "Error",
        description: "Failed to delete allergy.",
        variant: "destructive",
      });
    }
  };

  const getSeverityBadge = (severity: string) => {
    const option = severityOptions.find((s) => s.value === severity);
    return option ? option.color : "";
  };

  const getAllergyIcon = (type: string) => {
    const allergyType = allergyTypes.find((t) => t.value === type);
    return allergyType ? allergyType.icon : HelpCircle;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-foreground">
                  Allergies
                </h1>
                <p className="text-sm text-muted-foreground">
                  Critical health information
                </p>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Allergy
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedAllergy ? "Edit Allergy" : "Add New Allergy"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="allergy_type">Allergy Type *</Label>
                    <Select
                      value={formData.allergy_type}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, allergy_type: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {allergyTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center gap-2">
                              <type.icon className="w-4 h-4" />
                              {type.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="allergen_name">Allergen Name *</Label>
                    <Input
                      id="allergen_name"
                      placeholder="e.g., Peanuts, Penicillin, Pollen"
                      value={formData.allergen_name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          allergen_name: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity *</Label>
                    <Select
                      value={formData.severity}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, severity: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent>
                        {severityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reaction_description">
                      Reaction Description
                    </Label>
                    <Textarea
                      id="reaction_description"
                      placeholder="Describe typical reactions..."
                      value={formData.reaction_description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          reaction_description: e.target.value,
                        }))
                      }
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="diagnosed_date">Diagnosed Date</Label>
                    <Input
                      id="diagnosed_date"
                      type="date"
                      value={formData.diagnosed_date}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosed_date: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any additional notes..."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      rows={2}
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : selectedAllergy ? (
                      "Update Allergy"
                    ) : (
                      "Add Allergy"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Emergency Warning Banner */}
          <Card className="mb-6 border-destructive/50 bg-destructive/5">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
                <div>
                  <p className="font-medium text-destructive">Emergency Information</p>
                  <p className="text-sm text-muted-foreground">
                    These allergies are visible on your QR health card for emergency responders.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Allergies List */}
          {allergies.length > 0 ? (
            <div className="space-y-4">
              {allergies.map((allergy) => {
                const IconComponent = getAllergyIcon(allergy.allergy_type);
                return (
                  <Card
                    key={allergy.id}
                    className={
                      allergy.severity === "severe"
                        ? "border-destructive/50"
                        : ""
                    }
                  >
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              allergy.severity === "severe"
                                ? "bg-destructive/10"
                                : allergy.severity === "moderate"
                                ? "bg-warning/10"
                                : "bg-success/10"
                            }`}
                          >
                            <IconComponent
                              className={`w-5 h-5 ${
                                allergy.severity === "severe"
                                  ? "text-destructive"
                                  : allergy.severity === "moderate"
                                  ? "text-warning"
                                  : "text-success"
                              }`}
                            />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-foreground">
                                {allergy.allergen_name}
                              </h3>
                              <Badge
                                variant="outline"
                                className={getSeverityBadge(allergy.severity)}
                              >
                                {allergy.severity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground capitalize">
                              {allergy.allergy_type} allergy
                            </p>
                            {allergy.reaction_description && (
                              <p className="text-sm mt-1 text-foreground/80">
                                {allergy.reaction_description}
                              </p>
                            )}
                            {allergy.diagnosed_date && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Diagnosed:{" "}
                                {format(
                                  new Date(allergy.diagnosed_date),
                                  "MMM d, yyyy"
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(allergy)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => {
                              setSelectedAllergy(allergy);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <ShieldAlert className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold mb-2">No Allergies Recorded</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your allergies to keep this critical information available.
                </p>
                <Button onClick={() => setDialogOpen(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Your First Allergy
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Allergy</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedAllergy?.allergen_name}"?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedAllergy(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNavigation />
    </div>
  );
};

export default Allergies;
