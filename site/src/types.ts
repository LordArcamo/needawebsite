export type Trade = "hvac" | "plumbing" | "electrical" | "roofing" | "general";

export interface ServiceAreaPage {
  service: string;
  city: string;
  slug: string;
  title: string;
}

export type SectionType =
  | "hero"
  | "trustBar"
  | "emergencyBanner"
  | "services"
  | "whyUs"
  | "story"
  | "reviews"
  | "financing"
  | "process"
  | "serviceAreas"
  | "faq"
  | "gallery"
  | "ctaBand";

export interface SiteSection {
  type: SectionType;
  variant?: string;
  heading?: string;
  body?: string;
  items?: { title: string; text: string }[];
}

export interface Brief {
  business: {
    name: string;
    trade: Trade;
    services: string[];
    serviceArea: string[];
    hours?: string;
    phone?: string;
    address?: string;
    photos: string[];
    reviewSummary?: string;
    tone: string;
    existingUrl?: string;
  };
  seo: {
    primaryKeywords: string[];
    serviceAreaPages: ServiceAreaPage[];
    blogTopics: string[];
  };
  site: {
    pages: string[];
    theme: string;
  };
  copy?: {
    heroHeadline?: string;
    heroSubhead?: string;
    about?: string;
    serviceBlurbs?: Record<string, string>;
  };
  sitePlan?: {
    home: SiteSection[];
    rationale?: string;
  };
}
