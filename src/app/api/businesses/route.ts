import { NextResponse } from "next/server";
import { listBusinesses, saveBusiness, getBusiness } from "@/lib/store";
import type { Business } from "@/lib/types";

export async function GET() {
  const businesses = await listBusinesses();
  return NextResponse.json(businesses);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(req: Request) {
  const body = await req.json();

  const name = String(body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Business name is required." }, { status: 400 });
  }

  let slug = slugify(name);
  if (await getBusiness(slug)) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const business: Business = {
    slug,
    name,
    category: String(body.category || ""),
    ownerName: String(body.ownerName || ""),
    ownerEmail: String(body.ownerEmail || ""),
    ownerPhone: String(body.ownerPhone || ""),
    serviceArea: String(body.serviceArea || ""),
    services: Array.isArray(body.services) ? body.services : [],
    policies: String(body.policies || ""),
    createdAt: new Date().toISOString(),
  };

  await saveBusiness(business);
  return NextResponse.json(business, { status: 201 });
}
