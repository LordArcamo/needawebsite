import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assess, type AssessmentAgentDeps } from "./agent";
import {
  MockPlacesProvider,
  GooglePlacesProvider,
  StaticPlacesProvider,
  type PlaceData,
} from "./enrichment/places";
import { MockSiteScraper } from "./enrichment/scraper";
import { MockContentModel, ClaudeContentModel } from "./llm/claude";
import type { Brief } from "./brief";
import { hasAnthropic, hasPlaces } from "./env";

/**
 * Shared generation pipeline. The providers are chosen by which keys are
 * present in .env — drop in keys and every entry point (CLI + studio) goes
 * from mock to real automatically.
 */
export function defaultDeps(): AssessmentAgentDeps {
  return {
    places: hasPlaces
      ? new GooglePlacesProvider({ photoDir: resolve(SITE_DIR, "public/photos"), publicBase: "/photos" })
      : new MockPlacesProvider(),
    scraper: new MockSiteScraper(),
    content: hasAnthropic ? new ClaudeContentModel() : new MockContentModel(),
  };
}

export function describeProviders(): string {
  return `data=${hasPlaces ? "google-places" : "mock"}, content=${hasAnthropic ? "claude" : "mock"}`;
}

export async function runAssessment(businessName: string, city: string): Promise<Brief> {
  return assess({ businessName, city }, defaultDeps());
}

export interface BusinessProfile {
  businessName: string;
  city: string;
  trade?: string;
  phone?: string;
  address?: string;
  hours?: string;
  services?: string[];
  specialties?: string;
  differentiators?: string;
  about?: string;
  brandVoice?: string;
  financing?: string;
  serviceAreas?: string[];
  website?: string;
  /** Public paths (e.g. /photos/x.jpg) — already saved to the site by the caller. */
  photos?: string[];
}

const TRADE_CATEGORY: Record<string, string> = {
  hvac: "hvac air conditioning heating",
  plumbing: "plumber plumbing",
  electrical: "electrician electrical",
  roofing: "roofing contractor",
  general: "",
};

/**
 * Comma-split service areas mangle "City, ST" input ("Long Beach, CA" →
 * ["Long Beach", "CA"]). Re-attach bare two-letter state codes to the
 * preceding city so slugs and local SEO keep the full "City, ST" form.
 */
function normalizeAreas(parts: string[] | undefined): string[] {
  const out: string[] = [];
  for (const raw of parts ?? []) {
    const part = raw.trim();
    if (!part) continue;
    if (/^[A-Za-z]{2}$/.test(part) && out.length > 0) {
      out[out.length - 1] += `, ${part.toUpperCase()}`;
    } else {
      out.push(part);
    }
  }
  return out;
}

function profileToPlaceData(p: BusinessProfile): PlaceData {
  const trade = (p.trade ?? "auto").toLowerCase();
  const areas = normalizeAreas(p.serviceAreas);
  return {
    name: p.businessName,
    category: trade !== "auto" ? (TRADE_CATEGORY[trade] ?? "") : "",
    services: p.services?.filter(Boolean),
    hours: p.hours,
    phone: p.phone,
    address: p.address,
    city: areas[0] || p.city,
    serviceAreas: areas.length > 0 ? areas : undefined,
    photos: p.photos?.filter(Boolean) ?? [],
    about: p.about,
    specialties: p.specialties,
    differentiators: p.differentiators,
    brandVoice: p.brandVoice,
    financing: p.financing,
    website: p.website,
  };
}

// Generate from a manually-entered intake profile (no external lookup). Claude
// still writes the copy when a key is present; otherwise templated fallback.
export async function runAssessmentFromProfile(profile: BusinessProfile): Promise<Brief> {
  const place = profileToPlaceData(profile);
  return assess(
    { businessName: profile.businessName, city: place.city },
    {
      places: new StaticPlacesProvider(place),
      scraper: new MockSiteScraper(),
      content: hasAnthropic ? new ClaudeContentModel() : new MockContentModel(),
    },
  );
}

const here = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = resolve(here, "../site");
export const SITE_BRIEF_PATH = resolve(SITE_DIR, "src/data/brief.json");
export const SITE_PHOTOS_DIR = resolve(SITE_DIR, "public/photos");

export async function writeBriefToSite(brief: Brief): Promise<string> {
  await mkdir(dirname(SITE_BRIEF_PATH), { recursive: true });
  await writeFile(SITE_BRIEF_PATH, JSON.stringify(brief, null, 2) + "\n", "utf8");
  return SITE_BRIEF_PATH;
}
