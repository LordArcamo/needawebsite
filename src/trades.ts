import type { Trade } from "./brief";

/**
 * Per-trade content packs. This is what makes the "all-rounder" not generic:
 * one front door, but the agent loads a trade-specific playbook (services,
 * keyword patterns, blog angles, theme, tone) based on classification.
 *
 * Keyword templates use {city} as a placeholder, expanded per service area.
 */
export interface TradePack {
  trade: Trade;
  label: string;
  services: string[];
  keywordTemplates: string[];
  blogTopics: string[];
  pages: string[];
  theme: string;
  tone: string;
  /** Substrings matched against the Google Places category + business name. */
  placesCategories: string[];
}

export const TRADE_PACKS: Record<Trade, TradePack> = {
  hvac: {
    trade: "hvac",
    label: "HVAC & Air Conditioning",
    services: [
      "AC Repair",
      "AC Installation",
      "Heating Repair",
      "Furnace Installation",
      "HVAC Maintenance",
      "Duct Cleaning",
    ],
    keywordTemplates: [
      "ac repair {city}",
      "hvac contractor {city}",
      "air conditioning installation {city}",
      "furnace repair {city}",
      "emergency ac repair {city}",
    ],
    blogTopics: [
      "How often should you really change your HVAC filter?",
      "5 signs your AC needs repair before summer hits",
      "Furnace vs. heat pump: which is right for your home?",
      "What does an HVAC tune-up actually include?",
    ],
    pages: ["Home", "Services", "Service Areas", "About", "Reviews", "Contact"],
    theme: "cool-blue",
    tone: "trustworthy, fast-response, local expert",
    placesCategories: ["hvac", "air condition", "heating", "furnace", "cooling"],
  },
  plumbing: {
    trade: "plumbing",
    label: "Plumbing",
    services: [
      "Drain Cleaning",
      "Water Heater Repair",
      "Water Heater Installation",
      "Leak Detection",
      "Pipe Repair",
      "Emergency Plumbing",
    ],
    keywordTemplates: [
      "plumber {city}",
      "emergency plumber {city}",
      "drain cleaning {city}",
      "water heater repair {city}",
      "leak repair {city}",
    ],
    blogTopics: [
      "What to do the moment a pipe bursts",
      "5 signs you need a new water heater",
      "Why does my drain keep clogging?",
      "How to find a hidden water leak before it costs you",
    ],
    pages: ["Home", "Services", "Service Areas", "About", "Reviews", "Contact"],
    theme: "deep-blue",
    tone: "urgent, reliable, available 24/7",
    placesCategories: ["plumb"],
  },
  electrical: {
    trade: "electrical",
    label: "Electrical",
    services: [
      "Electrical Repair",
      "Panel Upgrades",
      "EV Charger Installation",
      "Lighting Installation",
      "Wiring & Rewiring",
      "Generator Installation",
    ],
    keywordTemplates: [
      "electrician {city}",
      "emergency electrician {city}",
      "panel upgrade {city}",
      "ev charger installation {city}",
      "electrical repair {city}",
    ],
    blogTopics: [
      "Signs your home needs an electrical panel upgrade",
      "Is your home's wiring up to code?",
      "What it really costs to install an EV charger",
      "Why your breaker keeps tripping (and when to worry)",
    ],
    pages: ["Home", "Services", "Service Areas", "About", "Reviews", "Contact"],
    theme: "amber",
    tone: "safety-first, certified, dependable",
    placesCategories: ["electric"],
  },
  roofing: {
    trade: "roofing",
    label: "Roofing",
    services: [
      "Roof Repair",
      "Roof Replacement",
      "Storm Damage Repair",
      "Gutter Installation",
      "Roof Inspection",
      "Emergency Roof Tarping",
    ],
    keywordTemplates: [
      "roofing contractor {city}",
      "roof repair {city}",
      "roof replacement {city}",
      "storm damage roof repair {city}",
      "roof inspection {city}",
    ],
    blogTopics: [
      "How to spot roof storm damage from the ground",
      "How long does a roof actually last?",
      "Does homeowners insurance cover roof replacement?",
      "Metal vs. asphalt shingle: which roof is worth it?",
    ],
    pages: ["Home", "Services", "Service Areas", "About", "Reviews", "Contact"],
    theme: "slate",
    tone: "durable, insurance-savvy, free-inspection",
    placesCategories: ["roof"],
  },
  general: {
    trade: "general",
    label: "Local Home Services",
    services: [
      "Service Calls",
      "Installations",
      "Repairs",
      "Routine Maintenance",
      "Emergency Service",
      "Free Estimates",
    ],
    keywordTemplates: [
      "home services {city}",
      "local contractor {city}",
      "{city} home repair",
    ],
    blogTopics: [
      "How to choose a local contractor you can actually trust",
      "5 questions to ask before you hire anyone",
      "Why hiring local matters for home services",
    ],
    pages: ["Home", "Services", "Service Areas", "About", "Reviews", "Contact"],
    theme: "neutral",
    tone: "professional, local, trustworthy",
    placesCategories: [],
  },
};

/** Map a Google Places category (+ business name as a hint) to a trade. */
export function classifyTrade(
  category: string | undefined,
  businessName: string,
): Trade {
  const haystack = `${category ?? ""} ${businessName}`.toLowerCase();
  for (const pack of Object.values(TRADE_PACKS)) {
    if (pack.trade === "general") continue;
    if (pack.placesCategories.some((needle) => haystack.includes(needle))) {
      return pack.trade;
    }
  }
  return "general";
}
