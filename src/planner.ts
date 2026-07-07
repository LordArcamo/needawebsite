import type { SiteSection } from "./brief";
import { SECTION_TYPES, SiteSectionSchema } from "./brief";
import type { PlaceData } from "./enrichment/places";
import type { TradePack } from "./trades";

/**
 * The rule half of the Site Architect. Derives a baseline section stack from
 * the business's REAL signals (hours, financing, story, reviews, photos,
 * service count) so every business gets a different composition even with no
 * API keys. When Claude proposes a stack, mergePlan() validates it against
 * the registry and fills gaps from this baseline.
 */

export interface PlanInput {
  place: PlaceData;
  pack: TradePack;
  services: string[];
  city: string;
}

// Signals come ONLY from the business's real fields — never from the trade
// pack's boilerplate services, which would trip e.g. the 24/7 signal for
// every business in a trade.
function signalText(place: PlaceData): string {
  return [
    place.hours,
    place.specialties,
    place.differentiators,
    place.about,
    place.editorialSummary,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function splitFragments(value: string | undefined, max: number): string[] {
  if (!value) return [];
  return value
    .split(/[,\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2)
    .slice(0, max)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

export function buildRulePlan(input: PlanInput): SiteSection[] {
  const { place, pack, services, city } = input;
  const txt = signalText(place);

  const is247 = /24\/7|24 hours|24-hour|emergency/.test(txt);
  const financing = place.financing?.trim();
  const storyText = place.about?.trim();
  const hasStory = Boolean(storyText && storyText.length > 80) || /family|since (19|20)\d{2}|generation/.test(txt);
  const hasRating = Boolean(place.rating && place.reviewsCount);
  const quotes = (place.reviews ?? []).filter((r) => r.text && r.text.length > 40).slice(0, 2);
  const photos = place.photos ?? [];

  const heroVariant = hasStory && pack.trade === "general" ? "story" : is247 && photos.length > 0 ? "banner" : "split";
  const servicesVariant = services.length >= 6 ? "grid" : "list";

  const whyItems = [
    ...splitFragments(place.differentiators, 3),
    ...splitFragments(place.specialties, 2),
  ];
  if (whyItems.length === 0) {
    whyItems.push(...splitFragments(pack.tone, 3).map((t) => `${t} service`));
    whyItems.push("Upfront, honest pricing — no surprises");
  }

  const faqItems: { title: string; text: string }[] = [];
  if (place.hours) faqItems.push({ title: "What are your hours?", text: place.hours });
  if (is247) faqItems.push({ title: "Do you offer emergency service?", text: `Yes — ${place.name} is available for emergencies. Call ${place.phone ?? "us"} any time.` });
  if (financing) faqItems.push({ title: "Do you offer financing or warranties?", text: financing });
  const areaList = place.serviceAreas?.length ? place.serviceAreas.join(", ") : city;
  faqItems.push({ title: "Do you serve my area?", text: `We serve ${areaList} and nearby neighborhoods. If you're close, call us — we'll tell you straight.` });

  const plan: SiteSection[] = [{ type: "hero", variant: heroVariant }];

  if (is247) plan.push({ type: "emergencyBanner" });
  if (hasRating) plan.push({ type: "trustBar" });

  plan.push({ type: "services", variant: servicesVariant, heading: "Our Services" });
  plan.push({
    type: "whyUs",
    heading: `Why ${city} calls ${place.name}`,
    items: whyItems.map((title) => ({ title, text: "" })),
  });

  if (hasStory) plan.push({ type: "story", heading: `The ${place.name} story`, body: storyText });
  if (financing) plan.push({ type: "financing", heading: "Financing & guarantees", body: financing });
  if (photos.length >= 2) plan.push({ type: "gallery", heading: "Our work" });
  if (quotes.length > 0 || place.reviewSummary) {
    plan.push({
      type: "reviews",
      heading: "What customers say",
      items: quotes.map((q) => ({ title: q.author ?? "Verified customer", text: q.text })),
    });
  }

  plan.push({ type: "serviceAreas", heading: "Areas We Serve" });
  if (faqItems.length >= 2) plan.push({ type: "faq", heading: "Common questions", items: faqItems.slice(0, 4) });
  plan.push({ type: "ctaBand" });

  return plan;
}

/**
 * Merge Claude's proposed stack with the rule baseline: keep Claude's
 * composition when it's substantial and valid, enforce invariants (hero
 * first, serviceAreas present, ctaBand last), fill missing copy defaults
 * from the baseline by section type.
 */
export function mergePlan(rulePlan: SiteSection[], proposed: unknown): SiteSection[] {
  const valid: SiteSection[] = [];
  if (Array.isArray(proposed)) {
    for (const raw of proposed) {
      const parsed = SiteSectionSchema.safeParse(raw);
      if (parsed.success) valid.push(parsed.data);
    }
  }

  let plan = valid.length >= 4 ? valid : [...rulePlan];

  // fill gaps: any baseline copy (heading/body/items) missing from Claude's version
  const baseline = new Map(rulePlan.map((s) => [s.type, s]));
  plan = plan.map((s) => {
    const base = baseline.get(s.type);
    if (!base) return s;
    return {
      ...s,
      variant: s.variant ?? base.variant,
      heading: s.heading ?? base.heading,
      body: s.body ?? base.body,
      items: s.items && s.items.length > 0 ? s.items : base.items,
    };
  });

  // invariants
  if (plan[0]?.type !== "hero") {
    const hero = plan.find((s) => s.type === "hero") ?? baseline.get("hero") ?? { type: "hero" as const };
    plan = [hero, ...plan.filter((s) => s.type !== "hero")];
  }
  if (!plan.some((s) => s.type === "serviceAreas")) {
    plan.splice(Math.max(plan.length - 1, 1), 0, baseline.get("serviceAreas") ?? { type: "serviceAreas" });
  }
  plan = plan.filter((s) => s.type !== "ctaBand");
  plan.push(baseline.get("ctaBand") ?? { type: "ctaBand" });

  // dedupe consecutive repeats and cap length
  plan = plan.filter((s, i) => i === 0 || s.type !== plan[i - 1]!.type).slice(0, 12);

  return plan;
}

export const SECTION_REGISTRY = SECTION_TYPES;
