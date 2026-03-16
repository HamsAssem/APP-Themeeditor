export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      // ── Products (synced from Shopify) ───────────────────────
      products: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          sku: string | null;
          price: number;
          category: string | null;
          shopify_product_id: string | null;
          /** Array of image objects: [{src, alt, id, ...}] or plain URL strings */
          images: Json;
          /** Shopify variants snapshot (jsonb) – use product_variants table for live data */
          variants: Json;
          status: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]> & {
          name: string;
          price: number;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
      };

      // ── Product variants ─────────────────────────────────────
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          shopify_variant_id: string;
          title: string | null;
          sku: string | null;
          price: number;
          inventory_item_id: string | null;
          option1: string | null;
          option2: string | null;
          option3: string | null;
          position: number;
          image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["product_variants"]["Row"]> & {
          product_id: string;
          shopify_variant_id: string;
          price: number;
        };
        Update: Partial<Database["public"]["Tables"]["product_variants"]["Insert"]>;
      };

      // ── Collections (synced from Shopify) ────────────────────
      collections: {
        Row: {
          id: string;
          shopify_collection_id: string;
          title: string;
          handle: string | null;
          description: string | null;
          collection_type: string | null;
          product_count: number;
          sort_order: string | null;
          published_at: string | null;
          /** Array of product IDs (internal UUIDs or Shopify IDs depending on sync) */
          product_ids: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["collections"]["Row"]> & {
          shopify_collection_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["collections"]["Insert"]>;
      };

      // ── Inventory ────────────────────────────────────────────
      inventory: {
        Row: {
          id: string;
          product_id: string | null;
          variant_id: string | null;
          quantity: number;
          warehouse_location: string | null;
          shopify_location_id: string | null;
          last_restocked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["inventory"]["Row"]> & {
          quantity: number;
        };
        Update: Partial<Database["public"]["Tables"]["inventory"]["Insert"]>;
      };

      // ── Order (legacy single-table) ──────────────────────────
      order: {
        Row: {
          id: string;
          customer_id: string | null;
          order_date: string;
          status: string;
          total: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["order"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["order"]["Insert"]>;
      };

      // ── Customer data ────────────────────────────────────────
      customer_data: {
        Row: {
          id: string;
          name: string;
          email: string | null;
          phone: string | null;
          address: string | null;
          city: string | null;
          country: string | null;
          shopify_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["customer_data"]["Row"]> & {
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["customer_data"]["Insert"]>;
      };

      // ── Profiles ─────────────────────────────────────────────
      profiles: {
        Row: {
          id: string;
          role: "admin" | "customer";
          name: string | null;
          phone: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
    };
  };
}

// ── Convenience type aliases ────────────────────────────────
export type Product        = Database["public"]["Tables"]["products"]["Row"];
export type ProductVariant = Database["public"]["Tables"]["product_variants"]["Row"];
export type Collection     = Database["public"]["Tables"]["collections"]["Row"];
export type Inventory      = Database["public"]["Tables"]["inventory"]["Row"];
export type CustomerData   = Database["public"]["Tables"]["customer_data"]["Row"];
export type Profile        = Database["public"]["Tables"]["profiles"]["Row"];

// ── Helper: extract first image URL from products.images jsonb ──
export function getProductImageUrl(images: Json): string | null {
  if (!Array.isArray(images) || images.length === 0) return null;
  const first = images[0];
  if (typeof first === "string") return first;
  if (first && typeof first === "object" && !Array.isArray(first)) {
    const obj = first as Record<string, Json>;
    if (typeof obj.src === "string") return obj.src;
    if (typeof obj.url === "string") return obj.url;
  }
  return null;
}
