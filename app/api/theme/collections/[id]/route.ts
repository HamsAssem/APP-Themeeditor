import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

interface Params { params: { id: string } }

/**
 * GET /api/theme/collections/[id]
 *
 * Returns a single collection plus its products.
 * Uses collections.product_ids (jsonb array) to resolve the product list.
 * Works with both UUID-style and Shopify-ID-style entries in product_ids.
 */
export async function GET(_req: Request, { params }: Params) {
  const { id } = params;

  try {
    // ── 1. Fetch collection row ─────────────────────────────────
    const { data: col, error: colErr } = await supabaseAdmin
      .from("collections")
      .select("id, title, handle, description, product_ids, product_count")
      .eq("id", id)
      .single();

    if (colErr || !col) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 });
    }

    const collection = {
      id: col.id,
      title: col.title,
      handle: col.handle ?? "",
      description: col.description ?? "",
      image_url: null as string | null,
      product_count: col.product_count ?? 0,
    };

    // ── 2. Resolve products from product_ids ────────────────────
    const rawIds: string[] = Array.isArray(col.product_ids)
      ? (col.product_ids as string[])
      : [];

    let products: unknown[] = [];

    if (rawIds.length > 0) {
      const looksLikeUUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      let prodData: typeof rawIds extends string[]
        ? { id: string; name: string; images: unknown; price: number; product_variants: { id: string; price: number; image_url: string | null }[] }[]
        : never[] = [];

      if (looksLikeUUID.test(String(rawIds[0]))) {
        const { data } = await supabaseAdmin
          .from("products")
          .select("id, name, images, price, product_variants(id, price, image_url)")
          .in("id", rawIds);
        prodData = (data ?? []) as typeof prodData;
      } else {
        const { data } = await supabaseAdmin
          .from("products")
          .select("id, name, images, price, product_variants(id, price, image_url)")
          .in("shopify_product_id", rawIds);
        prodData = (data ?? []) as typeof prodData;
      }

      products = prodData.map((p) => {
        const variants = p.product_variants ?? [];

        // Resolve image from jsonb images array
        let imageUrl: string | null = null;
        if (Array.isArray(p.images) && p.images.length > 0) {
          const first = p.images[0];
          if (typeof first === "string") imageUrl = first;
          else if (first && typeof first === "object" && "src" in (first as object)) {
            imageUrl = (first as { src: string }).src;
          }
        }
        if (!imageUrl && variants[0]?.image_url) {
          imageUrl = variants[0].image_url;
        }

        return {
          id: p.id,
          title: p.name,
          image_url: imageUrl,
          price: variants[0]?.price != null ? String(variants[0].price) : String(p.price),
        };
      });
    }

    return NextResponse.json({ collection, products });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to load collection";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
