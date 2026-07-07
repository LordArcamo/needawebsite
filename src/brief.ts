import { z } from "zod";

/**
 * The Brief is the contract between the assessment agent and everything
 * downstream (site generator, SEO engine). The agent's only job is to
 * produce a valid Brief; the generator's only job is to consume one.
 */

export const TradeSchema = z.enum([
  "hvac",
  "plumbing",
  "electrical",
  "roofing",
  "general",
]);
export type Trade = z.infer<typeof TradeSchema>;

export const ServiceAreaPageSchema = z.object({
  service: z.string(),
  city: z.string(),
  slug: z.string(),
  title: z.string(),
});
export type ServiceAreaPage = z.infer<typeof ServiceAreaPageSchema>;

/**
 * The Site Architect's output: an ordered stack of sections composed from a
 * fixed registry. The registry constrains the agent — it can decide WHICH
 * sections a business earns, their order, variant, and copy, but only from
 * section types the renderer ships. That's what keeps "catered" from
 * becoming "broken".
 */
export const SECTION_TYPES = [
  "hero",
  "trustBar",
  "emergencyBanner",
  "services",
  "whyUs",
  "story",
  "reviews",
  "financing",
  "process",
  "serviceAreas",
  "faq",
  "gallery",
  "ctaBand",
] as const;

export const SiteSectionSchema = z.object({
  type: z.enum(SECTION_TYPES),
  variant: z.string().optional(),
  heading: z.string().optional(),
  body: z.string().optional(),
  items: z
    .array(z.object({ title: z.string(), text: z.string().default("") }))
    .optional(),
});
export type SiteSection = z.infer<typeof SiteSectionSchema>;

export const SitePlanSchema = z.object({
  home: z.array(SiteSectionSchema),
  rationale: z.string().optional(),
});
export type SitePlan = z.infer<typeof SitePlanSchema>;

export const BriefSchema = z.object({
  business: z.object({
    name: z.string(),
    trade: TradeSchema,
    services: z.array(z.string()),
    serviceArea: z.array(z.string()),
    hours: z.string().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    photos: z.array(z.string()),
    reviewSummary: z.string().optional(),
    tone: z.string(),
    existingUrl: z.string().optional(),
  }),
  seo: z.object({
    primaryKeywords: z.array(z.string()),
    serviceAreaPages: z.array(ServiceAreaPageSchema),
    blogTopics: z.array(z.string()),
  }),
  site: z.object({
    pages: z.array(z.string()),
    theme: z.string(),
  }),
  copy: z
    .object({
      heroHeadline: z.string().optional(),
      heroSubhead: z.string().optional(),
      about: z.string().optional(),
      serviceBlurbs: z.record(z.string()).optional(),
    })
    .optional(),
  sitePlan: SitePlanSchema.optional(),
});

export type Brief = z.infer<typeof BriefSchema>;
