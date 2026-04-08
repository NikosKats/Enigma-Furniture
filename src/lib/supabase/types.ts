export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = 'customer' | 'employee' | 'admin';
export type ProductStatus = 'draft' | 'active' | 'archived';
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';
export type DiscountType = 'percentage' | 'fixed';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          role: UserRole;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
        };
        Update: {
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
        };
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string | null;
          full_name: string;
          line1: string;
          line2: string | null;
          city: string;
          state: string | null;
          postal_code: string;
          country: string;
          phone: string | null;
          is_default: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string | null;
          full_name: string;
          line1: string;
          line2?: string | null;
          city: string;
          state?: string | null;
          postal_code: string;
          country?: string;
          phone?: string | null;
          is_default?: boolean;
        };
        Update: Partial<Omit<Database['public']['Tables']['addresses']['Insert'], 'id' | 'user_id'>>;
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          parent_id: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          sort_order?: number;
          is_active?: boolean;
        };
        Update: Partial<Omit<Database['public']['Tables']['categories']['Insert'], 'id'>>;
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          short_description: string | null;
          sku: string | null;
          price: number;
          compare_at_price: number | null;
          cost_price: number | null;
          currency: string;
          category_id: string | null;
          status: ProductStatus;
          is_featured: boolean;
          weight_kg: number | null;
          dimensions_cm: Json | null;
          materials: string[] | null;
          tags: string[] | null;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          short_description?: string | null;
          sku?: string | null;
          price: number;
          compare_at_price?: number | null;
          cost_price?: number | null;
          currency?: string;
          category_id?: string | null;
          status?: ProductStatus;
          is_featured?: boolean;
          weight_kg?: number | null;
          dimensions_cm?: Json | null;
          materials?: string[] | null;
          tags?: string[] | null;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: Partial<Omit<Database['public']['Tables']['products']['Insert'], 'id'>>;
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt_text: string | null;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt_text?: string | null;
          sort_order?: number;
          is_primary?: boolean;
        };
        Update: Partial<Omit<Database['public']['Tables']['product_images']['Insert'], 'id'>>;
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          name: string;
          sku: string | null;
          price_override: number | null;
          attributes: Json;
          stock_quantity: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          name: string;
          sku?: string | null;
          price_override?: number | null;
          attributes: Json;
          stock_quantity?: number;
          is_active?: boolean;
        };
        Update: Partial<Omit<Database['public']['Tables']['product_variants']['Insert'], 'id'>>;
      };
      inventory: {
        Row: {
          id: string;
          product_id: string;
          variant_id: string | null;
          quantity: number;
          low_stock_threshold: number;
          reserved: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          variant_id?: string | null;
          quantity?: number;
          low_stock_threshold?: number;
          reserved?: number;
        };
        Update: Partial<Omit<Database['public']['Tables']['inventory']['Insert'], 'id'>>;
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          email: string;
          status: OrderStatus;
          subtotal: number;
          shipping_cost: number;
          tax: number;
          discount: number;
          total: number;
          currency: string;
          shipping_name: string;
          shipping_line1: string;
          shipping_line2: string | null;
          shipping_city: string;
          shipping_state: string | null;
          shipping_postal: string;
          shipping_country: string;
          shipping_phone: string | null;
          billing_name: string | null;
          billing_line1: string | null;
          billing_city: string | null;
          billing_postal: string | null;
          billing_country: string | null;
          payment_provider: string | null;
          payment_intent_id: string | null;
          payment_status: string | null;
          tracking_number: string | null;
          tracking_url: string | null;
          carrier: string | null;
          notes: string | null;
          customer_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          email: string;
          status?: OrderStatus;
          subtotal: number;
          shipping_cost?: number;
          tax?: number;
          discount?: number;
          total: number;
          currency?: string;
          shipping_name: string;
          shipping_line1: string;
          shipping_line2?: string | null;
          shipping_city: string;
          shipping_state?: string | null;
          shipping_postal: string;
          shipping_country: string;
          shipping_phone?: string | null;
          billing_name?: string | null;
          billing_line1?: string | null;
          billing_city?: string | null;
          billing_postal?: string | null;
          billing_country?: string | null;
          payment_provider?: string | null;
          payment_intent_id?: string | null;
          payment_status?: string | null;
          tracking_number?: string | null;
          tracking_url?: string | null;
          carrier?: string | null;
          notes?: string | null;
          customer_notes?: string | null;
        };
        Update: Partial<Omit<Database['public']['Tables']['orders']['Insert'], 'id'>>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          product_name: string;
          product_sku: string | null;
          variant_name: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          image_url: string | null;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          variant_id?: string | null;
          product_name: string;
          product_sku?: string | null;
          variant_name?: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          image_url?: string | null;
        };
        Update: Partial<Omit<Database['public']['Tables']['order_items']['Insert'], 'id'>>;
      };
      order_status_history: {
        Row: {
          id: string;
          order_id: string;
          from_status: string | null;
          to_status: string;
          changed_by: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          from_status?: string | null;
          to_status: string;
          changed_by?: string | null;
          note?: string | null;
        };
        Update: Partial<Omit<Database['public']['Tables']['order_status_history']['Insert'], 'id'>>;
      };
      carts: {
        Row: {
          id: string;
          user_id: string;
          items: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          items?: Json;
        };
        Update: {
          items?: Json;
        };
      };
      notifications: {
        Row: {
          id: string;
          type: string;
          title: string;
          message: string | null;
          data: Json | null;
          is_read: boolean;
          target_role: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: string;
          title: string;
          message?: string | null;
          data?: Json | null;
          is_read?: boolean;
          target_role?: string;
        };
        Update: {
          is_read?: boolean;
        };
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          rating: number;
          title: string | null;
          body: string | null;
          is_approved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          rating: number;
          title?: string | null;
          body?: string | null;
          is_approved?: boolean;
        };
        Update: {
          rating?: number;
          title?: string | null;
          body?: string | null;
          is_approved?: boolean;
        };
      };
      discount_codes: {
        Row: {
          id: string;
          code: string;
          type: DiscountType;
          value: number;
          min_order_value: number | null;
          max_uses: number | null;
          used_count: number;
          starts_at: string | null;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          type: DiscountType;
          value: number;
          min_order_value?: number | null;
          max_uses?: number | null;
          used_count?: number;
          starts_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
        };
        Update: Partial<Omit<Database['public']['Tables']['discount_codes']['Insert'], 'id'>>;
      };
    };
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      product_status: ProductStatus;
      order_status: OrderStatus;
      discount_type: DiscountType;
    };
  };
}
