import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Brief } from "./brief";

/**
 * Site store — the studio's client roster. Every generated business is saved
 * as one JSON file under data/sites/<id>.json holding its Brief (the full
 * regeneration contract) plus the summary the studio UI renders.
 */

const here = dirname(fileURLToPath(import.meta.url));
const SITES_DIR = resolve(here, "../data/sites");

export interface SiteMeta {
  id: string;
  name: string;
  city: string;
  trade: string;
  theme: string;
  pageCount: number;
  areaPages: number;
  createdAt: string;
  updatedAt: string;
}

export interface SavedSite {
  meta: SiteMeta;
  /** The exact summary payload the studio result panel consumes. */
  summary: Record<string, unknown>;
  brief: Brief;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/** Only ever touch files whose name is a clean slug (no path traversal). */
function safeId(id: string): string | null {
  return /^[a-z0-9][a-z0-9-]*$/.test(id) ? id : null;
}

export async function saveSite(
  brief: Brief,
  summary: Record<string, unknown>,
): Promise<SiteMeta> {
  await mkdir(SITES_DIR, { recursive: true });
  const city = brief.business.serviceArea[0] ?? "";
  const id = slugify(`${brief.business.name}-${city}`) || "site";
  const file = join(SITES_DIR, `${id}.json`);

  const now = new Date().toISOString();
  let createdAt = now;
  try {
    const prev = JSON.parse(await readFile(file, "utf8")) as SavedSite;
    createdAt = prev?.meta?.createdAt ?? now;
  } catch {
    // new site
  }

  const meta: SiteMeta = {
    id,
    name: brief.business.name,
    city,
    trade: brief.business.trade,
    theme: brief.site.theme,
    pageCount: Number(summary.pageCount ?? 0),
    areaPages: Number(summary.areaPages ?? brief.seo.serviceAreaPages.length),
    createdAt,
    updatedAt: now,
  };

  const saved: SavedSite = { meta, summary, brief };
  await writeFile(file, JSON.stringify(saved, null, 2) + "\n", "utf8");
  return meta;
}

export async function listSites(): Promise<SiteMeta[]> {
  let files: string[];
  try {
    files = await readdir(SITES_DIR);
  } catch {
    return [];
  }
  const metas: SiteMeta[] = [];
  for (const f of files) {
    if (!f.endsWith(".json")) continue;
    try {
      const saved = JSON.parse(await readFile(join(SITES_DIR, f), "utf8")) as SavedSite;
      if (saved?.meta?.id) metas.push(saved.meta);
    } catch {
      // skip unreadable entries
    }
  }
  return metas.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function getSite(id: string): Promise<SavedSite | null> {
  const clean = safeId(id);
  if (!clean) return null;
  try {
    return JSON.parse(await readFile(join(SITES_DIR, `${clean}.json`), "utf8")) as SavedSite;
  } catch {
    return null;
  }
}

export async function removeSite(id: string): Promise<boolean> {
  const clean = safeId(id);
  if (!clean) return false;
  try {
    await unlink(join(SITES_DIR, `${clean}.json`));
    return true;
  } catch {
    return false;
  }
}
