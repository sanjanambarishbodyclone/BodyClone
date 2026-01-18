import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Save, 
  Heart,
  Plus,
  Trash2,
  Loader2,
  ArrowLeft,
  List,
  Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const chronicConditions = [
  "Diabetes",
  "Hypertension",
  "Asthma",
  "Heart Disease",
  "Arthritis",
  "Mental Health Disorders",
];

const severityOptions = ["mild", "moderate", "severe"];
const statusOptions = ["active", "resolved", "chronic"];

interface HealthRecord {
  id: string;
  condition_name: string;
  diagnosis_date: string | null;
  status: string | null;
  severity: string | null;
  treating_physician: string | null;
  notes: string | null;
  medications: string[] | null;
}

const emptyRecord = {
  condition_name: "",
  diagnosis_date: "",
  status: "active",
  severity: "",
  treating_physician: "",
  notes: "",
  medications: "",
};

const HealthHistory = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HealthRecord | null>(null);
  
  const [newRecord, setNewRecord] = useState(emptyRecord);
  const [editFormData, setEditFormData] = useState(emptyRecord);

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const fetchRecords = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('health_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load health history.",
        variant: "destructive",
      });
    } else {
      setRecords(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newRecord.condition_name) {
      toast({
        title: "Missing Information",
        description: "Please enter a condition name.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    
    const { error } = await supabase
      .from('health_history')
      .insert({
        user_id: user?.id,
        condition_name: newRecord.condition_name,
        diagnosis_date: newRecord.diagnosis_date || null,
        status: newRecord.status || 'active',
        severity: newRecord.severity || null,
        treating_physician: newRecord.treating_physician || null,
        notes: newRecord.notes || null,
        medications: newRecord.medications ? newRecord.medications.split(',').map(m => m.trim()) : null,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to save health record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Health Record Saved",
        description: "Your health information has been updated successfully.",
      });
      setNewRecord(emptyRecord);
      fetchRecords();
    }
    setSaving(false);
  };

  const handleEdit = (record: HealthRecord) => {
    setEditingRecord(record);
    setEditFormData({
      condition_name: record.condition_name,
      diagnosis_date: record.diagnosis_date || "",
      status: record.status || "active",
      severity: record.severity || "",
      treating_physician: record.treating_physician || "",
      notes: record.notes || "",
      medications: record.medications?.join(', ') || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    setSaving(true);
    
    const { error } = await supabase
      .from('health_history')
      .update({
        condition_name: editFormData.condition_name,
        diagnosis_date: editFormData.diagnosis_date || null,
        status: editFormData.status || 'active',
        severity: editFormData.severity || null,
        treating_physician: editFormData.treating_physician || null,
        notes: editFormData.notes || null,
        medications: editFormData.medications ? editFormData.medications.split(',').map(m => m.trim()) : null,
      })
      .eq('id', editingRecord.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update health record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Record Updated",
        description: "Your health record has been updated successfully.",
      });
      setIsEditDialogOpen(false);
      setEditingRecord(null);
      fetchRecords();
    }
    setSaving(false);
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from('health_history')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Record Deleted",
        description: "The health record has been removed.",
      });
      fetchRecords();
    }
  };

  const addQuickCondition = (condition: string) => {
    setNewRecord(prev => ({ ...prev, condition_name: condition }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Top Navigation */}
          <div className="flex items-center gap-2 mb-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
            
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <List className="w-4 h-4" />
                  View Records ({records.length})
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-primary" />
                    Your Health Records
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-3 overflow-y-auto max-h-[calc(100vh-120px)]">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : records.length > 0 ? (
                    records.map((record) => (
                      <Card key={record.id} className="group hover:shadow-elevated transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground">
                                {record.condition_name}
                              </h3>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {record.status && (
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    record.status === 'active' ? 'bg-warning/10 text-warning' :
                                    record.status === 'resolved' ? 'bg-success/10 text-success' :
                                    'bg-info/10 text-info'
                                  }`}>
                                    {record.status}
                                  </span>
                                )}
                                {record.severity && (
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    record.severity === 'severe' ? 'bg-destructive/10 text-destructive' :
                                    record.severity === 'moderate' ? 'bg-warning/10 text-warning' :
                                    'bg-success/10 text-success'
                                  }`}>
                                    {record.severity}
                                  </span>
                                )}
                              </div>
                              {record.diagnosis_date && (
                                <p className="text-xs text-muted-foreground mt-2">
                                  Diagnosed: {new Date(record.diagnosis_date).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-primary h-8 w-8"
                                onClick={() => handleEdit(record)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive h-8 w-8"
                                onClick={() => deleteRecord(record.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">No health records yet</p>
                      <p className="text-sm text-muted-foreground mt-1">Add your first health condition using the form.</p>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">
              Health History
            </h1>
            <p className="text-muted-foreground">
              Maintain a comprehensive record of your medical history for better healthcare management.
            </p>
          </div>

          {/* Add New Record Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" />
                Add Health Condition
              </CardTitle>
              <CardDescription>
                Add a new health condition or update existing records.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Quick Add Conditions */}
                <div className="space-y-2">
                  <Label>Quick Add Common Conditions</Label>
                  <div className="flex flex-wrap gap-2">
                    {chronicConditions.map((condition) => (
                      <Button
                        key={condition}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addQuickCondition(condition)}
                        className={newRecord.condition_name === condition ? "border-primary bg-primary/10" : ""}
                      >
                        {condition}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="condition_name">Condition Name *</Label>
                    <Input
                      id="condition_name"
                      placeholder="e.g., Type 2 Diabetes"
                      value={newRecord.condition_name}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, condition_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="diagnosis_date">Diagnosis Date</Label>
                    <Input
                      id="diagnosis_date"
                      type="date"
                      value={newRecord.diagnosis_date}
                      onChange={(e) => setNewRecord(prev => ({ ...prev, diagnosis_date: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={newRecord.status}
                      onValueChange={(value) => setNewRecord(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity</Label>
                    <Select
                      value={newRecord.severity}
                      onValueChange={(value) => setNewRecord(prev => ({ ...prev, severity: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent>
                        {severityOptions.map((severity) => (
                          <SelectItem key={severity} value={severity}>
                            {severity.charAt(0).toUpperCase() + severity.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="treating_physician">Treating Physician</Label>
                  <Input
                    id="treating_physician"
                    placeholder="e.g., Dr. John Smith"
                    value={newRecord.treating_physician}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, treating_physician: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="medications">Medications (comma-separated)</Label>
                  <Input
                    id="medications"
                    placeholder="e.g., Metformin 500mg, Lisinopril 10mg"
                    value={newRecord.medications}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, medications: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional notes about this condition..."
                    value={newRecord.notes}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                <Button type="submit" variant="hero" className="w-full" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Health Record
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Health Record
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateRecord} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="edit_condition_name">Condition Name *</Label>
              <Input
                id="edit_condition_name"
                value={editFormData.condition_name}
                onChange={(e) => setEditFormData(prev => ({ ...prev, condition_name: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_diagnosis_date">Diagnosis Date</Label>
                <Input
                  id="edit_diagnosis_date"
                  type="date"
                  value={editFormData.diagnosis_date}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, diagnosis_date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_status">Status</Label>
                <Select
                  value={editFormData.status}
                  onValueChange={(value) => setEditFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_severity">Severity</Label>
                <Select
                  value={editFormData.severity}
                  onValueChange={(value) => setEditFormData(prev => ({ ...prev, severity: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    {severityOptions.map((severity) => (
                      <SelectItem key={severity} value={severity}>
                        {severity.charAt(0).toUpperCase() + severity.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_treating_physician">Treating Physician</Label>
                <Input
                  id="edit_treating_physician"
                  value={editFormData.treating_physician}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, treating_physician: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_medications">Medications (comma-separated)</Label>
              <Input
                id="edit_medications"
                value={editFormData.medications}
                onChange={(e) => setEditFormData(prev => ({ ...prev, medications: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_notes">Notes</Label>
              <Textarea
                id="edit_notes"
                value={editFormData.notes}
                onChange={(e) => setEditFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="hero" className="flex-1" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Update Record"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HealthHistory;