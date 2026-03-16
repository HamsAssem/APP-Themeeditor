import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isAdminRequest } from "@/lib/auth-admin";

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/admin/theme/[id] — autosave draft */
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await request.json();
  const { name, config } = body;

  const update: Record<string, unknown> = {};
  if (name !== undefined) update.name = name;
  if (config !== undefined) update.config = config;

  const { data, error } = await supabaseAdmin
    .from("themes")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to save theme" }, { status: 500 });
  }
  return NextResponse.json({ theme: data });
}

/** DELETE /api/admin/theme/[id] */
export async function DELETE(request: NextRequest, { params }: Params) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { error } = await supabaseAdmin.from("themes").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
