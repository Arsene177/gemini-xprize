import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getBusiness, getLead, saveLead } from "@/lib/store";
import { runAgentTurn } from "@/lib/gemini";
import type { Lead } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json();
  const slug = String(body.slug || "");
  const message = String(body.message || "").trim();
  const leadId: string | undefined = body.leadId;

  if (!slug || !message) {
    return NextResponse.json({ error: "slug and message are required" }, { status: 400 });
  }

  const business = await getBusiness(slug);
  if (!business) {
    return NextResponse.json({ error: "Unknown business" }, { status: 404 });
  }

  const now = new Date().toISOString();
  let lead: Lead;
  if (leadId) {
    const existing = await getLead(leadId);
    if (!existing) {
      return NextResponse.json({ error: "Unknown lead" }, { status: 404 });
    }
    lead = existing;
  } else {
    lead = {
      id: nanoid(10),
      businessSlug: slug,
      status: "chatting",
      transcript: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  lead.transcript.push({ role: "user", text: message });

  let decision;
  try {
    decision = await runAgentTurn(business, lead.transcript);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Agent error" },
      { status: 500 }
    );
  }

  lead.transcript.push({ role: "model", text: decision.reply });
  lead.updatedAt = new Date().toISOString();

  if (decision.action === "quote") {
    lead.status = "quoted";
  } else if (decision.action === "book") {
    lead.status = "booked";
  }
  if (decision.customerName) lead.customerName = decision.customerName;
  if (decision.customerContact) lead.customerContact = decision.customerContact;
  if (decision.service) lead.service = decision.service;
  if (decision.quotedPrice) lead.quotedPrice = decision.quotedPrice;
  if (decision.preferredTime) lead.preferredTime = decision.preferredTime;
  if (decision.notes) {
    lead.notes = decision.action === "handoff" ? `[NEEDS OWNER] ${decision.notes}` : decision.notes;
  }

  await saveLead(lead);

  return NextResponse.json({
    leadId: lead.id,
    reply: decision.reply,
    action: decision.action,
    status: lead.status,
  });
}
