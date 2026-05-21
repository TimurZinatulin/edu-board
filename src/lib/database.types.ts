export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      board_items: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          x: number;
          y: number;
          width: number;
          height: number;
          text: string;
          accent: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: string;
          x: number;
          y: number;
          width: number;
          height: number;
          text: string;
          accent: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          kind?: string;
          x?: number;
          y?: number;
          width?: number;
          height?: number;
          text?: string;
          accent?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
