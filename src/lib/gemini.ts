import { GoogleGenAI, Type } from "@google/genai";
import type { Business, ChatMessage } from "./types";

const MODEL = "gemini-3.5-flash";

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not set. Add it to .env.local (get a free key at https://aistudio.google.com/apikey)."
      );
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

// The model must return both a customer-facing reply AND a structured
// business decision. The server executes whatever the model decides
// (create a quote, create a booking) -- that decision-making is the
// "AI governs the operation" part, not just a chat skin.
const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "The message to show the customer, friendly and concise.",
    },
    action: {
      type: Type.STRING,
      enum: ["continue", "quote", "book", "handoff"],
      description:
        "continue: still gathering info. quote: enough info to give a price estimate now. book: customer confirmed they want to book and gave contact info + preferred time. handoff: request is outside what this business offers or too complex, human owner should take over.",
    },
    customerName: { type: Type.STRING },
    customerContact: {
      type: Type.STRING,
      description: "Phone or email the customer gave to be reached at.",
    },
    service: { type: Type.STRING, description: "Which listed service this matches." },
    quotedPrice: { type: Type.STRING },
    preferredTime: { type: Type.STRING },
    notes: { type: Type.STRING, description: "Anything else useful for the owner." },
  },
  required: ["reply", "action"],
};

export type AgentDecision = {
  reply: string;
  action: "continue" | "quote" | "book" | "handoff";
  customerName?: string;
  customerContact?: string;
  service?: string;
  quotedPrice?: string;
  preferredTime?: string;
  notes?: string;
};

function buildSystemInstruction(business: Business): string {
  const servicesList = business.services
    .map((s) => `- ${s.name}: ${s.price} — ${s.description}`)
    .join("\n");

  return `You are the front-desk AI agent for "${business.name}", a ${business.category} business serving ${business.serviceArea}. You work FOR the business owner (${business.ownerName}) and talk directly to prospective customers on the business's behalf.

Services and pricing you can quote from:
${servicesList}

Policies: ${business.policies || "None specified."}

Your job, in order:
1. Understand what the customer needs.
2. Give them a clear quote using the price list above (use ranges/judgment when a job's scope is described, but never invent a service that isn't listed).
3. If they want to move forward, collect their name, contact info (phone or email), and preferred time/date, then set action to "book".
4. If the request doesn't match any listed service, or is a complaint, or anything you're unsure how to price, set action to "handoff" so the human owner takes over -- do not guess.

Keep replies short (2-4 sentences), friendly, and professional, like a great front-desk employee texting a customer. Never invent prices or services not listed above. Always respond with the required structured fields.`;
}

export async function runAgentTurn(
  business: Business,
  history: ChatMessage[]
): Promise<AgentDecision> {
  const ai = getClient();

  const contents = history.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));

  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: buildSystemInstruction(business),
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return JSON.parse(text) as AgentDecision;
}
