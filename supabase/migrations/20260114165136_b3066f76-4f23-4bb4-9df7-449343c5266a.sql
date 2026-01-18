-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT,
  blood_type TEXT,
  height_cm NUMERIC,
  weight_kg NUMERIC,
  emergency_contact TEXT,
  emergency_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create health_history table
CREATE TABLE public.health_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  condition_name TEXT NOT NULL,
  diagnosis_date DATE,
  status TEXT DEFAULT 'active', -- active, resolved, chronic
  severity TEXT, -- mild, moderate, severe
  treating_physician TEXT,
  notes TEXT,
  medications TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clinical_reports table
CREATE TABLE public.clinical_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL, -- prescription, lab_result, imaging, consultation
  title TEXT NOT NULL,
  description TEXT,
  report_date DATE NOT NULL,
  doctor_name TEXT,
  hospital_clinic TEXT,
  file_url TEXT,
  file_name TEXT,
  file_type TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create surgery_history table
CREATE TABLE public.surgery_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  surgery_name TEXT NOT NULL,
  surgery_date DATE NOT NULL,
  hospital TEXT,
  surgeon_name TEXT,
  surgery_type TEXT, -- elective, emergency, outpatient, inpatient
  anesthesia_type TEXT,
  duration_hours NUMERIC,
  complications TEXT,
  recovery_notes TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surgery_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for health_history
CREATE POLICY "Users can view their own health history"
  ON public.health_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own health history"
  ON public.health_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own health history"
  ON public.health_history FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own health history"
  ON public.health_history FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for clinical_reports
CREATE POLICY "Users can view their own clinical reports"
  ON public.clinical_reports FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clinical reports"
  ON public.clinical_reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clinical reports"
  ON public.clinical_reports FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clinical reports"
  ON public.clinical_reports FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for surgery_history
CREATE POLICY "Users can view their own surgery history"
  ON public.surgery_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own surgery history"
  ON public.surgery_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own surgery history"
  ON public.surgery_history FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own surgery history"
  ON public.surgery_history FOR DELETE
  USING (auth.uid() = user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_health_history_updated_at
  BEFORE UPDATE ON public.health_history
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_clinical_reports_updated_at
  BEFORE UPDATE ON public.clinical_reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_surgery_history_updated_at
  BEFORE UPDATE ON public.surgery_history
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create storage bucket for clinical report files
INSERT INTO storage.buckets (id, name, public)
VALUES ('clinical-files', 'clinical-files', false);

-- Storage policies for clinical files
CREATE POLICY "Users can upload their own files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'clinical-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'clinical-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'clinical-files' AND auth.uid()::text = (storage.foldername(name))[1]);