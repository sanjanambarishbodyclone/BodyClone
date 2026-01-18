import { useState, useRef, useEffect } from "react";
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
  Upload, 
  FileText, 
  Image, 
  X, 
  Eye,
  Trash2,
  Calendar,
  Loader2,
  ArrowLeft,
  List,
  Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const reportCategories = [
  "prescription",
  "lab_result",
  "imaging",
  "consultation",
];

const reportCategoryLabels: Record<string, string> = {
  prescription: "Prescription",
  lab_result: "Lab Result",
  imaging: "Imaging (X-Ray, MRI, CT)",
  consultation: "Consultation",
};

interface ClinicalReport {
  id: string;
  title: string;
  report_type: string;
  report_date: string;
  doctor_name: string | null;
  hospital_clinic: string | null;
  description: string | null;
  file_url: string | null;
  file_name: string | null;
  created_at: string;
}

interface ReportWithSignedUrl extends ClinicalReport {
  signedUrl?: string | null;
}

const emptyFormData = {
  title: "",
  report_type: "",
  report_date: "",
  doctor_name: "",
  hospital_clinic: "",
  description: "",
};

const ClinicalReports = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reports, setReports] = useState<ReportWithSignedUrl[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<ReportWithSignedUrl | null>(null);
  const [formData, setFormData] = useState(emptyFormData);
  const [editFormData, setEditFormData] = useState(emptyFormData);

  useEffect(() => {
    fetchReports();
  }, [user]);

  const fetchReports = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('user_id', user.id)
      .order('report_date', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load clinical reports.",
        variant: "destructive",
      });
    } else {
      const reportsWithSignedUrls = await Promise.all(
        (data || []).map(async (report) => {
          if (report.file_url) {
            const urlParts = report.file_url.split('/clinical-files/');
            if (urlParts.length > 1) {
              const filePath = urlParts[1];
              const { data: signedData } = await supabase.storage
                .from('clinical-files')
                .createSignedUrl(filePath, 3600);
              
              return { ...report, signedUrl: signedData?.signedUrl || null };
            }
          }
          return { ...report, signedUrl: null };
        })
      );
      setReports(reportsWithSignedUrls);
    }
    setLoading(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!user) return null;
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('clinical-files')
      .upload(fileName, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    return `clinical-files/${fileName}`;
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.report_type || !formData.report_date) {
      toast({
        title: "Missing Information",
        description: "Please fill in title, type, and date.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    let fileUrl = null;
    let fileName = null;

    if (selectedFiles.length > 0) {
      fileUrl = await uploadFile(selectedFiles[0]);
      fileName = selectedFiles[0].name;
    }

    const { error } = await supabase
      .from('clinical_reports')
      .insert({
        user_id: user?.id,
        title: formData.title,
        report_type: formData.report_type,
        report_date: formData.report_date,
        doctor_name: formData.doctor_name || null,
        hospital_clinic: formData.hospital_clinic || null,
        description: formData.description || null,
        file_url: fileUrl,
        file_name: fileName,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to save report.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Report Saved",
        description: "Your clinical report has been uploaded successfully.",
      });
      setSelectedFiles([]);
      setFormData(emptyFormData);
      fetchReports();
    }
    setSaving(false);
  };

  const handleEdit = (report: ReportWithSignedUrl) => {
    setEditingReport(report);
    setEditFormData({
      title: report.title,
      report_type: report.report_type,
      report_date: report.report_date,
      doctor_name: report.doctor_name || "",
      hospital_clinic: report.hospital_clinic || "",
      description: report.description || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReport) return;

    setSaving(true);
    
    const { error } = await supabase
      .from('clinical_reports')
      .update({
        title: editFormData.title,
        report_type: editFormData.report_type,
        report_date: editFormData.report_date,
        doctor_name: editFormData.doctor_name || null,
        hospital_clinic: editFormData.hospital_clinic || null,
        description: editFormData.description || null,
      })
      .eq('id', editingReport.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update report.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Report Updated",
        description: "Your clinical report has been updated successfully.",
      });
      setIsEditDialogOpen(false);
      setEditingReport(null);
      fetchReports();
    }
    setSaving(false);
  };

  const deleteReport = async (id: string) => {
    const { error } = await supabase
      .from('clinical_reports')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete report.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Report Deleted",
        description: "The clinical report has been removed.",
      });
      fetchReports();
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
                  View Reports ({reports.length})
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full sm:max-w-md">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Your Reports
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-3 overflow-y-auto max-h-[calc(100vh-120px)]">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : reports.length > 0 ? (
                    reports.map((report) => (
                      <Card key={report.id} className="group hover:shadow-elevated transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-foreground text-sm truncate">
                                {report.title}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {reportCategoryLabels[report.report_type] || report.report_type}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {new Date(report.report_date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            {report.signedUrl && (
                              <a href={report.signedUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                                <Button variant="ghost" size="sm" className="w-full h-8">
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                              </a>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-primary"
                              onClick={() => handleEdit(report)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-destructive"
                              onClick={() => deleteReport(report.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">No reports yet</p>
                      <p className="text-sm text-muted-foreground mt-1">Upload your first report using the form.</p>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground mb-2">
              Clinical Reports
            </h1>
            <p className="text-muted-foreground">
              Upload and manage your lab reports, prescriptions, and clinical documents.
            </p>
          </div>

          {/* Upload Form */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Clinical Report</CardTitle>
              <CardDescription>
                Upload lab reports, prescriptions, or medical images.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="space-y-6">
                {/* Drop Zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-foreground font-medium mb-1">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PDF, JPG, PNG, DOC up to 10MB
                  </p>
                </div>

                {/* Selected Files */}
                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Files</Label>
                    {selectedFiles.map((file, index) => (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          {file.type.includes("image") ? (
                            <Image className="w-5 h-5 text-info" />
                          ) : (
                            <FileText className="w-5 h-5 text-primary" />
                          )}
                          <span className="text-sm text-foreground truncate max-w-xs">
                            {file.name}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFile(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Report Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="e.g., Blood Test Report"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="report_type">Category *</Label>
                    <Select
                      value={formData.report_type}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, report_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {reportCategories.map((cat) => (
                          <SelectItem key={cat} value={cat}>{reportCategoryLabels[cat]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="report_date">Report Date *</Label>
                    <Input
                      id="report_date"
                      name="report_date"
                      type="date"
                      value={formData.report_date}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="doctor_name">Doctor Name</Label>
                    <Input
                      id="doctor_name"
                      name="doctor_name"
                      placeholder="e.g., Dr. Sarah Johnson"
                      value={formData.doctor_name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hospital_clinic">Hospital/Clinic</Label>
                  <Input
                    id="hospital_clinic"
                    name="hospital_clinic"
                    placeholder="e.g., City General Hospital"
                    value={formData.hospital_clinic}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Notes (Optional)</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Add any additional notes about this report..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>

                <Button type="submit" variant="hero" className="w-full" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Report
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
              Edit Clinical Report
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateReport} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="edit_title">Report Title *</Label>
              <Input
                id="edit_title"
                name="title"
                value={editFormData.title}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_report_type">Category *</Label>
                <Select
                  value={editFormData.report_type}
                  onValueChange={(value) => setEditFormData(prev => ({ ...prev, report_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {reportCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{reportCategoryLabels[cat]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_report_date">Report Date *</Label>
                <Input
                  id="edit_report_date"
                  name="report_date"
                  type="date"
                  value={editFormData.report_date}
                  onChange={handleEditChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_doctor_name">Doctor Name</Label>
                <Input
                  id="edit_doctor_name"
                  name="doctor_name"
                  value={editFormData.doctor_name}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_hospital_clinic">Hospital/Clinic</Label>
                <Input
                  id="edit_hospital_clinic"
                  name="hospital_clinic"
                  value={editFormData.hospital_clinic}
                  onChange={handleEditChange}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_description">Notes</Label>
              <Textarea
                id="edit_description"
                name="description"
                value={editFormData.description}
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
                  "Update Report"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClinicalReports;