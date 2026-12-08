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
      access_requests: {
        Row: {
          created_at: string
          id: string
          name: string
          reviewed_at: string | null
          session_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          reviewed_at?: string | null
          session_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          reviewed_at?: string | null
          session_id?: string
          status?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          is_reaction: boolean
          message: string
          room_id: string
          session_id: string | null
          user_color: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_reaction?: boolean
          message: string
          room_id: string
          session_id?: string | null
          user_color?: string
          user_name: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_reaction?: boolean
          message?: string
          room_id?: string
          session_id?: string | null
          user_color?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      game_moves: {
        Row: {
          created_at: string
          game_id: string
          id: string
          move_data: NonNullable<Json>
          move_type: string
          session_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: string
          move_data?: NonNullable<Json>
          move_type: string
          session_id: string
          user_name: string
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: string
          move_data?: NonNullable<Json>
          move_type?: string
          session_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_moves_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      game_players: {
        Row: {
          game_id: string
          id: string
          joined_at: string
          player_state: Json | null
          score: number
          session_id: string
          user_color: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          game_id: string
          id?: string
          joined_at?: string
          player_state?: Json | null
          score?: number
          session_id: string
          user_color?: string
          user_name: string
        }
        Update: {
          game_id?: string
          id?: string
          joined_at?: string
          player_state?: Json | null
          score?: number
          session_id?: string
          user_color?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_players_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      game_sessions: {
        Row: {
          created_at: string
          current_turn: string | null
          game_state: Json | null
          game_type: string
          id: string
          room_id: string
          status: string
          turn_order: string[] | null
          updated_at: string
          winner_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_turn?: string | null
          game_state?: Json | null
          game_type: string
          id?: string
          room_id: string
          status?: string
          turn_order?: string[] | null
          updated_at?: string
          winner_session_id?: string | null
        }
        Update: {
          created_at?: string
          current_turn?: string | null
          game_state?: Json | null
          game_type?: string
          id?: string
          room_id?: string
          status?: string
          turn_order?: string[] | null
          updated_at?: string
          winner_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "game_sessions_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          session_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          session_id: string
          user_name: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          session_id?: string
          user_name?: string
        }
        Relationships: []
      }
      playlist_items: {
        Row: {
          added_by: string
          created_at: string
          id: string
          position: number
          room_id: string
          video_thumbnail: string | null
          video_title: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          added_by: string
          created_at?: string
          id?: string
          position?: number
          room_id: string
          video_thumbnail?: string | null
          video_title: string
          video_url: string
        }
        Update: {
          added_by?: string
          created_at?: string
          id?: string
          position?: number
          room_id?: string
          video_thumbnail?: string | null
          video_title?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlist_items_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      pomodoro_sessions: {
        Row: {
          break_duration: number
          created_at: string
          current_playlist: string
          current_track_index: number
          cycles_completed: number
          focus_duration: number
          id: string
          mode: string
          music_playing: boolean
          room_id: string
          session_id: string
          started_at: string | null
          updated_at: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          break_duration?: number
          created_at?: string
          current_playlist?: string
          current_track_index?: number
          cycles_completed?: number
          focus_duration?: number
          id?: string
          mode?: string
          music_playing?: boolean
          room_id: string
          session_id: string
          started_at?: string | null
          updated_at?: string
          user_name: string
        }
        Update: {
          break_duration?: number
          created_at?: string
          current_playlist?: string
          current_track_index?: number
          cycles_completed?: number
          focus_duration?: number
          id?: string
          mode?: string
          music_playing?: boolean
          room_id?: string
          session_id?: string
          started_at?: string | null
          updated_at?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "pomodoro_sessions_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_participants: {
        Row: {
          device_timezone: string | null
          device_tz_offset_minutes: number | null
          id: string
          is_host: boolean
          joined_at: string
          last_seen_at: string
          room_id: string
          session_id: string
          user_color: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          device_timezone?: string | null
          device_tz_offset_minutes?: number | null
          id?: string
          is_host?: boolean
          joined_at?: string
          last_seen_at?: string
          room_id: string
          session_id: string
          user_color?: string
          user_name: string
        }
        Update: {
          device_timezone?: string | null
          device_tz_offset_minutes?: number | null
          id?: string
          is_host?: boolean
          joined_at?: string
          last_seen_at?: string
          room_id?: string
          session_id?: string
          user_color?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_participants_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          code: string
          created_at: string
          current_video_title: string | null
          current_video_url: string | null
          host_id: string
          id: string
          last_sync_at: string
          max_participants: number | null
          name: string
          playback_position: number
          playback_state: string
          room_password: string | null
          room_type: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          current_video_title?: string | null
          current_video_url?: string | null
          host_id: string
          id?: string
          last_sync_at?: string
          max_participants?: number | null
          name: string
          playback_position?: number
          playback_state?: string
          room_password?: string | null
          room_type?: string
        }
        Update: {
          code?: string
          created_at?: string
          current_video_title?: string | null
          current_video_url?: string | null
          host_id?: string
          id?: string
          last_sync_at?: string
          max_participants?: number | null
          name?: string
          playback_position?: number
          playback_state?: string
          room_password?: string | null
          room_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_stale_participants: {
        Args: { p_room_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
