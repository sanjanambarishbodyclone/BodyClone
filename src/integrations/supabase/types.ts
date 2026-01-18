export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      allergy: {
        Row: {
          allergen_name: string
          allergy_type: string
          created_at: string
          diagnosed_date: string | null
          id: string
          notes: string | null
          reaction_description: string | null
          severity: string
          updated_at: string
          user_id: string
        }
        Insert: {
          allergen_name: string
          allergy_type: string
          created_at?: string
          diagnosed_date?: string | null
          id?: string
          notes?: string | null
          reaction_description?: string | null
          severity: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allergen_name?: string
          allergy_type?: string
          created_at?: string
          diagnosed_date?: string | null
          id?: string
          notes?: string | null
          reaction_description?: string | null
          severity?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "allergy_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_reports: {
        Row: {
          created_at: string
          description: string | null
          doctor_name: string | null
          file_name: string | null
          file_type: string | null
          file_url: string | null
          hospital_clinic: string | null
          id: string
          notes: string | null
          report_date: string
          report_type: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          doctor_name?: string | null
          file_name?: string | null
          file_type?: string | null
          file_url?: string | null
          hospital_clinic?: string | null
          id?: string
          notes?: string | null
          report_date: string
          report_type: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          doctor_name?: string | null
          file_name?: string | null
          file_type?: string | null
          file_url?: string | null
          hospital_clinic?: string | null
          id?: string
          notes?: string | null
          report_date?: string
          report_type?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinical_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_qr_codes: {
        Row: {
          created_at: string
          id: string
          qr_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          qr_id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          qr_id?: string
          user_id?: string
        }
        Relationships: []
      }
      health_history: {
        Row: {
          condition_name: string
          created_at: string
          diagnosis_date: string | null
          id: string
          medications: string[] | null
          notes: string | null
          severity: string | null
          status: string | null
          treating_physician: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          condition_name: string
          created_at?: string
          diagnosis_date?: string | null
          id?: string
          medications?: string[] | null
          notes?: string | null
          severity?: string | null
          status?: string | null
          treating_physician?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          condition_name?: string
          created_at?: string
          diagnosis_date?: string | null
          id?: string
          medications?: string[] | null
          notes?: string | null
          severity?: string | null
          status?: string | null
          treating_physician?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_log: {
        Row: {
          event_id: string | null
          id: string
          message: string | null
          notification_type: string
          sent_at: string
          status: string | null
          user_id: string
        }
        Insert: {
          event_id?: string | null
          id?: string
          message?: string | null
          notification_type: string
          sent_at?: string
          status?: string | null
          user_id: string
        }
        Update: {
          event_id?: string | null
          id?: string
          message?: string | null
          notification_type?: string
          sent_at?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "scheduled_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          blood_type: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          email_notifications_enabled: boolean | null
          emergency_contact: string | null
          emergency_phone: string | null
          full_name: string | null
          gender: string | null
          height_cm: number | null
          id: string
          phone_number: string | null
          push_notifications_enabled: boolean | null
          reminder_lead_time: number | null
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name?: string | null
          gender?: string | null
          height_cm?: number | null
          id: string
          phone_number?: string | null
          push_notifications_enabled?: boolean | null
          reminder_lead_time?: number | null
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name?: string | null
          gender?: string | null
          height_cm?: number | null
          id?: string
          phone_number?: string | null
          push_notifications_enabled?: boolean | null
          reminder_lead_time?: number | null
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_events: {
        Row: {
          created_at: string
          description: string | null
          doctor_name: string | null
          doctor_specialty: string | null
          dosage: string | null
          duration_days: number | null
          event_date: string
          event_time: string | null
          event_type: string
          frequency: string | null
          hospital_clinic: string | null
          id: string
          is_recurring: boolean | null
          medication_name: string | null
          notes: string | null
          recurrence_pattern: string | null
          reminder_enabled: boolean | null
          reminder_time: string | null
          scheduled_times: string[] | null
          status: string | null
          surgeon_name: string | null
          surgery_type: string | null
          times_per_day: number | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          doctor_name?: string | null
          doctor_specialty?: string | null
          dosage?: string | null
          duration_days?: number | null
          event_date: string
          event_time?: string | null
          event_type: string
          frequency?: string | null
          hospital_clinic?: string | null
          id?: string
          is_recurring?: boolean | null
          medication_name?: string | null
          notes?: string | null
          recurrence_pattern?: string | null
          reminder_enabled?: boolean | null
          reminder_time?: string | null
          scheduled_times?: string[] | null
          status?: string | null
          surgeon_name?: string | null
          surgery_type?: string | null
          times_per_day?: number | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          doctor_name?: string | null
          doctor_specialty?: string | null
          dosage?: string | null
          duration_days?: number | null
          event_date?: string
          event_time?: string | null
          event_type?: string
          frequency?: string | null
          hospital_clinic?: string | null
          id?: string
          is_recurring?: boolean | null
          medication_name?: string | null
          notes?: string | null
          recurrence_pattern?: string | null
          reminder_enabled?: boolean | null
          reminder_time?: string | null
          scheduled_times?: string[] | null
          status?: string | null
          surgeon_name?: string | null
          surgery_type?: string | null
          times_per_day?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      surgery_history: {
        Row: {
          anesthesia_type: string | null
          complications: string | null
          created_at: string
          duration_hours: number | null
          follow_up_date: string | null
          hospital: string | null
          id: string
          recovery_notes: string | null
          surgeon_name: string | null
          surgery_date: string
          surgery_name: string
          surgery_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          anesthesia_type?: string | null
          complications?: string | null
          created_at?: string
          duration_hours?: number | null
          follow_up_date?: string | null
          hospital?: string | null
          id?: string
          recovery_notes?: string | null
          surgeon_name?: string | null
          surgery_date: string
          surgery_name: string
          surgery_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anesthesia_type?: string | null
          complications?: string | null
          created_at?: string
          duration_hours?: number | null
          follow_up_date?: string | null
          hospital?: string | null
          id?: string
          recovery_notes?: string | null
          surgeon_name?: string | null
          surgery_date?: string
          surgery_name?: string
          surgery_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "surgery_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      symptom_log: {
        Row: {
          created_at: string
          id: string
          log_date: string
          notes: string | null
          severity: string | null
          symptom_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          log_date?: string
          notes?: string | null
          severity?: string | null
          symptom_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          log_date?: string
          notes?: string | null
          severity?: string | null
          symptom_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "symptom_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vital_log: {
        Row: {
          blood_pressure_diastolic: number | null
          blood_pressure_systolic: number | null
          blood_sugar: number | null
          body_temperature: number | null
          created_at: string
          heart_rate: number | null
          id: string
          notes: string | null
          oxygen_level: number | null
          recorded_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          blood_sugar?: number | null
          body_temperature?: number | null
          created_at?: string
          heart_rate?: number | null
          id?: string
          notes?: string | null
          oxygen_level?: number | null
          recorded_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          blood_sugar?: number | null
          body_temperature?: number | null
          created_at?: string
          heart_rate?: number | null
          id?: string
          notes?: string | null
          oxygen_level?: number | null
          recorded_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vital_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
