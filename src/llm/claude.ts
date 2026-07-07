import Anthropic from "@anthropic-ai/sdk";
import type { TradePack } from "../trades";
import type { PlaceReview } from "../enrichment/places";
import { ANTHROPIC_API_KEY, ANTHROPIC_MODEL } from "../env";

export interface BriefCopy {
  tone: string;
  primaryKeywords: string[];
  blogTopics: string[];
  // Bespoke fields — only the real model fills these; the mock leaves them
  // undefined so the renderer falls back to its templated copy.
  heroHeadline?: string;
  heroSubhead?: string;
  about?: string;
  serviceBlurbs?: Record<string, string>;
  /** Proposed homepage composition — validated by the agent via mergePlan. */
  sections?: unknown;
}

export interface DraftBriefCopyInput {
  businessName: string;
  pack: TradePack;
  city: string;
  serviceArea: string[];
  services: string[];
  reviewSummary?: string;
  reviews?: PlaceReview[];
  editorialSummary?: string;
  about?: string;
  specialties?: string;
  differentiators?: string;
  brandVoice?: string;
  financing?: string;
}

export interface ContentModel {
  draftBriefCopy(input: DraftBriefCopyInput): Promise<BriefCopy>;
}

export class MockContentModel implements ContentModel {
  async draftBriefCopy(input: DraftBriefCopyInput): Promise<BriefCopy> {
    const { pack, city } = input;
    return {
      tone: pack.tone,
      primaryKeywords: pack.keywordTemplates.map((t) => t.replace("{city}", city)),
      blogTopics: pack.blogTopics,
    };
  }
}

const SYSTEM_PROMPT = `You are a senior conversion copywriter who specializes in websites for local home-services businesses (HVAC, plumbing, electrical, roofing, handyman). You write specific, credible, locally-grounded copy — never generic filler, never "committed to excellence" cliches.

You will receive JSON describing ONE real business (name, trade, city, services, and any real Google reviews / editorial summary).

Return ONLY a JSON object (no markdown fences, no prose) with exactly these keys:
{
  "tone": string,            // 3-6 word voice description
  "heroHeadline": string,    // punchy and specific, <= 9 words; may reference the city/trade
  "heroSubhead": string,     // one sentence: concrete value + proof
  "about": string,           // two short paragraphs specific to THIS business; weave in real review themes if provided
  "serviceBlurbs": object,   // one key per provided service name -> a 1-2 sentence specific description
  "primaryKeywords": array,  // 5 local SEO keywords, each including the city
  "blogTopics": array,       // 4 helpful, specific blog post titles
  "sections": array          // the homepage COMPOSITION you architect for THIS business — see below
}

You are also the site architect: "sections" is the ordered homepage stack, 6-10 entries, each
{"type": string, "variant"?: string, "heading"?: string, "body"?: string, "items"?: [{"title": string, "text": string}]}.
Allowed types (ONLY these): hero, trustBar, emergencyBanner, services, whyUs, story, reviews, financing, process, serviceAreas, faq, gallery, ctaBand.
Variants: hero = "split" | "banner" | "story"; services = "grid" | "list".
Architecture rules — compose for the business, not a template:
- Include a section ONLY if the input earns it: financing only if financing/warranty input exists; emergencyBanner only for true 24/7 or emergency service; story only if an about/history is provided; gallery only if 2+ photos; trustBar and reviews only if real ratings/reviews exist.
- For "reviews", put the real provided quotes in items (title = reviewer name, text = quote). Never fabricate quotes.
- "faq": 3-4 real questions answered from the input (hours, service area, financing, emergencies). "process": 3-4 steps in items describing how THIS business works a job. "whyUs": items from the owner's differentiators/specialties.
- hero comes first; end with ctaBand; always include serviceAreas somewhere after services.
- Write every heading/body bespoke to the business and city — never generic filler.

Rules: Use the business's actual name and city. If reviews are provided, reflect their real themes (speed, pricing, professionalism) honestly. If specialties, differentiators, an about blurb, or a brand voice are provided, lead with them — they are the owner's own words. Do NOT invent licenses, awards, years in business, or guarantees not present in the input. Warm, trustworthy, concrete.`;

function extractJson(text: string): any {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1]! : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) return {};
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return {};
  }
}

export class ClaudeContentModel implements ContentModel {
  private client: Anthropic;
  constructor(
    apiKey: string = ANTHROPIC_API_KEY,
    private model: string = ANTHROPIC_MODEL,
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async draftBriefCopy(input: DraftBriefCopyInput): Promise<BriefCopy> {
    const payload = {
      business: input.businessName,
      trade: input.pack.label,
      city: input.city,
      services: input.services,
      reviewSummary: input.reviewSummary,
      reviews: (input.reviews ?? []).map((r) => r.text).slice(0, 5),
      editorialSummary: input.editorialSummary,
      about: input.about,
      specialties: input.specialties,
      differentiators: input.differentiators,
      brandVoice: input.brandVoice,
      financing: input.financing,
    };

    const message = await this.client.messages.create({
      model: this.model,
      max_tokens: 2000,
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: `Business data:\n${JSON.stringify(payload, null, 2)}\n\nReturn ONLY the JSON object.`,
        },
      ],
    });

    const text = message.content.map((b: any) => (b.type === "text" ? b.text : "")).join("");
    const parsed = extractJson(text);

    const fallbackKeywords = input.pack.keywordTemplates.map((t) => t.replace("{city}", input.city));
    return {
      tone: typeof parsed.tone === "string" ? parsed.tone : input.pack.tone,
      primaryKeywords: Array.isArray(parsed.primaryKeywords) ? parsed.primaryKeywords : fallbackKeywords,
      blogTopics: Array.isArray(parsed.blogTopics) ? parsed.blogTopics : input.pack.blogTopics,
      heroHeadline: typeof parsed.heroHeadline === "string" ? parsed.heroHeadline : undefined,
      heroSubhead: typeof parsed.heroSubhead === "string" ? parsed.heroSubhead : undefined,
      about: typeof parsed.about === "string" ? parsed.about : undefined,
      serviceBlurbs:
        parsed.serviceBlurbs && typeof parsed.serviceBlurbs === "object" ? parsed.serviceBlurbs : undefined,
      sections: Array.isArray(parsed.sections) ? parsed.sections : undefined,
    };
  }
}
