export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          shop_name: string | null;
          phone: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          shop_name?: string | null;
          phone?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          shop_name?: string | null;
          phone?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };

      customers: {
        Row: {
          id: string;
          password_hash: string | null;
          password_encrypted: string | null;
          login_enabled: boolean;
          owner_id: string;
          name: string;
          phone: string | null;
          address: string | null;
          notes: string | null;
          statement_token: string;
          is_active: boolean | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          password_hash?: string | null;
          password_encrypted?: string | null;
          login_enabled?: boolean;
          owner_id: string;
          name: string;
          phone?: string | null;
          address?: string | null;
          notes?: string | null;
          statement_token?: string;
          is_active?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          password_hash?: string | null;
          password_encrypted?: string | null;
          login_enabled?: boolean;
          owner_id?: string;
          name?: string;
          phone?: string | null;
          address?: string | null;
          notes?: string | null;
          statement_token?: string;
          is_active?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'customers_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };

      purchases: {
        Row: {
          id: string;
          owner_id: string;
          customer_id: string;
          item_name: string;
          quantity: number | null;
          unit: string | null;
          total_amount: number;
          notes: string | null;
          purchase_date: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          owner_id: string;
          customer_id: string;
          item_name: string;
          quantity?: number | null;
          unit?: string | null;
          total_amount: number;
          notes?: string | null;
          purchase_date?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          owner_id?: string;
          customer_id?: string;
          item_name?: string;
          quantity?: number | null;
          unit?: string | null;
          total_amount?: number;
          notes?: string | null;
          purchase_date?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'purchases_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'purchases_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };

      payments: {
        Row: {
          id: string;
          owner_id: string;
          customer_id: string;
          amount: number;
          payment_method: string | null;
          notes: string | null;
          payment_date: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          owner_id: string;
          customer_id: string;
          amount: number;
          payment_method?: string | null;
          notes?: string | null;
          payment_date?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          owner_id?: string;
          customer_id?: string;
          amount?: number;
          payment_method?: string | null;
          notes?: string | null;
          payment_date?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'payments_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'payments_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      payment_requests: {
        Row: {
          id: string;
          owner_id: string;
          customer_id: string;
          amount: number;
          transfer_method: string;
          receipt_path: string;
          customer_notes: string | null;
          status: 'pending' | 'approved' | 'rejected';
          owner_notes: string | null;
          created_at: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
        };

        Insert: {
          id?: string;
          owner_id: string;
          customer_id: string;
          amount: number;
          transfer_method?: string;
          receipt_path: string;
          customer_notes?: string | null;
          status?: 'pending' | 'approved' | 'rejected';
          owner_notes?: string | null;
          created_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };

        Update: {
          id?: string;
          owner_id?: string;
          customer_id?: string;
          amount?: number;
          transfer_method?: string;
          receipt_path?: string;
          customer_notes?: string | null;
          status?: 'pending' | 'approved' | 'rejected';
          owner_notes?: string | null;
          created_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };

        Relationships: [
          {
            foreignKeyName: 'payment_requests_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'payment_requests_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'payment_requests_reviewed_by_fkey';
            columns: ['reviewed_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      activity_logs: {
        Row: {
          id: number;
          owner_id: string;
          customer_id: string | null;
          action_type: string;
          description: string;
          created_at: string | null;
        };
        Insert: {
          id?: never;
          owner_id: string;
          customer_id?: string | null;
          action_type: string;
          description: string;
          created_at?: string | null;
        };
        Update: {
          id?: never;
          owner_id?: string;
          customer_id?: string | null;
          action_type?: string;
          description?: string;
          created_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'activity_logs_customer_id_fkey';
            columns: ['customer_id'];
            isOneToOne: false;
            referencedRelation: 'customers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'activity_logs_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };

    Views: {
      customer_balances: {
        Row: {
          id: string | null;
          owner_id: string | null;
          name: string | null;
          phone: string | null;
          address: string | null;
          statement_token: string | null;
          total_purchases: number | null;
          total_payments: number | null;
          remaining_balance: number | null;
        };
        Relationships: [];
      };
    };

    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];

export type Customer = Database['public']['Tables']['customers']['Row'];

export type Purchase = Database['public']['Tables']['purchases']['Row'];

export type Payment = Database['public']['Tables']['payments']['Row'];

export type ActivityLog = Database['public']['Tables']['activity_logs']['Row'];

export type CustomerBalance =
  Database['public']['Views']['customer_balances']['Row'];

export type ActionResult = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  customerId?: string;
  generatedPassword?: string;
};

export type PaymentRequest =
  Database['public']['Tables']['payment_requests']['Row'];

export type PaymentRequestStatus = PaymentRequest['status'];
