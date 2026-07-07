import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Load needawebsite/.env if present (Node 22+). No-op when the file is absent,
// so the app runs on mock providers until keys are added.
try {
  process.loadEnvFile(resolve(here, "../.env"));
} catch {
  // no .env — fine, we fall back to mocks
}

export const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY?.trim() ?? "";
export const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY?.trim() ?? "";
export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL?.trim() || "claude-sonnet-5";

export const hasAnthropic = ANTHROPIC_API_KEY.length > 0;
export const hasPlaces = GOOGLE_PLACES_API_KEY.length > 0;
