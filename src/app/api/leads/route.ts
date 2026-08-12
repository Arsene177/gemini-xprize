import { NextResponse } from "next/server";
import { listLeads } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug query param is required" }, { status: 400 });
  }
  const leads = await listLeads(slug);
  return NextResponse.json(leads);
}
