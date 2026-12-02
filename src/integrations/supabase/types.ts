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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      about_gallery_photos: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      addresses: {
        Row: {
          alternate_phone: string | null
          city: string | null
          created_at: string
          id: string
          is_default: boolean
          landmark: string | null
          line1: string | null
          name: string | null
          phone: string | null
          pincode: string | null
          profile_id: string
          state: string | null
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          city?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          landmark?: string | null
          line1?: string | null
          name?: string | null
          phone?: string | null
          pincode?: string | null
          profile_id: string
          state?: string | null
        }
        Update: {
          alternate_phone?: string | null
          city?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          landmark?: string | null
          line1?: string | null
          name?: string | null
          phone?: string | null
          pincode?: string | null
          profile_id?: string
          state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "addresses_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          diff: Json | null
          entity: string | null
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          diff?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          diff?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      auth_attempts: {
        Row: {
          created_at: string
          id: string
          identifier: string
          kind: string
          ok: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          identifier: string
          kind?: string
          ok?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          identifier?: string
          kind?: string
          ok?: boolean
        }
        Relationships: []
      }
      booking_events: {
        Row: {
          booking_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          status: Database["public"]["Enums"]["booking_status"]
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          status: Database["public"]["Enums"]["booking_status"]
        }
        Update: {
          booking_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "vehicle_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_receipts: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          id: string
          method: string
          note: string | null
          payer_type: string
          received_on: string
          recorded_by: string
          recorded_by_name: string
          reference: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          id?: string
          method: string
          note?: string | null
          payer_type: string
          received_on?: string
          recorded_by: string
          recorded_by_name: string
          reference?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          id?: string
          method?: string
          note?: string | null
          payer_type?: string
          received_on?: string
          recorded_by?: string
          recorded_by_name?: string
          reference?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_receipts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "vehicle_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          blurb: string | null
          created_at: string
          icon: string | null
          id: string
          image_url: string | null
          name: string
          name_bn: string | null
          name_hi: string | null
          ordering_mode: Database["public"]["Enums"]["ordering_mode"] | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          blurb?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image_url?: string | null
          name: string
          name_bn?: string | null
          name_hi?: string | null
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"] | null
          slug: string
          sort_order?: number
        }
        Update: {
          blurb?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image_url?: string | null
          name?: string
          name_bn?: string | null
          name_hi?: string | null
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"] | null
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      counter_sale_payments: {
        Row: {
          amount: number
          cleared_on: string | null
          created_at: string
          id: string
          linked_ledger_id: string | null
          method: string
          note: string | null
          order_id: string
          received_on: string
          recorded_by: string
          recorded_by_email: string | null
          recorded_by_name: string
          reference: string | null
          status: string
          vendor_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          cleared_on?: string | null
          created_at?: string
          id?: string
          linked_ledger_id?: string | null
          method: string
          note?: string | null
          order_id: string
          received_on?: string
          recorded_by: string
          recorded_by_email?: string | null
          recorded_by_name: string
          reference?: string | null
          status?: string
          vendor_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          cleared_on?: string | null
          created_at?: string
          id?: string
          linked_ledger_id?: string | null
          method?: string
          note?: string | null
          order_id?: string
          received_on?: string
          recorded_by?: string
          recorded_by_email?: string | null
          recorded_by_name?: string
          reference?: string | null
          status?: string
          vendor_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "counter_sale_payments_linked_ledger_id_fkey"
            columns: ["linked_ledger_id"]
            isOneToOne: false
            referencedRelation: "trade_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "counter_sale_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "counter_sale_payments_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "qr_vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      counter_sales: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string
          created_by_email: string | null
          created_by_name: string
          invoice_kind: string
          note: string | null
          order_id: string
          price_override_reason: string | null
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by: string
          created_by_email?: string | null
          created_by_name: string
          invoice_kind: string
          note?: string | null
          order_id: string
          price_override_reason?: string | null
          profile_id: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string
          created_by_email?: string | null
          created_by_name?: string
          invoice_kind?: string
          note?: string | null
          order_id?: string
          price_override_reason?: string | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "counter_sales_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "counter_sales_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          max_discount: number | null
          min_order: number
          starts_at: string | null
          times_used: number
          type: Database["public"]["Enums"]["coupon_type"]
          usage_limit: number | null
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_order?: number
          starts_at?: string | null
          times_used?: number
          type: Database["public"]["Enums"]["coupon_type"]
          usage_limit?: number | null
          value: number
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_discount?: number | null
          min_order?: number
          starts_at?: string | null
          times_used?: number
          type?: Database["public"]["Enums"]["coupon_type"]
          usage_limit?: number | null
          value?: number
        }
        Relationships: []
      }
      daily_summaries: {
        Row: {
          body: string | null
          day: string
          low_stock: number
          orders: number
          revenue: number
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          day: string
          low_stock?: number
          orders?: number
          revenue?: number
          sent_at?: string
        }
        Update: {
          body?: string | null
          day?: string
          low_stock?: number
          orders?: number
          revenue?: number
          sent_at?: string
        }
        Relationships: []
      }
      error_log: {
        Row: {
          created_at: string
          id: string
          message: string
          source: string
          stack: string | null
          url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          source?: string
          stack?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          source?: string
          stack?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      exchange_valuations: {
        Row: {
          condition: string | null
          created_at: string
          current_brand: string | null
          current_model: string | null
          handled_by: string | null
          id: string
          km_run: number | null
          name: string
          note: string | null
          phone: string
          photo_url: string | null
          product_id: string | null
          quoted_value: number | null
          status: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          condition?: string | null
          created_at?: string
          current_brand?: string | null
          current_model?: string | null
          handled_by?: string | null
          id?: string
          km_run?: number | null
          name: string
          note?: string | null
          phone: string
          photo_url?: string | null
          product_id?: string | null
          quoted_value?: number | null
          status?: string
          year?: number | null
        }
        Update: {
          condition?: string | null
          created_at?: string
          current_brand?: string | null
          current_model?: string | null
          handled_by?: string | null
          id?: string
          km_run?: number | null
          name?: string
          note?: string | null
          phone?: string
          photo_url?: string | null
          product_id?: string | null
          quoted_value?: number | null
          status?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "exchange_valuations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_enquiries: {
        Row: {
          alternate_phone: string | null
          created_at: string
          down_payment: number | null
          employment: string | null
          handled_by: string | null
          id: string
          monthly_income: number | null
          name: string
          note: string | null
          phone: string
          product_id: string | null
          status: string
          tenure_months: number | null
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          created_at?: string
          down_payment?: number | null
          employment?: string | null
          handled_by?: string | null
          id?: string
          monthly_income?: number | null
          name: string
          note?: string | null
          phone: string
          product_id?: string | null
          status?: string
          tenure_months?: number | null
        }
        Update: {
          alternate_phone?: string | null
          created_at?: string
          down_payment?: number | null
          employment?: string | null
          handled_by?: string | null
          id?: string
          monthly_income?: number | null
          name?: string
          note?: string | null
          phone?: string
          product_id?: string | null
          status?: string
          tenure_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_enquiries_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      health_alerts: {
        Row: {
          created_at: string
          detail: string
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string
          id?: string
          kind: string
        }
        Update: {
          created_at?: string
          detail?: string
          id?: string
          kind?: string
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          button_href: string | null
          button_label: string | null
          created_at: string
          heading: string
          id: string
          image_url: string | null
          is_active: boolean
          sort_order: number
          subline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_href?: string | null
          button_label?: string | null
          created_at?: string
          heading: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          subline?: string | null
          updated_at?: string
        }
        Update: {
          button_href?: string | null
          button_label?: string | null
          created_at?: string
          heading?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          subline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          channel: string
          created_at: string
          error: string | null
          id: string
          kind: string
          order_id: string | null
          provider_message_id: string | null
          recipient: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          channel: string
          created_at?: string
          error?: string | null
          id?: string
          kind: string
          order_id?: string | null
          provider_message_id?: string | null
          recipient: string
          status?: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          channel?: string
          created_at?: string
          error?: string | null
          id?: string
          kind?: string
          order_id?: string | null
          provider_message_id?: string | null
          recipient?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id: string
          status: Database["public"]["Enums"]["order_status"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          order_id?: string
          status?: Database["public"]["Enums"]["order_status"]
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          image_snapshot: string | null
          name_snapshot: string
          order_id: string
          price_snapshot: number | null
          product_id: string | null
          qty: number
          stock_deducted: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          image_snapshot?: string | null
          name_snapshot: string
          order_id: string
          price_snapshot?: number | null
          product_id?: string | null
          qty?: number
          stock_deducted?: number | null
        }
        Update: {
          id?: string
          image_snapshot?: string | null
          name_snapshot?: string
          order_id?: string
          price_snapshot?: number | null
          product_id?: string | null
          qty?: number
          stock_deducted?: number | null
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
      order_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          details: string | null
          id: string
          kind: string
          order_id: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          details?: string | null
          id?: string
          kind: string
          order_id: string
          reason: string
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          details?: string | null
          id?: string
          kind?: string
          order_id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: NonNullable<Json>
          alternate_phone: string | null
          cancel_reason: string | null
          contact_phone: string | null
          courier_name: string | null
          credit_due_date: string | null
          discount: number
          gst_included: boolean
          gst_rate: number
          gstin: string | null
          human_id: string
          id: string
          lr_number: string | null
          needs_payment_review: boolean
          payment_method: string | null
          payment_provider: string | null
          payment_review_note: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          placed_at: string
          price_tier: Database["public"]["Enums"]["price_tier"]
          profile_id: string | null
          provider_order_id: string | null
          provider_payment_id: string | null
          public_token: string
          refunded_total: number
          return_reason: string | null
          shipped_at: string | null
          shipping_fee: number
          shipping_method: string | null
          status: Database["public"]["Enums"]["order_status"]
          stock_released: boolean
          subtotal: number
          tax_amount: number
          total: number
          tracking_number: string | null
          tracking_url: string | null
          transport_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: NonNullable<Json>
          alternate_phone?: string | null
          cancel_reason?: string | null
          contact_phone?: string | null
          courier_name?: string | null
          credit_due_date?: string | null
          discount?: number
          gst_included?: boolean
          gst_rate?: number
          gstin?: string | null
          human_id: string
          id?: string
          lr_number?: string | null
          needs_payment_review?: boolean
          payment_method?: string | null
          payment_provider?: string | null
          payment_review_note?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          placed_at?: string
          price_tier?: Database["public"]["Enums"]["price_tier"]
          profile_id?: string | null
          provider_order_id?: string | null
          provider_payment_id?: string | null
          public_token?: string
          refunded_total?: number
          return_reason?: string | null
          shipped_at?: string | null
          shipping_fee?: number
          shipping_method?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stock_released?: boolean
          subtotal?: number
          tax_amount?: number
          total?: number
          tracking_number?: string | null
          tracking_url?: string | null
          transport_name?: string | null
          updated_at?: string
        }
        Update: {
          address?: NonNullable<Json>
          alternate_phone?: string | null
          cancel_reason?: string | null
          contact_phone?: string | null
          courier_name?: string | null
          credit_due_date?: string | null
          discount?: number
          gst_included?: boolean
          gst_rate?: number
          gstin?: string | null
          human_id?: string
          id?: string
          lr_number?: string | null
          needs_payment_review?: boolean
          payment_method?: string | null
          payment_provider?: string | null
          payment_review_note?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          placed_at?: string
          price_tier?: Database["public"]["Enums"]["price_tier"]
          profile_id?: string | null
          provider_order_id?: string | null
          provider_payment_id?: string | null
          public_token?: string
          refunded_total?: number
          return_reason?: string | null
          shipped_at?: string | null
          shipping_fee?: number
          shipping_method?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          stock_released?: boolean
          subtotal?: number
          tax_amount?: number
          total?: number
          tracking_number?: string | null
          tracking_url?: string | null
          transport_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_contacts: {
        Row: {
          created_at: string
          id: string
          link_url: string | null
          list_id: string
          message: string
          name: string | null
          phone: string
          sent_at: string | null
          sent_by: string | null
          skip_reason: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link_url?: string | null
          list_id: string
          message: string
          name?: string | null
          phone: string
          sent_at?: string | null
          sent_by?: string | null
          skip_reason?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          link_url?: string | null
          list_id?: string
          message?: string
          name?: string | null
          phone?: string
          sent_at?: string | null
          sent_by?: string | null
          skip_reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_contacts_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "outreach_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_lists: {
        Row: {
          created_at: string
          id: string
          name: string
          total: number
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          total?: number
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          total?: number
          uploaded_by?: string | null
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          booking_id: string | null
          created_at: string
          event_id: string
          event_type: string | null
          id: string
          order_id: string | null
          payload: NonNullable<Json>
          provider: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          event_id: string
          event_type?: string | null
          id?: string
          order_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          event_id?: string
          event_type?: string | null
          id?: string
          order_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "vehicle_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      price_tiers: {
        Row: {
          created_at: string
          id: string
          min_qty: number
          price: number
          product_id: string
          tier: Database["public"]["Enums"]["price_tier"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          min_qty?: number
          price: number
          product_id: string
          tier: Database["public"]["Enums"]["price_tier"]
        }
        Update: {
          created_at?: string
          id?: string
          min_qty?: number
          price?: number
          product_id?: string
          tier?: Database["public"]["Enums"]["price_tier"]
        }
        Relationships: [
          {
            foreignKeyName: "price_tiers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_brands: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_compatibility: {
        Row: {
          id: string
          product_id: string
          variant: string | null
          vehicle_model: string
          year_from: number | null
          year_to: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_id: string
          variant?: string | null
          vehicle_model: string
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          id?: string
          product_id?: string
          variant?: string | null
          vehicle_model?: string
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_compatibility_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_enquiries: {
        Row: {
          alternate_phone: string | null
          alternative_product_id: string | null
          created_at: string
          expected_date: string | null
          handled_by: string | null
          id: string
          name: string
          note: string | null
          phone: string
          photo_url: string | null
          product_id: string | null
          product_name: string | null
          qty: number
          quote_expires_at: string | null
          quote_token: string | null
          quoted_price: number | null
          replied_at: string | null
          reply: string | null
          source: string
          status: string
          vehicle: string | null
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          alternative_product_id?: string | null
          created_at?: string
          expected_date?: string | null
          handled_by?: string | null
          id?: string
          name: string
          note?: string | null
          phone: string
          photo_url?: string | null
          product_id?: string | null
          product_name?: string | null
          qty?: number
          quote_expires_at?: string | null
          quote_token?: string | null
          quoted_price?: number | null
          replied_at?: string | null
          reply?: string | null
          source?: string
          status?: string
          vehicle?: string | null
        }
        Update: {
          alternate_phone?: string | null
          alternative_product_id?: string | null
          created_at?: string
          expected_date?: string | null
          handled_by?: string | null
          id?: string
          name?: string
          note?: string | null
          phone?: string
          photo_url?: string | null
          product_id?: string | null
          product_name?: string | null
          qty?: number
          quote_expires_at?: string | null
          quote_token?: string | null
          quoted_price?: number | null
          replied_at?: string | null
          reply?: string | null
          source?: string
          status?: string
          vehicle?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_enquiries_alternative_product_id_fkey"
            columns: ["alternative_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_enquiries_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt: string | null
          id: string
          product_id: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          id?: string
          product_id: string
          sort_order?: number
          url: string
        }
        Update: {
          alt?: string | null
          id?: string
          product_id?: string
          sort_order?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          ah: string | null
          box_contents: string | null
          brand: string | null
          category_id: string | null
          created_at: string
          description: string | null
          dimensions: string | null
          hsn_code: string | null
          id: string
          is_active: boolean
          min_order_qty: number
          model: string | null
          mrp: number | null
          name: string
          order_multiple: number
          ordering_mode: Database["public"]["Enums"]["ordering_mode"] | null
          price: number | null
          product_kind: Database["public"]["Enums"]["product_kind"]
          rack_location: string | null
          reorder_threshold: number | null
          shipping_info: string | null
          sku: string
          slug: string
          specs: NonNullable<Json>
          status: Database["public"]["Enums"]["product_status"]
          stock: number
          subcategory: string | null
          trade_only: boolean
          updated_at: string
          voltage: string | null
          warranty: string | null
          wattage: string | null
          weight: string | null
        }
        ComputedFields: never
        Insert: {
          ah?: string | null
          box_contents?: string | null
          brand?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          dimensions?: string | null
          hsn_code?: string | null
          id?: string
          is_active?: boolean
          min_order_qty?: number
          model?: string | null
          mrp?: number | null
          name: string
          order_multiple?: number
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"] | null
          price?: number | null
          product_kind?: Database["public"]["Enums"]["product_kind"]
          rack_location?: string | null
          reorder_threshold?: number | null
          shipping_info?: string | null
          sku: string
          slug: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          subcategory?: string | null
          trade_only?: boolean
          updated_at?: string
          voltage?: string | null
          warranty?: string | null
          wattage?: string | null
          weight?: string | null
        }
        Update: {
          ah?: string | null
          box_contents?: string | null
          brand?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          dimensions?: string | null
          hsn_code?: string | null
          id?: string
          is_active?: boolean
          min_order_qty?: number
          model?: string | null
          mrp?: number | null
          name?: string
          order_multiple?: number
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"] | null
          price?: number | null
          product_kind?: Database["public"]["Enums"]["product_kind"]
          rack_location?: string | null
          reorder_threshold?: number | null
          shipping_info?: string | null
          sku?: string
          slug?: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          subcategory?: string | null
          trade_only?: boolean
          updated_at?: string
          voltage?: string | null
          warranty?: string | null
          wattage?: string | null
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          business_name: string | null
          created_at: string
          credit_limit: number
          customer_type: Database["public"]["Enums"]["customer_type"]
          email: string | null
          full_name: string | null
          id: string
          payment_terms_days: number
          phone: string | null
          price_tier: Database["public"]["Enums"]["price_tier"]
          trade_approved_at: string | null
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          created_at?: string
          credit_limit?: number
          customer_type?: Database["public"]["Enums"]["customer_type"]
          email?: string | null
          full_name?: string | null
          id: string
          payment_terms_days?: number
          phone?: string | null
          price_tier?: Database["public"]["Enums"]["price_tier"]
          trade_approved_at?: string | null
        }
        Update: {
          business_name?: string | null
          created_at?: string
          credit_limit?: number
          customer_type?: Database["public"]["Enums"]["customer_type"]
          email?: string | null
          full_name?: string | null
          id?: string
          payment_terms_days?: number
          phone?: string | null
          price_tier?: Database["public"]["Enums"]["price_tier"]
          trade_approved_at?: string | null
        }
        Relationships: []
      }
      qr_vendors: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          qr_image_path: string | null
          updated_at: string
          upi_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          qr_image_path?: string | null
          updated_at?: string
          upi_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          qr_image_path?: string | null
          updated_at?: string
          upi_id?: string | null
        }
        Relationships: []
      }
      quote_request_items: {
        Row: {
          created_at: string
          id: string
          line_note: string | null
          name_snapshot: string
          product_id: string | null
          qty: number
          quote_request_id: string
          sku_snapshot: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          line_note?: string | null
          name_snapshot: string
          product_id?: string | null
          qty: number
          quote_request_id: string
          sku_snapshot?: string | null
          unit_price?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          line_note?: string | null
          name_snapshot?: string
          product_id?: string | null
          qty?: number
          quote_request_id?: string
          sku_snapshot?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_request_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_request_items_quote_request_id_fkey"
            columns: ["quote_request_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_requests: {
        Row: {
          created_at: string
          customer_note: string | null
          decision_note: string | null
          expires_at: string | null
          gst_included: boolean
          gst_rate: number | null
          human_id: string
          id: string
          priced_at: string | null
          priced_by: string | null
          profile_id: string
          staff_note: string | null
          status: string
          supersedes_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_note?: string | null
          decision_note?: string | null
          expires_at?: string | null
          gst_included?: boolean
          gst_rate?: number | null
          human_id: string
          id?: string
          priced_at?: string | null
          priced_by?: string | null
          profile_id: string
          staff_note?: string | null
          status?: string
          supersedes_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_note?: string | null
          decision_note?: string | null
          expires_at?: string | null
          gst_included?: boolean
          gst_rate?: number | null
          human_id?: string
          id?: string
          priced_at?: string | null
          priced_by?: string | null
          profile_id?: string
          staff_note?: string | null
          status?: string
          supersedes_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_requests_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "quote_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          idempotency_key: string | null
          method: string
          note: string | null
          order_id: string
          provider_payment_id: string | null
          provider_refund_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          idempotency_key?: string | null
          method?: string
          note?: string | null
          order_id: string
          provider_payment_id?: string | null
          provider_refund_id?: string | null
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          idempotency_key?: string | null
          method?: string
          note?: string | null
          order_id?: string
          provider_payment_id?: string | null
          provider_refund_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_verified_purchase: boolean
          photos: string[]
          product_id: string
          profile_id: string | null
          rating: number
          staff_replied_at: string | null
          staff_reply: string | null
          status: Database["public"]["Enums"]["review_status"]
          title: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_verified_purchase?: boolean
          photos?: string[]
          product_id: string
          profile_id?: string | null
          rating: number
          staff_replied_at?: string | null
          staff_reply?: string | null
          status?: Database["public"]["Enums"]["review_status"]
          title?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_verified_purchase?: boolean
          photos?: string[]
          product_id?: string
          profile_id?: string | null
          rating?: number
          staff_replied_at?: string | null
          staff_reply?: string | null
          status?: Database["public"]["Enums"]["review_status"]
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      search_misses: {
        Row: {
          hits: number
          last_at: string
          term: string
        }
        ComputedFields: never
        Insert: {
          hits?: number
          last_at?: string
          term: string
        }
        Update: {
          hits?: number
          last_at?: string
          term?: string
        }
        Relationships: []
      }
      service_bookings: {
        Row: {
          alternate_phone: string | null
          created_at: string
          handled_by: string | null
          id: string
          issue: string | null
          name: string
          note: string | null
          phone: string
          preferred_date: string | null
          product_id: string | null
          registration_id: string | null
          slot: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          created_at?: string
          handled_by?: string | null
          id?: string
          issue?: string | null
          name: string
          note?: string | null
          phone: string
          preferred_date?: string | null
          product_id?: string | null
          registration_id?: string | null
          slot?: string | null
          status?: string
        }
        Update: {
          alternate_phone?: string | null
          created_at?: string
          handled_by?: string | null
          id?: string
          issue?: string | null
          name?: string
          note?: string | null
          phone?: string
          preferred_date?: string | null
          product_id?: string | null
          registration_id?: string | null
          slot?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_bookings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "vehicle_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      service_records: {
        Row: {
          cost: number | null
          created_at: string
          created_by: string | null
          id: string
          next_due_on: string | null
          odometer: number | null
          performed_on: string
          registration_id: string
          work_done: string
        }
        ComputedFields: never
        Insert: {
          cost?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          next_due_on?: string | null
          odometer?: number | null
          performed_on?: string
          registration_id: string
          work_done: string
        }
        Update: {
          cost?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          next_due_on?: string | null
          odometer?: number | null
          performed_on?: string
          registration_id?: string
          work_done?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_records_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "vehicle_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      service_schedule: {
        Row: {
          completed_at: string | null
          created_at: string
          due_km: number | null
          due_on: string
          id: string
          label: string
          note: string | null
          registration_id: string
          reminded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_km?: number | null
          due_on: string
          id?: string
          label: string
          note?: string | null
          registration_id: string
          reminded_at?: string | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_km?: number | null
          due_on?: string
          id?: string
          label?: string
          note?: string | null
          registration_id?: string
          reminded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_schedule_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "vehicle_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_settings: {
        Row: {
          billing_address: string | null
          browse_banner: string | null
          cod_enabled: boolean
          cod_limit: number
          cod_min_order_value: number
          cod_pincodes: string[]
          default_hsn: string
          grievance_officer_email: string | null
          grievance_officer_name: string | null
          grievance_officer_phone: string | null
          gst_enabled: boolean
          gst_rate: number
          gstin: string | null
          id: boolean
          legal_name: string | null
          low_stock_threshold: number
          min_order_value: number
          notify_enabled: boolean
          ordering_mode: Database["public"]["Enums"]["ordering_mode"]
          owner_email: string | null
          owner_whatsapp: string
          policy_updated_at: string | null
          prices_include_gst: boolean
          scooters_live: boolean
          show_showroom_section: boolean
          support_email: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_address?: string | null
          browse_banner?: string | null
          cod_enabled?: boolean
          cod_limit?: number
          cod_min_order_value?: number
          cod_pincodes?: string[]
          default_hsn?: string
          grievance_officer_email?: string | null
          grievance_officer_name?: string | null
          grievance_officer_phone?: string | null
          gst_enabled?: boolean
          gst_rate?: number
          gstin?: string | null
          id?: boolean
          legal_name?: string | null
          low_stock_threshold?: number
          min_order_value?: number
          notify_enabled?: boolean
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"]
          owner_email?: string | null
          owner_whatsapp?: string
          policy_updated_at?: string | null
          prices_include_gst?: boolean
          scooters_live?: boolean
          show_showroom_section?: boolean
          support_email?: string | null
          updated_at?: string
        }
        Update: {
          billing_address?: string | null
          browse_banner?: string | null
          cod_enabled?: boolean
          cod_limit?: number
          cod_min_order_value?: number
          cod_pincodes?: string[]
          default_hsn?: string
          grievance_officer_email?: string | null
          grievance_officer_name?: string | null
          grievance_officer_phone?: string | null
          gst_enabled?: boolean
          gst_rate?: number
          gstin?: string | null
          id?: boolean
          legal_name?: string | null
          low_stock_threshold?: number
          min_order_value?: number
          notify_enabled?: boolean
          ordering_mode?: Database["public"]["Enums"]["ordering_mode"]
          owner_email?: string | null
          owner_whatsapp?: string
          policy_updated_at?: string | null
          prices_include_gst?: boolean
          scooters_live?: boolean
          show_showroom_section?: boolean
          support_email?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          role: Database["public"]["Enums"]["staff_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          role: Database["public"]["Enums"]["staff_role"]
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          role?: Database["public"]["Enums"]["staff_role"]
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_alerts: {
        Row: {
          channel: string
          contact: string
          created_at: string
          id: string
          notified_at: string | null
          product_id: string
          profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string
          contact: string
          created_at?: string
          id?: string
          notified_at?: string | null
          product_id: string
          profile_id?: string | null
        }
        Update: {
          channel?: string
          contact?: string
          created_at?: string
          id?: string
          notified_at?: string | null
          product_id?: string
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_alerts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_ledger: {
        Row: {
          amount: number
          bill_number: string | null
          category: Database["public"]["Enums"]["supplier_category"]
          created_at: string
          created_by: string | null
          created_by_email: string | null
          created_by_name: string | null
          due_date: string | null
          entry_date: string
          id: string
          kind: Database["public"]["Enums"]["supplier_entry_kind"]
          method: Database["public"]["Enums"]["supplier_pay_method"] | null
          note: string | null
          reference: string | null
          settled: boolean
          supplier_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          bill_number?: string | null
          category?: Database["public"]["Enums"]["supplier_category"]
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          created_by_name?: string | null
          due_date?: string | null
          entry_date?: string
          id?: string
          kind: Database["public"]["Enums"]["supplier_entry_kind"]
          method?: Database["public"]["Enums"]["supplier_pay_method"] | null
          note?: string | null
          reference?: string | null
          settled?: boolean
          supplier_id: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          bill_number?: string | null
          category?: Database["public"]["Enums"]["supplier_category"]
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          created_by_name?: string | null
          due_date?: string | null
          entry_date?: string
          id?: string
          kind?: Database["public"]["Enums"]["supplier_entry_kind"]
          method?: Database["public"]["Enums"]["supplier_pay_method"] | null
          note?: string | null
          reference?: string | null
          settled?: boolean
          supplier_id?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_ledger_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          active: boolean
          address: string | null
          created_at: string
          gstin: string | null
          id: string
          name: string
          note: string | null
          opening_balance: number
          payment_terms_days: number
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          created_at?: string
          gstin?: string | null
          id?: string
          name: string
          note?: string | null
          opening_balance?: number
          payment_terms_days?: number
          phone?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string | null
          created_at?: string
          gstin?: string | null
          id?: string
          name?: string
          note?: string | null
          opening_balance?: number
          payment_terms_days?: number
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      test_ride_requests: {
        Row: {
          alternate_phone: string | null
          created_at: string
          handled_by: string | null
          id: string
          name: string
          note: string | null
          phone: string
          preferred_date: string | null
          product_id: string | null
          slot: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          created_at?: string
          handled_by?: string | null
          id?: string
          name: string
          note?: string | null
          phone: string
          preferred_date?: string | null
          product_id?: string | null
          slot?: string | null
          status?: string
        }
        Update: {
          alternate_phone?: string | null
          created_at?: string
          handled_by?: string | null
          id?: string
          name?: string
          note?: string | null
          phone?: string
          preferred_date?: string | null
          product_id?: string | null
          slot?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_ride_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_applications: {
        Row: {
          address_proof_path: string | null
          alternate_phone: string | null
          brands: string[]
          business_name: string
          business_type: string | null
          contact_person: string
          created_at: string
          decided_at: string | null
          decision_note: string | null
          gst_certificate_path: string | null
          gstin: string | null
          id: string
          monthly_volume: string | null
          pan: string | null
          pan_card_path: string | null
          part_categories: string[]
          phone: string
          profile_id: string
          requested_tier: Database["public"]["Enums"]["price_tier"]
          reviewer: string | null
          shop_address: string
          shop_photo_path: string | null
          staff_count: string | null
          status: Database["public"]["Enums"]["trade_application_status"]
          trade_licence_path: string | null
          updated_at: string
          years_in_business: string | null
        }
        ComputedFields: never
        Insert: {
          address_proof_path?: string | null
          alternate_phone?: string | null
          brands?: string[]
          business_name: string
          business_type?: string | null
          contact_person: string
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          gst_certificate_path?: string | null
          gstin?: string | null
          id?: string
          monthly_volume?: string | null
          pan?: string | null
          pan_card_path?: string | null
          part_categories?: string[]
          phone: string
          profile_id: string
          requested_tier?: Database["public"]["Enums"]["price_tier"]
          reviewer?: string | null
          shop_address: string
          shop_photo_path?: string | null
          staff_count?: string | null
          status?: Database["public"]["Enums"]["trade_application_status"]
          trade_licence_path?: string | null
          updated_at?: string
          years_in_business?: string | null
        }
        Update: {
          address_proof_path?: string | null
          alternate_phone?: string | null
          brands?: string[]
          business_name?: string
          business_type?: string | null
          contact_person?: string
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          gst_certificate_path?: string | null
          gstin?: string | null
          id?: string
          monthly_volume?: string | null
          pan?: string | null
          pan_card_path?: string | null
          part_categories?: string[]
          phone?: string
          profile_id?: string
          requested_tier?: Database["public"]["Enums"]["price_tier"]
          reviewer?: string | null
          shop_address?: string
          shop_photo_path?: string | null
          staff_count?: string | null
          status?: Database["public"]["Enums"]["trade_application_status"]
          trade_licence_path?: string | null
          updated_at?: string
          years_in_business?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trade_applications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_doc_checks: {
        Row: {
          checked_at: string
          extracted: NonNullable<Json>
          field: string
          id: string
          issues: string[]
          path: string
          profile_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          extracted?: NonNullable<Json>
          field: string
          id?: string
          issues?: string[]
          path: string
          profile_id: string
          status: string
        }
        Update: {
          checked_at?: string
          extracted?: NonNullable<Json>
          field?: string
          id?: string
          issues?: string[]
          path?: string
          profile_id?: string
          status?: string
        }
        Relationships: []
      }
      trade_internal_notes: {
        Row: {
          application_id: string
          author_id: string | null
          author_name: string
          body: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          author_id?: string | null
          author_name?: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          application_id?: string
          author_id?: string | null
          author_name?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_internal_notes_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "trade_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_ledger: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          kind: Database["public"]["Enums"]["ledger_kind"]
          method: Database["public"]["Enums"]["trade_payment_method"]
          note: string | null
          order_id: string | null
          profile_id: string
          received_on: string
          reference: string | null
          settled: boolean
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          kind: Database["public"]["Enums"]["ledger_kind"]
          method?: Database["public"]["Enums"]["trade_payment_method"]
          note?: string | null
          order_id?: string | null
          profile_id: string
          received_on?: string
          reference?: string | null
          settled?: boolean
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["ledger_kind"]
          method?: Database["public"]["Enums"]["trade_payment_method"]
          note?: string | null
          order_id?: string | null
          profile_id?: string
          received_on?: string
          reference?: string | null
          settled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "trade_ledger_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_ledger_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_lists: {
        Row: {
          cart: NonNullable<Json>
          cart_cleared_at: number | null
          profile_id: string
          recently_viewed: NonNullable<Json>
          reminded_at: string | null
          saved: NonNullable<Json>
          updated_at: string
          wishlist: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cart?: NonNullable<Json>
          cart_cleared_at?: number | null
          profile_id: string
          recently_viewed?: NonNullable<Json>
          reminded_at?: string | null
          saved?: NonNullable<Json>
          updated_at?: string
          wishlist?: NonNullable<Json>
        }
        Update: {
          cart?: NonNullable<Json>
          cart_cleared_at?: number | null
          profile_id?: string
          recently_viewed?: NonNullable<Json>
          reminded_at?: string | null
          saved?: NonNullable<Json>
          updated_at?: string
          wishlist?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "user_lists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_bookings: {
        Row: {
          address: string | null
          alternate_phone: string | null
          balance_due: number
          blocked_reason: string | null
          colour: string | null
          created_at: string
          created_by_name: string | null
          customer_name: string
          discount_amount: number
          discount_reason: string | null
          email: string | null
          expected_delivery: string | null
          human_id: string
          id: string
          needs_payment_review: boolean
          note: string | null
          on_road_total: number
          payment_provider: string | null
          payment_review_note: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          phone: string
          price_breakdown: NonNullable<Json>
          product_id: string
          profile_id: string | null
          provider_order_id: string | null
          provider_payment_id: string | null
          public_token: string
          sale_kind: string
          status: Database["public"]["Enums"]["booking_status"]
          token_amount: number
          updated_at: string
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          alternate_phone?: string | null
          balance_due?: number
          blocked_reason?: string | null
          colour?: string | null
          created_at?: string
          created_by_name?: string | null
          customer_name: string
          discount_amount?: number
          discount_reason?: string | null
          email?: string | null
          expected_delivery?: string | null
          human_id: string
          id?: string
          needs_payment_review?: boolean
          note?: string | null
          on_road_total?: number
          payment_provider?: string | null
          payment_review_note?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone: string
          price_breakdown?: NonNullable<Json>
          product_id: string
          profile_id?: string | null
          provider_order_id?: string | null
          provider_payment_id?: string | null
          public_token?: string
          sale_kind?: string
          status?: Database["public"]["Enums"]["booking_status"]
          token_amount?: number
          updated_at?: string
          variant?: string | null
        }
        Update: {
          address?: string | null
          alternate_phone?: string | null
          balance_due?: number
          blocked_reason?: string | null
          colour?: string | null
          created_at?: string
          created_by_name?: string | null
          customer_name?: string
          discount_amount?: number
          discount_reason?: string | null
          email?: string | null
          expected_delivery?: string | null
          human_id?: string
          id?: string
          needs_payment_review?: boolean
          note?: string | null
          on_road_total?: number
          payment_provider?: string | null
          payment_review_note?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          phone?: string
          price_breakdown?: NonNullable<Json>
          product_id?: string
          profile_id?: string | null
          provider_order_id?: string | null
          provider_payment_id?: string | null
          public_token?: string
          sale_kind?: string
          status?: Database["public"]["Enums"]["booking_status"]
          token_amount?: number
          updated_at?: string
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_bookings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_bookings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_pricing: {
        Row: {
          accessories: number
          ex_showroom: number
          insurance: number
          on_road: number | null
          product_id: string
          rto: number
          subsidy: number
          token_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accessories?: number
          ex_showroom?: number
          insurance?: number
          on_road?: never
          product_id: string
          rto?: number
          subsidy?: number
          token_amount?: number
          updated_at?: string
        }
        Update: {
          accessories?: number
          ex_showroom?: number
          insurance?: number
          on_road?: never
          product_id?: string
          rto?: number
          subsidy?: number
          token_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_pricing_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_registrations: {
        Row: {
          battery_number: string | null
          booking_id: string | null
          chassis_number: string | null
          created_at: string
          delivered_on: string | null
          id: string
          motor_number: string | null
          note: string | null
          owner_name: string
          phone: string
          product_id: string | null
          profile_id: string | null
          registration_number: string | null
          updated_at: string
          warranty_start: string | null
        }
        ComputedFields: never
        Insert: {
          battery_number?: string | null
          booking_id?: string | null
          chassis_number?: string | null
          created_at?: string
          delivered_on?: string | null
          id?: string
          motor_number?: string | null
          note?: string | null
          owner_name: string
          phone: string
          product_id?: string | null
          profile_id?: string | null
          registration_number?: string | null
          updated_at?: string
          warranty_start?: string | null
        }
        Update: {
          battery_number?: string | null
          booking_id?: string | null
          chassis_number?: string | null
          created_at?: string
          delivered_on?: string | null
          id?: string
          motor_number?: string | null
          note?: string | null
          owner_name?: string
          phone?: string
          product_id?: string | null
          profile_id?: string | null
          registration_number?: string | null
          updated_at?: string
          warranty_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_registrations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "vehicle_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_registrations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_registrations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_specs: {
        Row: {
          battery_capacity: string | null
          battery_type: string | null
          certified_range: string | null
          charging_time: string | null
          colours: string[]
          kerb_weight: string | null
          motor_power: string | null
          product_id: string
          registration_required: boolean
          service_interval_km: number
          service_interval_months: number
          top_speed: string | null
          updated_at: string
          variant: string | null
          warranty_km: number | null
          warranty_years: number | null
        }
        ComputedFields: never
        Insert: {
          battery_capacity?: string | null
          battery_type?: string | null
          certified_range?: string | null
          charging_time?: string | null
          colours?: string[]
          kerb_weight?: string | null
          motor_power?: string | null
          product_id: string
          registration_required?: boolean
          service_interval_km?: number
          service_interval_months?: number
          top_speed?: string | null
          updated_at?: string
          variant?: string | null
          warranty_km?: number | null
          warranty_years?: number | null
        }
        Update: {
          battery_capacity?: string | null
          battery_type?: string | null
          certified_range?: string | null
          charging_time?: string | null
          colours?: string[]
          kerb_weight?: string | null
          motor_power?: string | null
          product_id?: string
          registration_required?: boolean
          service_interval_km?: number
          service_interval_months?: number
          top_speed?: string | null
          updated_at?: string
          variant?: string | null
          warranty_km?: number | null
          warranty_years?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_specs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          created_by_email: string
          created_by_name: string
          id: string
          linked_ledger_id: string | null
          note: string | null
          paid_on: string
          reference: string | null
          vendor_id: string
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          created_by_email: string
          created_by_name: string
          id?: string
          linked_ledger_id?: string | null
          note?: string | null
          paid_on?: string
          reference?: string | null
          vendor_id: string
          voided_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          created_by_email?: string
          created_by_name?: string
          id?: string
          linked_ledger_id?: string | null
          note?: string | null
          paid_on?: string
          reference?: string | null
          vendor_id?: string
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_payments_linked_ledger_id_fkey"
            columns: ["linked_ledger_id"]
            isOneToOne: true
            referencedRelation: "trade_ledger"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_payments_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "qr_vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_pending_statuses: {
        Row: {
          created_at: string
          error: string | null
          id: string
          message_id: string
          status: string
          status_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          message_id: string
          status: string
          status_at?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          message_id?: string
          status?: string
          status_at?: string
        }
        Relationships: []
      }
      whatsapp_webhook_events: {
        Row: {
          delivery_id: string
          event: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_error: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          delivery_id: string
          event: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          received_at?: string
        }
        Update: {
          delivery_id?: string
          event?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adjust_booking_agreed_price: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_booking_id: string
          p_discount: number
          p_discount_reason: string
          p_lines: Json
        }
        Returns: boolean
      }
      best_sellers: {
        Args: { p_days?: number; p_limit?: number }
        Returns: {
          product_id: string
          sold: number
        }[]
      }
      booking_by_token: {
        Args: { p_token: string }
        Returns: {
          balance_due: number
          colour: string
          created_at: string
          events: Json
          expected_delivery: string
          human_id: string
          model_name: string
          model_slug: string
          on_road_total: number
          payment_status: Database["public"]["Enums"]["payment_status"]
          price_breakdown: Json
          status: Database["public"]["Enums"]["booking_status"]
          token_amount: number
          variant: string
        }[]
      }
      booking_outstanding: { Args: { p_booking_id: string }; Returns: number }
      build_service_schedule: {
        Args: { p_registration: string }
        Returns: number
      }
      can_read_finance_row: {
        Args: {
          _min?: Database["public"]["Enums"]["staff_role"]
          _row_date: string
          _user_id: string
        }
        Returns: boolean
      }
      cancel_counter_sale: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_order_id: string
          p_reason: string
        }
        Returns: boolean
      }
      counter_payment_report_page: {
        Args: {
          p_from: string
          p_limit: number
          p_offset: number
          p_to: string
        }
        Returns: {
          amount: number
          created_at: string
          customer_name: string
          human_id: string
          id: string
          method: string
          note: string
          order_id: string
          received_on: string
          recorded_by_email: string
          recorded_by_name: string
          reference: string
          total_count: number
          vendor_name: string
        }[]
      }
      create_counter_sale:
        | {
            Args: {
              p_actor_id: string
              p_actor_name: string
              p_invoice_kind: string
              p_items: Json
              p_note: string
              p_override_reason: string
              p_profile_id: string
            }
            Returns: {
              human_id: string
              order_id: string
              public_token: string
              total: number
            }[]
          }
        | {
            Args: {
              p_actor_email: string
              p_actor_id: string
              p_actor_name: string
              p_invoice_kind: string
              p_items: Json
              p_note: string
              p_override_reason: string
              p_profile_id: string
            }
            Returns: {
              human_id: string
              order_id: string
              public_token: string
              total: number
            }[]
          }
      create_order: {
        Args: {
          p_address: Json
          p_coupon_code?: string
          p_items: Json
          p_lr_number?: string
          p_payment_method: string
          p_profile_id?: string
          p_quote_token?: string
          p_shipping_code: string
          p_transport_name?: string
        }
        Returns: {
          human_id: string
          order_id: string
          payment_status: string
          public_token: string
          total: number
        }[]
      }
      create_outreach_list: {
        Args: { p_contacts: Json; p_name: string; p_uploaded_by: string }
        Returns: string
      }
      create_quote_request: {
        Args: { p_customer_note?: string; p_lines: Json; p_profile_id: string }
        Returns: {
          human_id: string
          quote_id: string
        }[]
      }
      create_showroom_booking: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_customer: Json
          p_discount: number
          p_discount_reason: string
          p_expected_delivery: string
          p_lines: Json
          p_product_id: string
        }
        Returns: Json
      }
      customer_tier: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["price_tier"]
      }
      decide_trade_application: {
        Args: {
          p_application_id: string
          p_decision: Database["public"]["Enums"]["trade_application_status"]
          p_note: string
          p_reviewer: string
          p_tier: Database["public"]["Enums"]["price_tier"]
        }
        Returns: undefined
      }
      deliver_booking_with_balance: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_battery: string
          p_booking_id: string
          p_chassis: string
          p_delivered: string
          p_motor: string
          p_override_reason: string
          p_registration: string
          p_warranty: string
        }
        Returns: string
      }
      grant_staff_owner: { Args: { p_profile_id: string }; Returns: boolean }
      has_min_staff_role: {
        Args: {
          _min: Database["public"]["Enums"]["staff_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_trade: { Args: { _user_id: string }; Returns: boolean }
      list_outreach_lists: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          name: string
          pending: number
          sent: number
          skipped: number
          total: number
          uploaded_by: string
        }[]
      }
      log_search_miss: { Args: { p_term: string }; Returns: undefined }
      manage_customer_page: {
        Args: { p_limit?: number; p_offset?: number; p_query?: string }
        Returns: {
          city: string
          customer_type: Database["public"]["Enums"]["customer_type"]
          email: string
          id: string
          last_order_at: string
          name: string
          phone: string
          price_tier: Database["public"]["Enums"]["price_tier"]
          spend: number
          total_count: number
        }[]
      }
      manage_order_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          counter_today: number
          new_orders: number
        }[]
      }
      manage_order_page:
        | {
            Args: { p_limit?: number; p_offset?: number; p_query?: string }
            Returns: {
              order_id: string
              total_count: number
            }[]
          }
        | {
            Args: {
              p_from?: string
              p_limit?: number
              p_offset?: number
              p_payment_status?: string
              p_query?: string
              p_status?: string
              p_to?: string
            }
            Returns: {
              order_id: string
              total_count: number
            }[]
          }
      manager_customer_order_summary: {
        Args: { p_profile_id: string }
        Returns: Json
      }
      manager_dashboard_summary: {
        Args: {
          p_month_from: string
          p_today_from: string
          p_week_from: string
        }
        Returns: Json
      }
      manager_product_attention_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      manager_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          categories: number
          customers: number
          low_stock: number
          no_photo: number
          no_price: number
          orders: number
          out_of_stock: number
          products: number
          revenue: number
        }[]
      }
      manager_trade_outstanding_page: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          balance: number
          credit_limit: number
          name: string
          oldest_due: string
          overdue: boolean
          phone: string
          profile_id: string
          total_count: number
        }[]
      }
      manager_vendor_float_totals: {
        Args: { p_month_from: string }
        Returns: {
          collected_all_time: number
          collected_this_month: number
          paid_out_all_time: number
          paid_out_this_month: number
          vendor_id: string
        }[]
      }
      manager_vendor_payment_totals: {
        Args: { p_month_from: string }
        Returns: {
          all_time: number
          this_month: number
          vendor_id: string
        }[]
      }
      mark_booking_paid: {
        Args: { p_booking_id: string; p_payment_id: string }
        Returns: boolean
      }
      mark_order_paid: {
        Args: { p_order_id: string; p_payment_id: string }
        Returns: boolean
      }
      online_payment_report_page: {
        Args: {
          p_from: string
          p_limit: number
          p_offset: number
          p_to: string
        }
        Returns: {
          customer_name: string
          gross: number
          human_id: string
          net: number
          order_id: string
          paid_at: string
          payment_id: string
          provider: string
          refunded: number
          status: string
          total_count: number
        }[]
      }
      outreach_list_counts: {
        Args: { p_list_id: string }
        Returns: {
          pending: number
          sent: number
          skipped: number
        }[]
      }
      payment_report_summary: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      place_order: {
        Args: {
          p_address: Json
          p_coupon_code?: string
          p_items: Json
          p_payment_method: string
          p_shipping_fee?: number
          p_shipping_method: string
        }
        Returns: {
          human_id: string
          order_id: string
          public_token: string
        }[]
      }
      preview_coupon: {
        Args: { p_code: string; p_subtotal: number }
        Returns: {
          discount: number
          message: string
          valid: boolean
        }[]
      }
      price_quote_request: {
        Args: {
          p_expires_at: string
          p_lines: Json
          p_priced_by: string
          p_quote_id: string
          p_staff_note: string
        }
        Returns: boolean
      }
      quote_by_token: {
        Args: { p_token: string }
        Returns: {
          enquiry_id: string
          expires_at: string
          image_url: string
          product_id: string
          product_name: string
          product_slug: string
          qty: number
          spent: boolean
          unit_price: number
        }[]
      }
      recompute_supplier_settlement: {
        Args: { p_supplier_id: string }
        Returns: undefined
      }
      record_booking_receipt: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_booking_id: string
          p_method: string
          p_note: string
          p_payer_type: string
          p_received_on: string
          p_reference: string
        }
        Returns: string
      }
      record_counter_sale_payment: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_method: string
          p_note: string
          p_order_id: string
          p_received_on: string
          p_reference: string
        }
        Returns: number
      }
      record_counter_sale_payment_with_vendor: {
        Args: {
          p_actor_email: string
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_method: string
          p_note: string
          p_order_id: string
          p_received_on: string
          p_reference: string
          p_vendor_id: string
        }
        Returns: number
      }
      record_supplier_entry: {
        Args: {
          p_actor_email: string
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_bill_number: string
          p_category: Database["public"]["Enums"]["supplier_category"]
          p_due_date: string
          p_entry_date: string
          p_kind: Database["public"]["Enums"]["supplier_entry_kind"]
          p_method: Database["public"]["Enums"]["supplier_pay_method"]
          p_note: string
          p_reference: string
          p_supplier_id: string
        }
        Returns: string
      }
      record_trade_ledger_entry: {
        Args: {
          p_actor_email: string
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_due_date: string
          p_kind: Database["public"]["Enums"]["ledger_kind"]
          p_method: Database["public"]["Enums"]["trade_payment_method"]
          p_note: string
          p_profile_id: string
          p_received_on: string
          p_reference: string
          p_vendor_id?: string
        }
        Returns: {
          ledger_id: string
          vendor_payment_id: string
        }[]
      }
      record_vendor_payment: {
        Args: {
          p_actor_email: string
          p_actor_id: string
          p_actor_name: string
          p_amount: number
          p_note: string
          p_paid_on: string
          p_reference: string
          p_vendor_id: string
        }
        Returns: string
      }
      release_order: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: boolean
      }
      rename_product_brand: {
        Args: { p_brand_id: string; p_new_name: string }
        Returns: string
      }
      reorder_categories: { Args: { p_ids: string[] }; Returns: number }
      reserve_refund: {
        Args: {
          p_amount: number
          p_created_by: string
          p_key: string
          p_method: string
          p_note: string
          p_order_id: string
        }
        Returns: {
          duplicate: boolean
          error: string
          refund_id: string
        }[]
      }
      resolve_booking_payment_review: {
        Args: { p_actor: string; p_booking_id: string; p_note: string }
        Returns: boolean
      }
      resolve_payment_review: {
        Args: { p_actor: string; p_note: string; p_order_id: string }
        Returns: boolean
      }
      respond_to_quote_request: {
        Args: {
          p_decision: string
          p_note?: string
          p_profile_id: string
          p_quote_id: string
        }
        Returns: boolean
      }
      schema_health: {
        Args: { p_objects: string[] }
        Returns: {
          object: string
          present: boolean
        }[]
      }
      search_product_ids: {
        Args: { p_limit?: number; p_term: string }
        Returns: {
          id: string
          score: number
        }[]
      }
      set_cheque_status: {
        Args: {
          p_actor_name: string
          p_cleared_on: string
          p_payment_id: string
          p_status: string
        }
        Returns: number
      }
      set_order_gst: {
        Args: { p_enabled: boolean; p_order_id: string; p_rate: number }
        Returns: boolean
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      showroom_lines_total: { Args: { p_lines: Json }; Returns: number }
      staff_bootstrap_needed: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      staff_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["staff_role"]
      }
      supplier_balance: { Args: { _supplier_id: string }; Returns: number }
      supplier_ledger_page: {
        Args: {
          p_category: string
          p_from: string
          p_kind: string
          p_limit: number
          p_method: string
          p_offset: number
          p_query: string
          p_show_voided: boolean
          p_supplier: string
          p_to: string
        }
        Returns: {
          amount: number
          bill_number: string
          category: Database["public"]["Enums"]["supplier_category"]
          created_at: string
          created_by_email: string
          created_by_name: string
          due_date: string
          entry_date: string
          id: string
          kind: Database["public"]["Enums"]["supplier_entry_kind"]
          method: Database["public"]["Enums"]["supplier_pay_method"]
          net_movement: number
          note: string
          reference: string
          settled: boolean
          supplier_id: string
          supplier_name: string
          total_adjustments: number
          total_billed: number
          total_count: number
          total_paid: number
          void_reason: string
          voided_at: string
        }[]
      }
      supplier_summary_page: {
        Args: { p_limit: number; p_offset: number; p_query: string }
        Returns: {
          active: boolean
          address: string
          balance: number
          created_at: string
          gstin: string
          id: string
          last_payment_on: string
          name: string
          note: string
          oldest_unsettled_due: string
          opening_balance: number
          payment_terms_days: number
          phone: string
          total_billed: number
          total_count: number
          total_paid: number
        }[]
      }
      sync_order_refund_total: { Args: { p_order_id: string }; Returns: number }
      tier_price: {
        Args: {
          p_product: string
          p_qty: number
          p_tier: Database["public"]["Enums"]["price_tier"]
        }
        Returns: number
      }
      trade_balance: { Args: { _profile_id: string }; Returns: number }
      trade_overdue: { Args: { _profile_id: string }; Returns: boolean }
      void_booking_receipt: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_reason: string
          p_receipt_id: string
        }
        Returns: boolean
      }
      void_counter_sale_payment: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_payment_id: string
          p_reason: string
        }
        Returns: number
      }
      void_supplier_entry: {
        Args: {
          p_actor_id: string
          p_actor_name: string
          p_entry_id: string
          p_reason: string
        }
        Returns: boolean
      }
    }
    Enums: {
      booking_status:
        | "booked"
        | "allotted"
        | "rto_in_progress"
        | "ready_for_delivery"
        | "delivered"
        | "cancelled"
      coupon_type: "percent" | "fixed"
      customer_type: "retail" | "trade"
      ledger_kind: "invoice" | "payment" | "adjustment"
      order_status:
        | "order_confirmed"
        | "processing"
        | "packed"
        | "shipped"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
        | "returned"
      ordering_mode: "full" | "enquiry" | "browse"
      payment_status: "pending" | "paid" | "failed" | "refunded" | "cod_pending"
      price_tier: "retail" | "trade" | "distributor"
      product_kind: "part" | "vehicle"
      product_status: "draft" | "visible" | "hidden"
      review_status: "pending" | "approved" | "rejected"
      staff_role: "super_admin" | "owner" | "manager" | "staff" | "online_sales"
      supplier_category:
        | "stock_gst"
        | "stock_no_gst"
        | "expense"
        | "transport"
        | "advance"
        | "drawings"
        | "other"
      supplier_entry_kind: "bill" | "payment" | "adjustment"
      supplier_pay_method: "cash" | "upi" | "bank_transfer" | "cheque" | "other"
      trade_application_status:
        | "pending"
        | "approved"
        | "rejected"
        | "more_info_needed"
      trade_payment_method:
        | "cash"
        | "upi_qr"
        | "bank_transfer"
        | "wholesaler_adjustment"
        | "other"
        | "cheque"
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
      booking_status: [
        "booked",
        "allotted",
        "rto_in_progress",
        "ready_for_delivery",
        "delivered",
        "cancelled",
      ],
      coupon_type: ["percent", "fixed"],
      customer_type: ["retail", "trade"],
      ledger_kind: ["invoice", "payment", "adjustment"],
      order_status: [
        "order_confirmed",
        "processing",
        "packed",
        "shipped",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "returned",
      ],
      ordering_mode: ["full", "enquiry", "browse"],
      payment_status: ["pending", "paid", "failed", "refunded", "cod_pending"],
      price_tier: ["retail", "trade", "distributor"],
      product_kind: ["part", "vehicle"],
      product_status: ["draft", "visible", "hidden"],
      review_status: ["pending", "approved", "rejected"],
      staff_role: ["super_admin", "owner", "manager", "staff", "online_sales"],
      supplier_category: [
        "stock_gst",
        "stock_no_gst",
        "expense",
        "transport",
        "advance",
        "drawings",
        "other",
      ],
      supplier_entry_kind: ["bill", "payment", "adjustment"],
      supplier_pay_method: ["cash", "upi", "bank_transfer", "cheque", "other"],
      trade_application_status: [
        "pending",
        "approved",
        "rejected",
        "more_info_needed",
      ],
      trade_payment_method: [
        "cash",
        "upi_qr",
        "bank_transfer",
        "wholesaler_adjustment",
        "other",
        "cheque",
      ],
    },
  },
} as const
