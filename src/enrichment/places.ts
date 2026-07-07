import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { GOOGLE_PLACES_API_KEY } from "../env";

export interface PlaceReview {
  author?: string;
  rating?: number;
  text: string;
}

export interface PlaceData {
  name: string;
  category?: string;
  services?: string[];
  hours?: string;
  phone?: string;
  address?: string;
  city: string;
  /** Full service-area list (first entry = primary city). */
  serviceAreas?: string[];
  photos: string[];
  reviewSummary?: string;
  rating?: number;
  reviewsCount?: number;
  reviews?: PlaceReview[];
  editorialSummary?: string;
  website?: string;
  // Manual intake-form fields (used when generating from a profile).
  about?: string;
  specialties?: string;
  differentiators?: string;
  brandVoice?: string;
  financing?: string;
}

export interface PlacesProvider {
  lookup(businessName: string, city: string): Promise<PlaceData | null>;
}

export class MockPlacesProvider implements PlacesProvider {
  async lookup(businessName: string, city: string): Promise<PlaceData> {
    const lower = businessName.toLowerCase();
    let category = "local service business";
    if (/(hvac|air|heating|cooling|furnace)/.test(lower)) category = "HVAC contractor";
    else if (lower.includes("plumb")) category = "Plumber";
    else if (lower.includes("electric")) category = "Electrician";
    else if (lower.includes("roof")) category = "Roofing contractor";

    return {
      name: businessName,
      category,
      hours: "Mon–Sat 7:00 AM – 7:00 PM",
      phone: "(512) 555-0142",
      address: `123 Main St, ${city}`,
      city,
      photos: [
        "https://picsum.photos/seed/nws-team/1200/800",
        "https://picsum.photos/seed/nws-truck/1200/800",
      ],
      reviewSummary:
        "Rated 4.8/5 across 126 Google reviews — customers consistently praise fast response and fair, upfront pricing.",
      rating: 4.8,
      reviewsCount: 126,
    };
  }
}

/**
 * Returns a pre-built profile as-is — used when the studio intake form supplies
 * the business data directly, so no external lookup is needed.
 */
export class StaticPlacesProvider implements PlacesProvider {
  constructor(private data: PlaceData) {}
  async lookup(): Promise<PlaceData> {
    return this.data;
  }
}

export interface GooglePlacesOptions {
  apiKey?: string;
  /** Absolute directory to save downloaded photos into (e.g. site/public/photos). */
  photoDir?: string;
  /** Public URL base that maps to photoDir (e.g. "/photos"). */
  publicBase?: string;
  maxPhotos?: number;
}

/**
 * Real business data from the Google Places API (legacy Find Place + Details).
 * Requires GOOGLE_PLACES_API_KEY with the Places API enabled.
 *
 * Photos are downloaded server-side and self-hosted (into photoDir), so the
 * API key is never exposed in an <img> URL.
 */
export class GooglePlacesProvider implements PlacesProvider {
  private apiKey: string;
  private photoDir?: string;
  private publicBase: string;
  private maxPhotos: number;

  constructor(opts: GooglePlacesOptions = {}) {
    this.apiKey = opts.apiKey ?? GOOGLE_PLACES_API_KEY;
    this.photoDir = opts.photoDir;
    this.publicBase = opts.publicBase ?? "/photos";
    this.maxPhotos = opts.maxPhotos ?? 3;
  }

  async lookup(businessName: string, city: string): Promise<PlaceData | null> {
    const placeId = await this.findPlaceId(`${businessName} ${city}`.trim());
    if (!placeId) return null;
    return this.details(placeId, city);
  }

  private async findPlaceId(query: string): Promise<string | null> {
    const url = new URL("https://maps.googleapis.com/maps/api/place/findplacefromtext/json");
    url.searchParams.set("input", query);
    url.searchParams.set("inputtype", "textquery");
    url.searchParams.set("fields", "place_id");
    url.searchParams.set("key", this.apiKey);

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Places find failed: HTTP ${res.status}`);
    const data = (await res.json()) as any;
    if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      throw new Error(`Places find: ${data.status}${data.error_message ? ` — ${data.error_message}` : ""}`);
    }
    return data?.candidates?.[0]?.place_id ?? null;
  }

  private async details(placeId: string, city: string): Promise<PlaceData> {
    const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
    url.searchParams.set("place_id", placeId);
    url.searchParams.set(
      "fields",
      "name,types,formatted_phone_number,formatted_address,opening_hours,rating,user_ratings_total,reviews,photos,website,editorial_summary",
    );
    url.searchParams.set("key", this.apiKey);

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Places details failed: HTTP ${res.status}`);
    const data = (await res.json()) as any;
    if (data.status && data.status !== "OK") {
      throw new Error(`Places details: ${data.status}${data.error_message ? ` — ${data.error_message}` : ""}`);
    }

    const r = data.result ?? {};
    const reviews: PlaceReview[] = Array.isArray(r.reviews)
      ? r.reviews.slice(0, 5).map((rv: any) => ({ author: rv.author_name, rating: rv.rating, text: rv.text }))
      : [];
    const hours: string | undefined = r.opening_hours?.weekday_text?.join("; ");
    const reviewSummary =
      r.rating && r.user_ratings_total
        ? `Rated ${r.rating}/5 across ${r.user_ratings_total} Google reviews.`
        : undefined;

    const photoRefs: string[] = Array.isArray(r.photos)
      ? r.photos.map((p: any) => p.photo_reference).filter(Boolean).slice(0, this.maxPhotos)
      : [];
    const photos = await this.downloadPhotos(photoRefs, placeId);

    return {
      name: r.name ?? "",
      category: [r.editorial_summary?.overview, ...(r.types ?? [])].filter(Boolean).join(" "),
      hours,
      phone: r.formatted_phone_number,
      address: r.formatted_address,
      city,
      photos,
      reviewSummary,
      rating: r.rating,
      reviewsCount: r.user_ratings_total,
      reviews,
      editorialSummary: r.editorial_summary?.overview,
      website: r.website,
    };
  }

  /** Download up to maxPhotos and self-host them; returns public paths. */
  private async downloadPhotos(refs: string[], placeId: string): Promise<string[]> {
    if (!this.photoDir || refs.length === 0) return [];
    await mkdir(this.photoDir, { recursive: true });
    const base = placeId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 24).toLowerCase() || "place";
    const out: string[] = [];

    for (let i = 0; i < refs.length; i++) {
      try {
        const photoUrl = new URL("https://maps.googleapis.com/maps/api/place/photo");
        photoUrl.searchParams.set("maxwidth", "1600");
        photoUrl.searchParams.set("photo_reference", refs[i]!);
        photoUrl.searchParams.set("key", this.apiKey);

        const res = await fetch(photoUrl);
        if (!res.ok) continue;
        const contentType = res.headers.get("content-type") ?? "image/jpeg";
        const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
        const buffer = Buffer.from(await res.arrayBuffer());
        const file = `${base}-${i}.${ext}`;
        await writeFile(join(this.photoDir, file), buffer);
        out.push(`${this.publicBase}/${file}`);
      } catch {
        // skip a photo that fails to download
      }
    }
    return out;
  }
}
