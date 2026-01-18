-- =============================================
-- VITAL LOG TABLE - Stores patient vital readings
-- =============================================
CREATE TABLE public.vital_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  heart_rate INTEGER,
  blood_pressure_systolic INTEGER,
  blood_pressure_diastolic INTEGER,
  oxygen_level NUMERIC(5,2),
  body_temperature NUMERIC(4,1),
  blood_sugar NUMERIC(5,1),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vital_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vital_log
CREATE POLICY "Users can view their own vitals"
  ON public.vital_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own vitals"
  ON public.vital_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own vitals"
  ON public.vital_log FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own vitals"
  ON public.vital_log FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all vitals"
  ON public.vital_log FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_vital_log_updated_at
  BEFORE UPDATE ON public.vital_log
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- SYMPTOM LOG TABLE - Stores patient symptoms
-- =============================================
CREATE TABLE public.symptom_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symptom_name TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')),
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.symptom_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for symptom_log
CREATE POLICY "Users can view their own symptoms"
  ON public.symptom_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own symptoms"
  ON public.symptom_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own symptoms"
  ON public.symptom_log FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own symptoms"
  ON public.symptom_log FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all symptoms"
  ON public.symptom_log FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_symptom_log_updated_at
  BEFORE UPDATE ON public.symptom_log
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- ALLERGY TABLE - Critical patient allergies
-- =============================================
CREATE TABLE public.allergy (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  allergy_type TEXT NOT NULL CHECK (allergy_type IN ('food', 'drug', 'environmental', 'other')),
  allergen_name TEXT NOT NULL,
  reaction_description TEXT,
  severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  diagnosed_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.allergy ENABLE ROW LEVEL SECURITY;

-- RLS Policies for allergy
CREATE POLICY "Users can view their own allergies"
  ON public.allergy FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own allergies"
  ON public.allergy FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own allergies"
  ON public.allergy FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own allergies"
  ON public.allergy FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all allergies"
  ON public.allergy FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_allergy_updated_at
  BEFORE UPDATE ON public.allergy
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- Add emergency contact fields to profiles if not exists
-- =============================================
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'phone_number') THEN
    ALTER TABLE public.profiles ADD COLUMN phone_number TEXT;
  END IF;
END $$;