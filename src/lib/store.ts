import { promises as fs } from "fs";
import path from "path";
import type { Business, Lead } from "./types";

// Local JSON-file persistence for the MVP. Swap this module for a
// Firestore-backed implementation (same function signatures) when
// moving to Google Cloud deployment.

const DATA_DIR = path.join(process.cwd(), "data");
const BUSINESSES_FILE = path.join(DATA_DIR, "businesses.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

async function ensureDataFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const file of [BUSINESSES_FILE, LEADS_FILE]) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, "[]", "utf-8");
    }
  }
}

async function readJson<T>(file: string): Promise<T[]> {
  await ensureDataFiles();
  const raw = await fs.readFile(file, "utf-8");
  return JSON.parse(raw) as T[];
}

async function writeJson<T>(file: string, data: T[]) {
  await fs.writeFile(file, JSON.stringify(data, null, 2), "utf-8");
}

export async function listBusinesses(): Promise<Business[]> {
  return readJson<Business>(BUSINESSES_FILE);
}

export async function getBusiness(slug: string): Promise<Business | undefined> {
  const businesses = await listBusinesses();
  return businesses.find((b) => b.slug === slug);
}

export async function saveBusiness(business: Business): Promise<void> {
  const businesses = await listBusinesses();
  const idx = businesses.findIndex((b) => b.slug === business.slug);
  if (idx >= 0) {
    businesses[idx] = business;
  } else {
    businesses.push(business);
  }
  await writeJson(BUSINESSES_FILE, businesses);
}

export async function listLeads(businessSlug: string): Promise<Lead[]> {
  const leads = await readJson<Lead>(LEADS_FILE);
  return leads
    .filter((l) => l.businessSlug === businessSlug)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getLead(id: string): Promise<Lead | undefined> {
  const leads = await readJson<Lead>(LEADS_FILE);
  return leads.find((l) => l.id === id);
}

export async function saveLead(lead: Lead): Promise<void> {
  const leads = await readJson<Lead>(LEADS_FILE);
  const idx = leads.findIndex((l) => l.id === lead.id);
  if (idx >= 0) {
    leads[idx] = lead;
  } else {
    leads.push(lead);
  }
  await writeJson(LEADS_FILE, leads);
}
