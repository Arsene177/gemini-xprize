import { NextResponse } from "next/server";
import { getBusiness, saveBusiness } from "@/lib/store";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const business = await getBusiness(slug);
  if (!business) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(business);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const existing = await getBusiness(slug);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const updated = {
    ...existing,
    name: body.name ?? existing.name,
    category: body.category ?? existing.category,
    ownerName: body.ownerName ?? existing.ownerName,
    ownerEmail: body.ownerEmail ?? existing.ownerEmail,
    ownerPhone: body.ownerPhone ?? existing.ownerPhone,
    serviceArea: body.serviceArea ?? existing.serviceArea,
    services: Array.isArray(body.services) ? body.services : existing.services,
    policies: body.policies ?? existing.policies,
  };

  await saveBusiness(updated);
  return NextResponse.json(updated);
}
