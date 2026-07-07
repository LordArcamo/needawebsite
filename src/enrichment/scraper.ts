/**
 * Optional enrichment from a business's existing website / socials. The real
 * implementation will fetch + parse the page for extra services and an "about"
 * blurb. Mock returns nothing so the agent runs without network access.
 */

export interface ScrapedSite {
  url: string;
  extraServices: string[];
  about?: string;
}

export interface SiteScraper {
  scrape(url: string): Promise<ScrapedSite | null>;
}

// Real scraper plugs in here later (fetch + parse the existing site).

export class MockSiteScraper implements SiteScraper {
  async scrape(url: string): Promise<ScrapedSite | null> {
    if (!url) return null;
    return { url, extraServices: [], about: undefined };
  }
}
