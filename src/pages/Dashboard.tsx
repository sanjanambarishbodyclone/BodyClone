import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ProfileEditDialog } from "@/components/profile/ProfileEditDialog";
import HumanBodyAvatar from "@/components/dashboard/HumanBodyAvatar";
import EnhancedCalendar from "@/components/dashboard/EnhancedCalendar";
import BottomNavigation from "@/components/dashboard/BottomNavigation";
import CompactVitalsCard from "@/components/dashboard/CompactVitalsCard";
import EnhancedVitalChartDialog from "@/components/dashboard/EnhancedVitalChartDialog";
import DailySummaryCard from "@/components/dashboard/DailySummaryCard";
import FullCalendarView from "@/components/dashboard/FullCalendarView";
import HealthLogEntrySheet from "@/components/dashboard/HealthLogEntrySheet";
import UpcomingReminders from "@/components/dashboard/UpcomingReminders";
import DateDataSheet from "@/components/dashboard/DateDataSheet";
import TodaySummarySheet from "@/components/dashboard/TodaySummarySheet";
import { format, isSameDay } from "date-fns";

interface Profile {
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

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [chartDialogOpen, setChartDialogOpen] = useState(false);
  const [fullCalendarOpen, setFullCalendarOpen] = useState(false);
  const [healthLogOpen, setHealthLogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [initialSection, setInitialSection] = useState<"log" | "schedule">("log");
  const [summaryData, setSummaryData] = useState({ symptoms: 0, medsTaken: 0, medsTotal: 0, reminders: 0 });
  const [dateDataSheetOpen, setDateDataSheetOpen] = useState(false);
  const [summarySheetOpen, setSummarySheetOpen] = useState(false);
  const [summaryViewType, setSummaryViewType] = useState<"symptoms" | "medications" | "reminders">("symptoms");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchSummaryData = async () => {
    if (!user) return;
    
    const today = format(new Date(), "yyyy-MM-dd");
    
    try {
      // Fetch today's symptoms
      const { data: symptomsData } = await supabase
        .from("health_history")
        .select("id")
        .eq("user_id", user.id)
        .eq("diagnosis_date", today)
        .like("condition_name", "Symptom:%");

      // Fetch today's logged medications from health_history
      const { data: loggedMeds } = await supabase
        .from("health_history")
        .select("id")
        .eq("user_id", user.id)
        .eq("diagnosis_date", today)
        .like("condition_name", "Medication:%");

      // Fetch today's scheduled medications from scheduled_events
      const { data: scheduledMeds } = await supabase
        .from("scheduled_events")
        .select("id, status")
        .eq("user_id", user.id)
        .eq("event_date", today)
        .eq("event_type", "medication");

      // Count taken medications (completed status from scheduled + logged from health_history)
      const takenMeds = (scheduledMeds?.filter(m => m.status === "completed").length || 0) + (loggedMeds?.length || 0);
      const totalMeds = (scheduledMeds?.length || 0) + (loggedMeds?.length || 0);

      // Fetch today's scheduled reminders (excluding completed ones)
      const { data: remindersData } = await supabase
        .from("scheduled_events")
        .select("id")
        .eq("user_id", user.id)
        .eq("event_date", today)
        .eq("status", "scheduled");

      setSummaryData({
        symptoms: symptomsData?.length || 0,
        medsTaken: takenMeds,
        medsTotal: totalMeds,
        reminders: remindersData?.length || 0,
      });
    } catch (error) {
      console.error("Error fetching summary:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, email, avatar_url, date_of_birth, gender, blood_type, height_cm, weight_kg, emergency_contact, emergency_phone')
        .eq('id', user.id)
        .maybeSingle();
      
      setProfile(profileData);
    };

    fetchData();
    fetchSummaryData();
  }, [user, refreshKey]);

  const userName = profile?.full_name || user?.email?.split('@')[0] || 'User';

  const handleMetricClick = (metricId: string) => {
    setSelectedMetric(metricId);
    setChartDialogOpen(true);
  };

  const handleCalendarIconClick = () => {
    setFullCalendarOpen(true);
  };

  const handleDateSelect = (date: Date, section: "log" | "schedule") => {
    setSelectedDate(date);
    setInitialSection(section);
    setDateDataSheetOpen(true);
  };

  const handleWeekDateSelect = (date: Date) => {
    setSelectedDate(date);
    setDateDataSheetOpen(true);
  };

  const handleAddNew = (section: "log" | "schedule") => {
    setInitialSection(section);
    setHealthLogOpen(true);
  };

  const handleSummaryClick = (type: "symptoms" | "medications" | "reminders") => {
    setSummaryViewType(type);
    setSummarySheetOpen(true);
  };

  const handleDataChange = () => {
    setRefreshKey(prev => prev + 1);
    fetchSummaryData();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 pb-24">
      <Navbar 
        onEditProfile={() => setProfileDialogOpen(true)}
        userId={user?.id}
        userName={userName}
      />
      
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4 max-w-lg">
          {/* Welcome Section */}
          <div className="mb-4 animate-fade-in">
            <p className="text-sm text-muted-foreground">Welcome back,</p>
            <h1 className="text-2xl font-bold text-foreground">{userName}</h1>
          </div>

          {/* Calendar with Color-Coded Dots */}
          <div className="mb-4 animate-slide-up">
            <EnhancedCalendar 
              avatarUrl={profile?.avatar_url} 
              userName={userName}
              onDateSelect={handleWeekDateSelect}
              onCalendarIconClick={handleCalendarIconClick}
            />
          </div>

          {/* Compact Live Vitals */}
          <div className="mb-4 animate-slide-up animation-delay-100">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Live Vitals
              </h2>
              <span className="flex items-center gap-1 text-[10px] text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Connected
              </span>
            </div>
            <CompactVitalsCard onMetricClick={handleMetricClick} />
          </div>

          {/* Human Body Avatar */}
          <div className="flex items-center justify-center py-3 animate-scale-in animation-delay-200">
            <HumanBodyAvatar
              userId={user?.id || ''}
              avatarUrl={profile?.avatar_url || null}
              userName={userName}
              onAvatarUpdate={(url) => setProfile(prev => prev ? { ...prev, avatar_url: url } : null)}
            />
          </div>

          {/* Daily Summary Card */}
          <div className="mt-4 animate-slide-up animation-delay-300">
            <DailySummaryCard
              symptomsCount={summaryData.symptoms}
              medicationsTaken={summaryData.medsTaken}
              medicationsTotal={summaryData.medsTotal}
              upcomingReminders={summaryData.reminders}
              onSymptomsClick={() => handleSummaryClick("symptoms")}
              onMedicationsClick={() => handleSummaryClick("medications")}
              onRemindersClick={() => handleSummaryClick("reminders")}
            />
          </div>

          {/* Upcoming Reminders */}
          <div className="mt-4 animate-slide-up animation-delay-400">
            <UpcomingReminders 
              key={refreshKey}
              onEventClick={(date) => handleDateSelect(date, "schedule")} 
            />
          </div>
        </div>
      </main>

      <BottomNavigation />

      <ProfileEditDialog
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
        profile={profile}
        onProfileUpdate={(updatedProfile) => setProfile({ ...profile, ...updatedProfile })}
      />

      <EnhancedVitalChartDialog
        open={chartDialogOpen}
        onOpenChange={setChartDialogOpen}
        metricId={selectedMetric}
      />

      <FullCalendarView
        open={fullCalendarOpen}
        onOpenChange={setFullCalendarOpen}
        onDateSelect={handleDateSelect}
      />

      <DateDataSheet
        open={dateDataSheetOpen}
        onOpenChange={setDateDataSheetOpen}
        selectedDate={selectedDate}
        onAddNew={handleAddNew}
        onDataChange={handleDataChange}
      />

      <HealthLogEntrySheet
        open={healthLogOpen}
        onOpenChange={setHealthLogOpen}
        selectedDate={selectedDate}
        initialSection={initialSection}
        onLogSaved={handleDataChange}
      />

      <TodaySummarySheet
        open={summarySheetOpen}
        onOpenChange={setSummarySheetOpen}
        viewType={summaryViewType}
        onDataChange={handleDataChange}
      />
    </div>
  );
};

export default Dashboard;
