import { BriefSchema, type Brief } from "./brief";
import { TRADE_PACKS, classifyTrade } from "./trades";
import type { PlacesProvider } from "./enrichment/places";
import type { SiteScraper } from "./enrichment/scraper";
import type { ContentModel } from "./llm/claude";
import { buildRulePlan, mergePlan } from "./planner";

export interface AssessInput {
  businessName: string;
  city: string;
}

export interface AssessmentAgentDeps {
  places: PlacesProvider;
  scraper: SiteScraper;
  content: ContentModel;
}

/**
 * The assessment agent: enrich -> classify trade -> draft copy -> assemble +
 * validate the Brief. When the content model returns bespoke copy it flows
 * into brief.copy; otherwise the renderer falls back to its templated text.
 */
export async function assess(
  input: AssessInput,
  deps: AssessmentAgentDeps,
): Promise<Brief> {
  const place = await deps.places.lookup(input.businessName, input.city);
  if (!place) {
    throw new Error(
      `No business data found for "${input.businessName}" in ${input.city}`,
    );
  }

  const trade = classifyTrade(place.category, place.name);
  const pack = TRADE_PACKS[trade];

  const scraped = place.website ? await deps.scraper.scrape(place.website) : null;

  // Respect the owner's explicit service list; only pad from the trade pack
  // when the business gave us little or nothing to work with.
  const explicitServices = (place.services ?? []).map((s) => s.trim()).filter(Boolean);
  const services =
    explicitServices.length >= 3
      ? dedupe(explicitServices).slice(0, 8)
      : dedupe([
          ...explicitServices,
          ...pack.services,
          ...(scraped?.extraServices ?? []),
        ]).slice(0, 8);

  // Every city in the service area earns its own [service] × [city] pages —
  // capped so a long list can't explode the build.
  const serviceArea = dedupe(
    place.serviceAreas && place.serviceAreas.length > 0 ? place.serviceAreas : [place.city],
  ).slice(0, 6);

  const copy = await deps.content.draftBriefCopy({
    businessName: place.name,
    pack,
    city: place.city,
    serviceArea,
    services,
    reviewSummary: place.reviewSummary,
    reviews: place.reviews,
    editorialSummary: place.editorialSummary,
    about: place.about,
    specialties: place.specialties,
    differentiators: place.differentiators,
    brandVoice: place.brandVoice,
    financing: place.financing,
  });

  const serviceAreaPages = services.flatMap((service) =>
    serviceArea.map((city) => ({
      service,
      city,
      slug: slugify(`${service}-${city}`),
      title: `${service} in ${city}`,
    })),
  );

  const aboutCopy = copy.about ?? place.about;
  const hasBespoke = Boolean(
    copy.heroHeadline || copy.heroSubhead || aboutCopy || copy.serviceBlurbs,
  );

  // Site Architect: rule baseline from real signals, refined by Claude's
  // proposed composition when one comes back valid.
  const rulePlan = buildRulePlan({ place, pack, services, city: place.city });
  const homePlan = mergePlan(rulePlan, copy.sections);

  const brief: Brief = {
    business: {
      name: place.name,
      trade,
      services,
      serviceArea,
      hours: place.hours,
      phone: place.phone,
      address: place.address,
      photos: place.photos,
      reviewSummary: place.reviewSummary,
      tone: copy.tone,
      existingUrl: place.website,
    },
    seo: {
      primaryKeywords: copy.primaryKeywords,
      serviceAreaPages,
      blogTopics: copy.blogTopics,
    },
    site: {
      pages: pack.pages,
      theme: pack.theme,
    },
    copy: hasBespoke
      ? {
          heroHeadline: copy.heroHeadline,
          heroSubhead: copy.heroSubhead,
          about: aboutCopy,
          serviceBlurbs: copy.serviceBlurbs,
        }
      : undefined,
    sitePlan: { home: homePlan },
  };

  return BriefSchema.parse(brief);
}

function dedupe<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
