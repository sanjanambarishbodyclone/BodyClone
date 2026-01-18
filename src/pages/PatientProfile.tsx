import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Heart,
  Activity,
  FileText,
  Stethoscope,
  Calendar,
  User,
  Droplets,
  Ruler,
  Weight,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Shield,
  ShieldAlert,
  Thermometer,
  HeartPulse,
  Wind,
  Phone,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAuth } from "@/hooks/useAuth";
import { format, subDays } from "date-fns";

interface PatientData {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  blood_type: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
}

interface HealthCondition {
  id: string;
  condition_name: string;
  status: string | null;
  severity: string | null;
  diagnosis_date: string | null;
}

interface Surgery {
  id: string;
  surgery_name: string;
  surgery_date: string;
  hospital: string | null;
}

interface Allergy {
  id: string;
  allergen_name: string;
  allergy_type: string;
  severity: string;
  reaction_description: string | null;
}

interface VitalLog {
  id: string;
  recorded_at: string;
  heart_rate: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  oxygen_level: number | null;
  body_temperature: number | null;
  blood_sugar: number | null;
}

interface SymptomLog {
  id: string;
  symptom_name: string;
  severity: string | null;
  log_date: string;
  notes: string | null;
}

interface ClinicalReport {
  id: string;
  title: string;
  report_type: string;
  report_date: string;
  file_url: string | null;
}

const PatientProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const { isAdmin, loading: adminLoading } = useAdminAuth();
  const { user } = useAuth();
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [healthConditions, setHealthConditions] = useState<HealthCondition[]>([]);
  const [surgeries, setSurgeries] = useState<Surgery[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [vitals, setVitals] = useState<VitalLog[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomLog[]>([]);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!userId) return;

      const hasAccess = isAdmin || user?.id === userId;
      
      if (!hasAccess && !adminLoading) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profileError) throw profileError;
        if (!profile) {
          setAccessDenied(true);
          setLoading(false);
          return;
        }

        setPatient(profile);

        const sevenDaysAgo = subDays(new Date(), 7).toISOString();

        const [
          conditionsRes,
          surgeriesRes,
          allergiesRes,
          vitalsRes,
          symptomsRes,
          reportsRes,
        ] = await Promise.all([
          supabase
            .from('health_history')
            .select('id, condition_name, status, severity, diagnosis_date')
            .eq('user_id', userId)
            .in('status', ['active', 'chronic'])
            .order('created_at', { ascending: false }),

          supabase
            .from('surgery_history')
            .select('id, surgery_name, surgery_date, hospital')
            .eq('user_id', userId)
            .order('surgery_date', { ascending: false })
            .limit(5),

          supabase
            .from('allergy')
            .select('id, allergen_name, allergy_type, severity, reaction_description')
            .eq('user_id', userId)
            .order('severity', { ascending: false }),

          supabase
            .from('vital_log')
            .select('*')
            .eq('user_id', userId)
            .gte('recorded_at', sevenDaysAgo)
            .order('recorded_at', { ascending: false })
            .limit(10),

          supabase
            .from('symptom_log')
            .select('*')
            .eq('user_id', userId)
            .gte('log_date', format(subDays(new Date(), 7), 'yyyy-MM-dd'))
            .order('log_date', { ascending: false })
            .limit(10),

          supabase
            .from('clinical_reports')
            .select('id, title, report_type, report_date, file_url')
            .eq('user_id', userId)
            .order('report_date', { ascending: false })
            .limit(5),
        ]);

        setHealthConditions(conditionsRes.data || []);
        setSurgeries(surgeriesRes.data || []);
        setAllergies(allergiesRes.data || []);
        setVitals(vitalsRes.data || []);
        setSymptoms(symptomsRes.data || []);
        setReports(reportsRes.data || []);

      } catch (error) {
        console.error('Error fetching patient data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!adminLoading) {
      fetchPatientData();
    }
  }, [userId, isAdmin, user, adminLoading]);

  const getSeverityColor = (severity: string | null) => {
    switch (severity) {
      case 'severe':
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/30';
      case 'moderate':
      case 'medium':
        return 'bg-warning/10 text-warning border-warning/30';
      default:
        return 'bg-success/10 text-success border-success/30';
    }
  };

  const getLatestVital = () => {
    if (vitals.length === 0) return null;
    return vitals[0];
  };

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (accessDenied || !patient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-destructive" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">
              You don't have permission to view this patient's records.
            </p>
            <div className="flex flex-col gap-2">
              <Link to="/admin/auth">
                <Button className="w-full gap-2">
                  <Shield className="w-4 h-4" />
                  Admin Login
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" className="w-full">
                  Patient Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = patient.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'P';
  const latestVital = getLatestVital();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="bg-primary text-primary-foreground py-4 px-4">
        <div className="container mx-auto flex items-center gap-4">
          <Link to={isAdmin ? "/admin/dashboard" : "/dashboard"}>
            <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-display font-bold text-lg">Patient Health Summary</h1>
            <p className="text-sm text-primary-foreground/80">Emergency QR Health Card</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Patient Info */}
        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6">
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20 border-4 border-background shadow-lg">
                <AvatarImage src={patient.avatar_url || ""} />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-display font-bold text-foreground">
                  {patient.full_name || 'Unknown Patient'}
                </h2>
                {patient.date_of_birth && (
                  <p className="text-muted-foreground flex items-center gap-1 mt-1">
                    <Calendar className="w-4 h-4" />
                    DOB: {format(new Date(patient.date_of_birth), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {patient.blood_type && (
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-destructive" />
                  <div>
                    <p className="text-xs text-muted-foreground">Blood Type</p>
                    <p className="font-semibold">{patient.blood_type}</p>
                  </div>
                </div>
              )}
              {patient.gender && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Gender</p>
                    <p className="font-semibold capitalize">{patient.gender}</p>
                  </div>
                </div>
              )}
              {patient.height_cm && (
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Height</p>
                    <p className="font-semibold">{patient.height_cm} cm</p>
                  </div>
                </div>
              )}
              {patient.weight_kg && (
                <div className="flex items-center gap-2">
                  <Weight className="w-4 h-4 text-amber-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Weight</p>
                    <p className="font-semibold">{patient.weight_kg} kg</p>
                  </div>
                </div>
              )}
            </div>

            {(patient.emergency_contact || patient.emergency_phone) && (
              <div className="mt-4 p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                <div className="flex items-center gap-2 text-destructive font-medium mb-1">
                  <Phone className="w-4 h-4" />
                  Emergency Contact
                </div>
                <p className="text-sm">
                  {patient.emergency_contact}
                  {patient.emergency_phone && ` - ${patient.emergency_phone}`}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ALLERGIES - Critical */}
        <Card className="mb-6 border-2 border-destructive/50 bg-destructive/5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg text-destructive">
              <ShieldAlert className="w-5 h-5" />
              ALLERGIES - CRITICAL
            </CardTitle>
          </CardHeader>
          <CardContent>
            {allergies.length > 0 ? (
              <div className="space-y-2">
                {allergies.map((allergy) => (
                  <div 
                    key={allergy.id}
                    className="flex items-center justify-between p-3 bg-background rounded-lg border border-destructive/20"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{allergy.allergen_name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {allergy.allergy_type} allergy
                        {allergy.reaction_description && ` • ${allergy.reaction_description}`}
                      </p>
                    </div>
                    <Badge variant="outline" className={getSeverityColor(allergy.severity)}>
                      {allergy.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-4 text-success font-medium">
                ✓ No known allergies
              </p>
            )}
          </CardContent>
        </Card>

        {/* Latest Vitals */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="w-5 h-5 text-primary" />
              Latest Vitals
              {latestVital && (
                <span className="text-xs font-normal text-muted-foreground ml-auto">
                  {format(new Date(latestVital.recorded_at), 'MMM d, h:mm a')}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestVital ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {latestVital.heart_rate && (
                  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                    <HeartPulse className="w-5 h-5 text-destructive" />
                    <div>
                      <p className="text-xs text-muted-foreground">Heart Rate</p>
                      <p className="font-semibold">{latestVital.heart_rate} bpm</p>
                    </div>
                  </div>
                )}
                {latestVital.blood_pressure_systolic && latestVital.blood_pressure_diastolic && (
                  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                    <Activity className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Blood Pressure</p>
                      <p className="font-semibold">
                        {latestVital.blood_pressure_systolic}/{latestVital.blood_pressure_diastolic}
                      </p>
                    </div>
                  </div>
                )}
                {latestVital.oxygen_level && (
                  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                    <Wind className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">SpO2</p>
                      <p className="font-semibold">{latestVital.oxygen_level}%</p>
                    </div>
                  </div>
                )}
                {latestVital.body_temperature && (
                  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                    <Thermometer className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">Temperature</p>
                      <p className="font-semibold">{latestVital.body_temperature}°F</p>
                    </div>
                  </div>
                )}
                {latestVital.blood_sugar && (
                  <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg">
                    <Droplets className="w-5 h-5 text-purple-500" />
                    <div>
                      <p className="text-xs text-muted-foreground">Blood Sugar</p>
                      <p className="font-semibold">{latestVital.blood_sugar} mg/dL</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No recent vitals recorded
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Symptoms */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Recent Symptoms (7 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {symptoms.length > 0 ? (
              <ScrollArea className="max-h-40">
                <div className="space-y-2">
                  {symptoms.map((symptom) => (
                    <div 
                      key={symptom.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{symptom.symptom_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(symptom.log_date), 'MMM d, yyyy')}
                        </p>
                      </div>
                      {symptom.severity && (
                        <Badge variant="outline" className={getSeverityColor(symptom.severity)}>
                          {symptom.severity}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No symptoms reported in the last 7 days
              </p>
            )}
          </CardContent>
        </Card>

        {/* Active Health Conditions */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="w-5 h-5 text-destructive" />
              Active Health Conditions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {healthConditions.length > 0 ? (
              <ScrollArea className="max-h-48">
                <div className="space-y-2">
                  {healthConditions.map((condition) => (
                    <div 
                      key={condition.id}
                      className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{condition.condition_name}</p>
                        {condition.diagnosis_date && (
                          <p className="text-xs text-muted-foreground">
                            Since {format(new Date(condition.diagnosis_date), 'MMM yyyy')}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {condition.status && (
                          <Badge variant="outline" className="text-xs">
                            {condition.status}
                          </Badge>
                        )}
                        {condition.severity && (
                          <Badge variant="outline" className={getSeverityColor(condition.severity)}>
                            {condition.severity}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No active health conditions recorded
              </p>
            )}
          </CardContent>
        </Card>

        {/* Surgery History */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Stethoscope className="w-5 h-5 text-blue-500" />
              Surgery History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {surgeries.length > 0 ? (
              <div className="space-y-2">
                {surgeries.map((surgery) => (
                  <div 
                    key={surgery.id}
                    className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{surgery.surgery_name}</p>
                      {surgery.hospital && (
                        <p className="text-xs text-muted-foreground">{surgery.hospital}</p>
                      )}
                    </div>
                    <Badge variant="secondary">
                      {format(new Date(surgery.surgery_date), 'MMM d, yyyy')}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No surgeries recorded
              </p>
            )}
          </CardContent>
        </Card>

        {/* Clinical Reports */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5 text-primary" />
              Recent Health Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reports.length > 0 ? (
              <div className="space-y-2">
                {reports.map((report) => (
                  <div 
                    key={report.id}
                    className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{report.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {report.report_type.replace('_', ' ')}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {format(new Date(report.report_date), 'MMM d, yyyy')}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No clinical reports on file
              </p>
            )}
          </CardContent>
        </Card>

        {/* Access Info */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-muted-foreground">
              This health summary is read-only.
              {isAdmin && (
                <span className="block mt-1">
                  <Badge variant="outline" className="gap-1">
                    <Shield className="w-3 h-3" />
                    Admin Access
                  </Badge>
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PatientProfile;
