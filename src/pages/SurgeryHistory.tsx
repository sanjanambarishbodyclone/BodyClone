import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { 
  Plus, 
  Stethoscope, 
  Calendar, 
  MapPin, 
  Trash2,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  List,
  Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const surgeryTypes = ["elective", "emergency", "outpatient", "inpatient"];
const anesthesiaTypes = ["General", "Local", "Spinal", "Epidural", "Sedation"];

interface Surgery {
  id: string;
  surgery_name: string;
  surgery_date: string;
  hospital: string | null;
  surgeon_name: string | null;
  surgery_type: string | null;
  anesthesia_type: string | null;
  duration_hours: number | null;
  complications: string | null;
  recovery_notes: string | null;
  follow_up_date: string | null;
}

const emptyFormData = {
  surgery_name: "",
  surgery_date: "",
  hospital: "",
  surgeon_name: "",
  surgery_type: "",
  anesthesia_type: "",
  duration_hours: "",
  complications: "",
  recovery_notes: "",
  follow_up_date: "",
};

const SurgeryHistory = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [surgeries, setSurgeries] = useState<Surgery[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingSurgery, setEditingSurgery] = useState<Surgery | null>(null);
  const [formData, setFormData] = useState(emptyFormData);
  const [editFormData, setEditFormData] = useState(emptyFormData);

  useEffect(() => {
    fetchSurgeries();
  }, [user]);

  const fetchSurgeries = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('surgery_history')
      .select('*')
      .eq('user_id', user.id)
      .order('surgery_date', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load surgery history.",
        variant: "destructive",
      });
    } else {
      setSurgeries(data || []);
    }
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.surgery_name || !formData.surgery_date) {
      toast({
        title: "Missing Information",
        description: "Please fill in at least the surgery name and date.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('surgery_history')
      .insert({
        user_id: user?.id,
        surgery_name: formData.surgery_name,
        surgery_date: formData.surgery_date,
        hospital: formData.hospital || null,
        surgeon_name: formData.surgeon_name || null,
        surgery_type: formData.surgery_type || null,
        anesthesia_type: formData.anesthesia_type || null,
        duration_hours: formData.duration_hours ? parseFloat(formData.duration_hours) : null,
        complications: formData.complications || null,
        recovery_notes: formData.recovery_notes || null,
        follow_up_date: formData.follow_up_date || null,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to save surgery record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Surgery Added",
        description: "Your surgery record has been added successfully.",
      });
      setFormData(emptyFormData);
      setIsDialogOpen(false);
      fetchSurgeries();
    }
    setSaving(false);
  };

  const handleEdit = (surgery: Surgery) => {
    setEditingSurgery(surgery);
    setEditFormData({
      surgery_name: surgery.surgery_name,
      surgery_date: surgery.surgery_date,
      hospital: surgery.hospital || "",
      surgeon_name: surgery.surgeon_name || "",
      surgery_type: surgery.surgery_type || "",
      anesthesia_type: surgery.anesthesia_type || "",
      duration_hours: surgery.duration_hours?.toString() || "",
      complications: surgery.complications || "",
      recovery_notes: surgery.recovery_notes || "",
      follow_up_date: surgery.follow_up_date || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateSurgery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSurgery) return;

    setSaving(true);
    
    const { error } = await supabase
      .from('surgery_history')
      .update({
        surgery_name: editFormData.surgery_name,
        surgery_date: editFormData.surgery_date,
        hospital: editFormData.hospital || null,
        surgeon_name: editFormData.surgeon_name || null,
        surgery_type: editFormData.surgery_type || null,
        anesthesia_type: editFormData.anesthesia_type || null,
        duration_hours: editFormData.duration_hours ? parseFloat(editFormData.duration_hours) : null,
        complications: editFormData.complications || null,
        recovery_notes: editFormData.recovery_notes || null,
        follow_up_date: editFormData.follow_up_date || null,
      })
      .eq('id', editingSurgery.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update surgery record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Surgery Updated",
        description: "Your surgery record has been updated successfully.",
      });
      setIsEditDialogOpen(false);
      setEditingSurgery(null);
      fetchSurgeries();
    }
    setSaving(false);
  };

  const deleteSurgery = async (id: string) => {
    const { error } = await supabase
      .from('surgery_history')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete surgery record.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Surgery Deleted",
        description: "The surgery record has been removed.",
      });
      fetchSurgeries();
    }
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
                  View Surgeries ({surgeries.length})
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-primary" />
                    Your Surgeries
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-3 overflow-y-auto max-h-[calc(100vh-120px)]">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : surgeries.length > 0 ? (
                    surgeries.map((surgery) => (
                      <Card key={surgery.id} className="group hover:shadow-elevated transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
                              <Stethoscope className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-foreground text-sm">
                                {surgery.surgery_name}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {new Date(surgery.surgery_date).toLocaleDateString()}
                                </span>
                              </div>
                              {surgery.hospital && (
                                <div className="flex items-center gap-2 mt-1">
                                  <MapPin className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground truncate">
                                    {surgery.hospital}
                                  </span>
                                </div>
                              )}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {surgery.surgery_type && (
                                  <span className="text-xs px-2 py-1 rounded-full bg-info/10 text-info">
                                    {surgery.surgery_type}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-success/10 text-success">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Completed
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-primary h-8 w-8"
                                onClick={() => handleEdit(surgery)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive h-8 w-8"
                                onClick={() => deleteSurgery(surgery.id)}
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
                      <Stethoscope className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">No surgeries recorded</p>
                      <p className="text-sm text-muted-foreground mt-1">Add your first surgery using the button above.</p>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground mb-2">
                Surgery History
              </h1>
              <p className="text-muted-foreground">
                Track and manage your surgical procedures and recovery timelines.
              </p>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="hero">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Surgery
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-primary" />
                    Add Surgery Record
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="surgery_name">Surgery Name *</Label>
                    <Input
                      id="surgery_name"
                      name="surgery_name"
                      placeholder="e.g., Appendectomy"
                      value={formData.surgery_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="surgery_date">Date *</Label>
                      <Input
                        id="surgery_date"
                        name="surgery_date"
                        type="date"
                        value={formData.surgery_date}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="surgery_type">Surgery Type</Label>
                      <Select
                        value={formData.surgery_type}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, surgery_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {surgeryTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hospital">Hospital/Facility</Label>
                    <Input
                      id="hospital"
                      name="hospital"
                      placeholder="e.g., City General Hospital"
                      value={formData.hospital}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="surgeon_name">Surgeon</Label>
                      <Input
                        id="surgeon_name"
                        name="surgeon_name"
                        placeholder="e.g., Dr. John Smith"
                        value={formData.surgeon_name}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="anesthesia_type">Anesthesia</Label>
                      <Select
                        value={formData.anesthesia_type}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, anesthesia_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {anesthesiaTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration_hours">Duration (hours)</Label>
                      <Input
                        id="duration_hours"
                        name="duration_hours"
                        type="number"
                        step="0.5"
                        placeholder="e.g., 2.5"
                        value={formData.duration_hours}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="follow_up_date">Follow-up Date</Label>
                      <Input
                        id="follow_up_date"
                        name="follow_up_date"
                        type="date"
                        value={formData.follow_up_date}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="complications">Complications</Label>
                    <Textarea
                      id="complications"
                      name="complications"
                      placeholder="Any complications during or after surgery..."
                      value={formData.complications}
                      onChange={handleChange}
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recovery_notes">Recovery Notes</Label>
                    <Textarea
                      id="recovery_notes"
                      name="recovery_notes"
                      placeholder="Notes about recovery, medications, restrictions..."
                      value={formData.recovery_notes}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setIsDialogOpen(false)}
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
                        "Add Surgery"
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Empty State when no surgeries */}
          {!loading && surgeries.length === 0 && (
            <Card className="text-center py-16">
              <CardContent>
                <Stethoscope className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Surgeries Recorded</h3>
                <p className="text-muted-foreground mb-4">
                  Keep track of your surgical history for better healthcare management.
                </p>
                <Button variant="hero" onClick={() => setIsDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Surgery
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Surgery Record
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateSurgery} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="edit_surgery_name">Surgery Name *</Label>
              <Input
                id="edit_surgery_name"
                name="surgery_name"
                value={editFormData.surgery_name}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_surgery_date">Date *</Label>
                <Input
                  id="edit_surgery_date"
                  name="surgery_date"
                  type="date"
                  value={editFormData.surgery_date}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_surgery_type">Surgery Type</Label>
                <Select
                  value={editFormData.surgery_type}
                  onValueChange={(value) => setEditFormData(prev => ({ ...prev, surgery_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {surgeryTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_hospital">Hospital/Facility</Label>
              <Input
                id="edit_hospital"
                name="hospital"
                value={editFormData.hospital}
                onChange={handleEditChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_surgeon_name">Surgeon</Label>
                <Input
                  id="edit_surgeon_name"
                  name="surgeon_name"
                  value={editFormData.surgeon_name}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_anesthesia_type">Anesthesia</Label>
                <Select
                  value={editFormData.anesthesia_type}
                  onValueChange={(value) => setEditFormData(prev => ({ ...prev, anesthesia_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {anesthesiaTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_duration_hours">Duration (hours)</Label>
                <Input
                  id="edit_duration_hours"
                  name="duration_hours"
                  type="number"
                  step="0.5"
                  value={editFormData.duration_hours}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_follow_up_date">Follow-up Date</Label>
                <Input
                  id="edit_follow_up_date"
                  name="follow_up_date"
                  type="date"
                  value={editFormData.follow_up_date}
                  onChange={handleEditChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_complications">Complications</Label>
              <Textarea
                id="edit_complications"
                name="complications"
                value={editFormData.complications}
                onChange={handleEditChange}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_recovery_notes">Recovery Notes</Label>
              <Textarea
                id="edit_recovery_notes"
                name="recovery_notes"
                value={editFormData.recovery_notes}
                onChange={handleEditChange}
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
                  "Update Surgery"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SurgeryHistory;