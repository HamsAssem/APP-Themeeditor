import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isAdminRequest } from "@/lib/auth-admin";

type Params = { params: Promise<{ id: string }> };

/** POST /api/admin/theme/[id]/publish — unpublish all, then publish this one */
export async function POST(request: NextRequest, { params }: Params) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  // Clear any existing published theme
  await supabaseAdmin
    .from("themes")
    .update({ is_published: false, is_draft: true })
    .eq("is_published", true)
    .neq("id", id);

  const { data, error } = await supabaseAdmin
    .from("themes")
    .update({ is_published: true, is_draft: false, published_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Publish failed" }, { status: 500 });
  }
  return NextResponse.json({ theme: data });
}
