import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

/**
 * GET /api/theme/products
 *
 * Returns a lightweight product list for the Theme Editor pickers and
 * live section previews. Matches the ACTUAL Supabase schema:
 *   products(id, name, images jsonb, price, status, shopify_product_id)
 *   product_variants(id, product_id, price, image_url)
 *   collections(id, title, product_ids jsonb)  ← product_ids = array of IDs
 *
 * Query params:
 *   collectionId – internal UUID of a collection row; filters to its product_ids
 *   limit        – max results (default 50)
 *   search       – title substring search (searches products.name)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const collectionId = searchParams.get("collectionId");
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 200);
  const search = searchParams.get("search") ?? "";

  try {
    // ── 1. Resolve product IDs from collection ──────────────────
    let allowedIds: string[] | null = null;

    if (collectionId) {
      const { data: col, error: colErr } = await supabaseAdmin
        .from("collections")
        .select("product_ids")
        .eq("id", collectionId)
        .single();

      if (colErr || !col) {
        return NextResponse.json({ products: [] });
      }

      // product_ids is a jsonb array — could be internal UUIDs or Shopify IDs
      const rawIds: string[] = Array.isArray(col.product_ids)
        ? (col.product_ids as string[])
        : [];

      if (rawIds.length === 0) {
        return NextResponse.json({ products: [] });
      }

      // Detect whether IDs are UUIDs or Shopify product IDs
      const looksLikeUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (looksLikeUUID.test(String(rawIds[0]))) {
        // Internal UUIDs → filter by products.id
        allowedIds = rawIds;
      } else {
        // Shopify product IDs → resolve to internal UUIDs first
        const { data: rows } = await supabaseAdmin
          .from("products")
          .select("id")
          .in("shopify_product_id", rawIds);
        allowedIds = (rows ?? []).map((r) => r.id);
      }

      if (allowedIds.length === 0) {
        return NextResponse.json({ products: [] });
      }
    }

    // ── 2. Query products ────────────────────────────────────────
    // Use products.name (real column) and images jsonb
    // Also join the first variant for price + image_url fallback
    let query = supabaseAdmin
      .from("products")
      .select(
        "id, name, images, price, status, shopify_product_id, product_variants(id, price, image_url)"
      )
      .order("name")
      .limit(limit);

    // Status filter — column exists but value may vary; try 'active'
    query = query.neq("status", "archived");

    if (allowedIds) query = query.in("id", allowedIds);
    if (search) query = query.ilike("name", `%${search}%`);

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // ── 3. Normalise output ─────────────────────────────────────
    const products = (data ?? []).map((p) => {
      const variants = (
        p as unknown as {
          product_variants: { id: string; price: number; image_url: string | null }[];
        }
      ).product_variants ?? [];

      // Extract first image from jsonb array: [{src:"..."}, ...] or ["url", ...]
      const imagesRaw = (p as unknown as { images: unknown }).images;
      let imageUrl: string | null = null;
      if (Array.isArray(imagesRaw) && imagesRaw.length > 0) {
        const first = imagesRaw[0];
        if (typeof first === "string") imageUrl = first;
        else if (first && typeof first === "object" && "src" in (first as object)) {
          imageUrl = (first as { src: string }).src;
        }
      }

      // Fallback: use first variant's image_url
      if (!imageUrl && variants[0]?.image_url) {
        imageUrl = variants[0].image_url;
      }

      const price =
        variants[0]?.price != null
          ? String(variants[0].price)
          : String((p as unknown as { price: number }).price ?? "0.00");

      return {
        id: p.id,
        title: (p as unknown as { name: string }).name, // expose as "title" for UI consistency
        image_url: imageUrl,
        price,
        shopify_product_id: p.shopify_product_id ?? null,
      };
    });

    return NextResponse.json({ products });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to load products";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
