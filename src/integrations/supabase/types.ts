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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line1: string
          address_line2: string | null
          city: string
          created_at: string
          full_name: string
          id: string
          is_default: boolean
          label: string | null
          phone: string
          pincode: string
          state: string
          user_id: string
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          city: string
          created_at?: string
          full_name: string
          id?: string
          is_default?: boolean
          label?: string | null
          phone: string
          pincode: string
          state: string
          user_id: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          is_default?: boolean
          label?: string | null
          phone?: string
          pincode?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      counter_sale_items: {
        Row: {
          cost_price_inr: number
          created_at: string
          id: string
          line_total_inr: number
          product_name: string
          quantity: number
          sale_id: string
          unit_price_inr: number
          weight_kg: number
        }
        Insert: {
          cost_price_inr?: number
          created_at?: string
          id?: string
          line_total_inr?: number
          product_name: string
          quantity?: number
          sale_id: string
          unit_price_inr?: number
          weight_kg?: number
        }
        Update: {
          cost_price_inr?: number
          created_at?: string
          id?: string
          line_total_inr?: number
          product_name?: string
          quantity?: number
          sale_id?: string
          unit_price_inr?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "counter_sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "counter_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      counter_sales: {
        Row: {
          cost_total_inr: number
          created_at: string
          created_by: string | null
          customer_name: string
          customer_phone: string | null
          discount_inr: number
          id: string
          invoice_no: number
          notes: string | null
          payment_mode: string
          profit_inr: number
          subtotal_inr: number
          total_inr: number
        }
        Insert: {
          cost_total_inr?: number
          created_at?: string
          created_by?: string | null
          customer_name?: string
          customer_phone?: string | null
          discount_inr?: number
          id?: string
          invoice_no?: number
          notes?: string | null
          payment_mode?: string
          profit_inr?: number
          subtotal_inr?: number
          total_inr?: number
        }
        Update: {
          cost_total_inr?: number
          created_at?: string
          created_by?: string | null
          customer_name?: string
          customer_phone?: string | null
          discount_inr?: number
          id?: string
          invoice_no?: number
          notes?: string | null
          payment_mode?: string
          profit_inr?: number
          subtotal_inr?: number
          total_inr?: number
        }
        Relationships: []
      }
      guest_order_requests: {
        Row: {
          address_line1: string
          address_line2: string | null
          business_name: string | null
          city: string
          created_at: string
          email: string | null
          full_name: string
          gst_number: string | null
          id: string
          items: Json
          notes: string | null
          phone: string
          pincode: string
          shipping_inr: number
          state: string
          status: string
          subtotal_inr: number
          total_inr: number
          tracking_token_hash: string
          updated_at: string
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          business_name?: string | null
          city: string
          created_at?: string
          email?: string | null
          full_name: string
          gst_number?: string | null
          id?: string
          items: Json
          notes?: string | null
          phone: string
          pincode: string
          shipping_inr?: number
          state: string
          status?: string
          subtotal_inr: number
          total_inr: number
          tracking_token_hash: string
          updated_at?: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          business_name?: string | null
          city?: string
          created_at?: string
          email?: string | null
          full_name?: string
          gst_number?: string | null
          id?: string
          items?: Json
          notes?: string | null
          phone?: string
          pincode?: string
          shipping_inr?: number
          state?: string
          status?: string
          subtotal_inr?: number
          total_inr?: number
          tracking_token_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          business_type: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string
          requirement: string
          source: string
        }
        Insert: {
          business_type?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          phone: string
          requirement: string
          source?: string
        }
        Update: {
          business_type?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string
          requirement?: string
          source?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          payload: Json | null
          read: boolean
          title: string
          type: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          read?: boolean
          title: string
          type: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          read?: boolean
          title?: string
          type?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          line_total_inr: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price_inr: number
          weight_kg: number
        }
        Insert: {
          id?: string
          line_total_inr: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_price_inr: number
          weight_kg: number
        }
        Update: {
          id?: string
          line_total_inr?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price_inr?: number
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_line1: string
          address_line2: string | null
          city: string
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string | null
          payment_method: string
          phone: string
          pincode: string
          shipping_inr: number
          state: string
          status: string
          subtotal_inr: number
          total_inr: number
          user_id: string
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          city: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          notes?: string | null
          payment_method?: string
          phone: string
          pincode: string
          shipping_inr?: number
          state: string
          status?: string
          subtotal_inr: number
          total_inr: number
          user_id: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          city?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string | null
          payment_method?: string
          phone?: string
          pincode?: string
          shipping_inr?: number
          state?: string
          status?: string
          subtotal_inr?: number
          total_inr?: number
          user_id?: string
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          active: boolean
          created_at: string
          id: string
          label: string | null
          mrp_inr: number
          price_inr: number
          product_slug: string
          sort_order: number
          updated_at: string
          weight_kg: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string | null
          mrp_inr: number
          price_inr: number
          product_slug: string
          sort_order?: number
          updated_at?: string
          weight_kg: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string | null
          mrp_inr?: number
          price_inr?: number
          product_slug?: string
          sort_order?: number
          updated_at?: string
          weight_kg?: number
        }
        Relationships: []
      }
      product_wholesale: {
        Row: {
          product_id: string
          updated_at: string
          wholesale_price_inr: number | null
        }
        Insert: {
          product_id: string
          updated_at?: string
          wholesale_price_inr?: number | null
        }
        Update: {
          product_id?: string
          updated_at?: string
          wholesale_price_inr?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_wholesale_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          created_at: string
          description: string
          featured: boolean
          id: string
          image_last_processed_at: string | null
          image_processing_error: string | null
          image_processing_status: string
          image_url: string
          in_stock: boolean
          min_stock_threshold: number
          name: string
          original_image_url: string | null
          price_inr: number
          sku: string | null
          slug: string
          sort_order: number
          status: string
          stock_qty: number
          updated_at: string
          weight_kg: number
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          featured?: boolean
          id?: string
          image_last_processed_at?: string | null
          image_processing_error?: string | null
          image_processing_status?: string
          image_url: string
          in_stock?: boolean
          min_stock_threshold?: number
          name: string
          original_image_url?: string | null
          price_inr: number
          sku?: string | null
          slug: string
          sort_order?: number
          status?: string
          stock_qty?: number
          updated_at?: string
          weight_kg: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          image_last_processed_at?: string | null
          image_processing_error?: string | null
          image_processing_status?: string
          image_url?: string
          in_stock?: boolean
          min_stock_threshold?: number
          name?: string
          original_image_url?: string | null
          price_inr?: number
          sku?: string | null
          slug?: string
          sort_order?: number
          status?: string
          stock_qty?: number
          updated_at?: string
          weight_kg?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      stock_history: {
        Row: {
          change_qty: number
          changed_by: string | null
          created_at: string
          id: string
          new_qty: number
          product_id: string
          reason: string
        }
        Insert: {
          change_qty: number
          changed_by?: string | null
          created_at?: string
          id?: string
          new_qty: number
          product_id: string
          reason?: string
        }
        Update: {
          change_qty?: number
          changed_by?: string | null
          created_at?: string
          id?: string
          new_qty?: number
          product_id?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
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
      wishlist: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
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
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "inventory_manager"
        | "sales_manager"
        | "customer"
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
    Enums: {
      app_role: [
        "super_admin",
        "inventory_manager",
        "sales_manager",
        "customer",
      ],
    },
  },
} as const
