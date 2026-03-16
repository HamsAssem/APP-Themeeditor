import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isAdminRequest } from "@/lib/auth-admin";
import { DEFAULT_THEME } from "@/lib/theme-editor/defaultTheme";

/** GET /api/admin/theme — return active draft theme (or seed default) */
export async function GET(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Try to get the most recent draft
  const { data: theme, error } = await supabaseAdmin
    .from("themes")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !theme) {
    // Seed the default theme on first run
    const { data: seeded, error: seedErr } = await supabaseAdmin
      .from("themes")
      .insert({ name: DEFAULT_THEME.name, config: DEFAULT_THEME, is_draft: true, is_published: false })
      .select("*")
      .single();
    if (seedErr || !seeded) {
      return NextResponse.json({ error: "Failed to load theme" }, { status: 500 });
    }
    return NextResponse.json({ theme: seeded });
  }

  return NextResponse.json({ theme });
}

/** POST /api/admin/theme — create a new theme */
export async function POST(request: NextRequest) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const { name, config } = body;

  const { data, error } = await supabaseAdmin
    .from("themes")
    .insert({ name: name ?? "New Theme", config: config ?? DEFAULT_THEME, is_draft: true, is_published: false })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to create theme" }, { status: 500 });
  }
  return NextResponse.json({ theme: data }, { status: 201 });
}
