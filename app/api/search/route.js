import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const term = (searchParams.get("term") || "").trim();
  const category = (searchParams.get("category") || "").trim();

  if (!term) {
    return NextResponse.json({ data: [] });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  let query = supabase
    .from("products")
    .select("id, name, images, category_id")
    .ilike("name", `%${term}%`)
    .limit(6);

  if (category && category !== "all") {
    query = query.eq("category_id", category);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data || [] });
}
