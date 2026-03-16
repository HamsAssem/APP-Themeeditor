import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

/**
 * GET /api/theme/collections
 *
 * Returns all collections for Theme Editor pickers.
 * Uses the ACTUAL schema:
 *   collections(id, shopify_collection_id, title, handle, description,
 *               product_count, product_ids jsonb, ...)
 *
 * Collections are synced from Shopify — no POST needed here.
 */
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from("collections")
      .select("id, title, handle, description, product_count, product_ids")
      .order("title");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Normalise: add a dummy image_url for compatibility with the picker UI
    // (collections table has no image_url column)
    const collections = (data ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      handle: c.handle ?? "",
      description: c.description ?? "",
      image_url: null as string | null,   // no image column on collections
      product_count: c.product_count ?? 0,
    }));

    return NextResponse.json({ collections });
  } catch {
    return NextResponse.json({ collections: [] });
  }
}
