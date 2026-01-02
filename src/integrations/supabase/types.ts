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
      activity_logs: {
        Row: {
          action: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: unknown
          resource_id: string | null
          resource_type: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      breach_sources: {
        Row: {
          created_at: string | null
          description: string | null
          discovery_date: string | null
          id: string
          name: string
          total_records: number | null
          verified: boolean | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          discovery_date?: string | null
          id?: string
          name: string
          total_records?: number | null
          verified?: boolean | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          discovery_date?: string | null
          id?: string
          name?: string
          total_records?: number | null
          verified?: boolean | null
        }
        Relationships: []
      }
      export_history: {
        Row: {
          created_at: string
          download_url: string | null
          expires_at: string | null
          export_type: string
          file_name: string
          file_size: number | null
          filters: Json | null
          id: string
          record_count: number | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          download_url?: string | null
          expires_at?: string | null
          export_type: string
          file_name: string
          file_size?: number | null
          filters?: Json | null
          id?: string
          record_count?: number | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          download_url?: string | null
          expires_at?: string | null
          export_type?: string
          file_name?: string
          file_size?: number | null
          filters?: Json | null
          id?: string
          record_count?: number | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      exposures: {
        Row: {
          breach_date: string | null
          breach_source_id: string | null
          created_at: string | null
          discovered_at: string | null
          has_password_hash: boolean | null
          hash_type: string | null
          id: string
          identifier_hash: string
          identifier_masked: string
          identifier_type: Database["public"]["Enums"]["exposure_type"]
          metadata: Json | null
          risk_level: Database["public"]["Enums"]["risk_level"]
        }
        Insert: {
          breach_date?: string | null
          breach_source_id?: string | null
          created_at?: string | null
          discovered_at?: string | null
          has_password_hash?: boolean | null
          hash_type?: string | null
          id?: string
          identifier_hash: string
          identifier_masked: string
          identifier_type: Database["public"]["Enums"]["exposure_type"]
          metadata?: Json | null
          risk_level?: Database["public"]["Enums"]["risk_level"]
        }
        Update: {
          breach_date?: string | null
          breach_source_id?: string | null
          created_at?: string | null
          discovered_at?: string | null
          has_password_hash?: boolean | null
          hash_type?: string | null
          id?: string
          identifier_hash?: string
          identifier_masked?: string
          identifier_type?: Database["public"]["Enums"]["exposure_type"]
          metadata?: Json | null
          risk_level?: Database["public"]["Enums"]["risk_level"]
        }
        Relationships: [
          {
            foreignKeyName: "exposures_breach_source_id_fkey"
            columns: ["breach_source_id"]
            isOneToOne: false
            referencedRelation: "breach_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      external_db_connections: {
        Row: {
          connection_config: Json
          created_at: string
          created_by: string | null
          db_type: string
          error_message: string | null
          id: string
          is_active: boolean
          last_sync_at: string | null
          name: string
          sync_status: string | null
          updated_at: string
        }
        Insert: {
          connection_config?: Json
          created_at?: string
          created_by?: string | null
          db_type: string
          error_message?: string | null
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          name: string
          sync_status?: string | null
          updated_at?: string
        }
        Update: {
          connection_config?: Json
          created_at?: string
          created_by?: string | null
          db_type?: string
          error_message?: string | null
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          name?: string
          sync_status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: Json | null
          related_exposure_id: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: Json | null
          related_exposure_id?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: Json | null
          related_exposure_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_exposure_id_fkey"
            columns: ["related_exposure_id"]
            isOneToOne: false
            referencedRelation: "exposures"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      risk_assessments: {
        Row: {
          assessed_at: string | null
          created_at: string | null
          critical_count: number | null
          domain: string | null
          high_count: number | null
          id: string
          low_count: number | null
          medium_count: number | null
          risk_score: number | null
          total_exposures: number | null
        }
        Insert: {
          assessed_at?: string | null
          created_at?: string | null
          critical_count?: number | null
          domain?: string | null
          high_count?: number | null
          id?: string
          low_count?: number | null
          medium_count?: number | null
          risk_score?: number | null
          total_exposures?: number | null
        }
        Update: {
          assessed_at?: string | null
          created_at?: string | null
          critical_count?: number | null
          domain?: string | null
          high_count?: number | null
          id?: string
          low_count?: number | null
          medium_count?: number | null
          risk_score?: number | null
          total_exposures?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bootstrap_current_user: {
        Args: { _full_name?: string }
        Returns: undefined
      }
      has_any_role: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "super_admin" | "security_analyst" | "auditor" | "read_only"
      exposure_type:
        | "email"
        | "username"
        | "phone"
        | "password_hash"
        | "ip_address"
        | "financial"
        | "personal_info"
      risk_level: "low" | "medium" | "high" | "critical"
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
      app_role: ["super_admin", "security_analyst", "auditor", "read_only"],
      exposure_type: [
        "email",
        "username",
        "phone",
        "password_hash",
        "ip_address",
        "financial",
        "personal_info",
      ],
      risk_level: ["low", "medium", "high", "critical"],
    },
  },
} as const
