-- Create scheduled_events table for storing all types of scheduled events
CREATE TABLE public.scheduled_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('doctor_visit', 'surgery', 'medication')),
  event_date DATE NOT NULL,
  event_time TIME,
  title TEXT NOT NULL,
  description TEXT,
  -- Doctor visit specific fields
  doctor_name TEXT,
  doctor_specialty TEXT,
  hospital_clinic TEXT,
  -- Surgery specific fields
  surgeon_name TEXT,
  surgery_type TEXT,
  -- Medication specific fields
  medication_name TEXT,
  dosage TEXT,
  frequency TEXT,
  duration_days INTEGER,
  times_per_day INTEGER DEFAULT 1,
  scheduled_times TEXT[],
  -- Common fields
  reminder_enabled BOOLEAN DEFAULT true,
  reminder_time TEXT DEFAULT '1_day_before',
  notes TEXT,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'missed')),
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.scheduled_events ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own scheduled events"
ON public.scheduled_events
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scheduled events"
ON public.scheduled_events
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scheduled events"
ON public.scheduled_events
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scheduled events"
ON public.scheduled_events
FOR DELETE
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_scheduled_events_updated_at
BEFORE UPDATE ON public.scheduled_events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();