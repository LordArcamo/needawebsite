import briefJson from "./brief.json";
import type { Brief, SiteSection, Trade } from "../types";

export const brief = briefJson as Brief;

/** Classic composition for briefs generated before the Site Architect. */
export const DEFAULT_PLAN: SiteSection[] = [
  { type: "hero", variant: "split" },
  { type: "services", variant: "grid", heading: "Our Services" },
  { type: "serviceAreas", heading: "Areas We Serve" },
  { type: "reviews", heading: "What customers say" },
  { type: "ctaBand" },
];

export const phoneDigits = (brief.business.phone ?? "").replace(/\D/g, "");
export const phoneHref = phoneDigits ? `tel:${phoneDigits}` : "/contact";

const TRADE_NOUN: Record<Trade, string> = {
  hvac: "HVAC & AC Experts",
  plumbing: "Plumbing Pros",
  electrical: "Licensed Electricians",
  roofing: "Roofing Specialists",
  general: "Home Service Pros",
};
export const tradeNoun = TRADE_NOUN[brief.business.trade] ?? TRADE_NOUN.general;

export const primaryCity = brief.business.serviceArea[0] ?? "your area";
