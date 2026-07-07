import { createServer, type IncomingMessage } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runAssessment, runAssessmentFromProfile, writeBriefToSite, SITE_PHOTOS_DIR } from "../pipeline";
import { saveSite, listSites, getSite, removeSite } from "../store";
import type { Brief } from "../brief";

/**
 * The "studio" — needawebsite.ai's local front door. Serves a single-page UI,
 * a generate endpoint that runs the assessment agent, and a saved-sites
 * roster (every build is persisted; activating a saved site loads its Brief
 * back into the live Astro renderer).
 */

const here = dirname(fileURLToPath(import.meta.url));
const INDEX_PATH = resolve(here, "index.html");
const PORT = Number(process.env.PORT ?? 5050);
const SITE_URL = process.env.SITE_URL ?? "http://localhost:4399";

// Static pages in the renderer (home, services, areas index, about, reviews,
// contact, blog) — plus one page per service-area.
const STATIC_PAGE_COUNT = 7;

function summaryFor(brief: Brief): Record<string, unknown> {
  return {
    name: brief.business.name,
    trade: brief.business.trade,
    theme: brief.site.theme,
    services: brief.business.services,
    serviceArea: brief.business.serviceArea,
    areaPages: brief.seo.serviceAreaPages.length,
    pageCount: STATIC_PAGE_COUNT + brief.seo.serviceAreaPages.length,
    keywords: brief.seo.primaryKeywords,
    blogTopics: brief.seo.blogTopics,
  };
}

function json(res: import("node:http").ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

const MAX_BODY_BYTES = 30_000_000; // uploads are downscaled client-side; this is a safety cap

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > MAX_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolveBody(data));
    req.on("error", reject);
  });
}

/**
 * Persist uploaded photo data-URLs to the site's public dir and return their
 * public paths. Only image data-URLs are accepted; anything else is skipped.
 */
async function saveUploadedPhotos(raw: unknown, nameBase: string): Promise<string[]> {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const slug =
    nameBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "site";
  await mkdir(SITE_PHOTOS_DIR, { recursive: true });

  const out: string[] = [];
  for (const [i, item] of raw.slice(0, 4).entries()) {
    const dataUrl = typeof item === "string" ? item : (item as any)?.dataUrl;
    if (typeof dataUrl !== "string") continue;
    const match = dataUrl.match(/^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) continue;
    const ext = match[1] === "png" ? "png" : match[1] === "webp" ? "webp" : "jpg";
    const buffer = Buffer.from(match[2]!, "base64");
    if (buffer.length === 0 || buffer.length > 8_000_000) continue;
    const file = `${slug}-u${i}.${ext}`;
    await writeFile(join(SITE_PHOTOS_DIR, file), buffer);
    out.push(`/photos/${file}`);
  }
  return out;
}

const server = createServer(async (req, res) => {
  try {
    const url = req.url ?? "/";

    if (req.method === "GET" && (url === "/" || url === "/index.html")) {
      const html = (await readFile(INDEX_PATH, "utf8")).replaceAll("__SITE_URL__", SITE_URL);
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }

    if (req.method === "POST" && url === "/api/generate") {
      const body = await readBody(req);
      let payload: any = {};
      try {
        payload = JSON.parse(body || "{}");
      } catch {
        return json(res, 400, { ok: false, error: "Invalid JSON" });
      }

      let brief: Brief;
      if (payload.mode === "profile" && payload.profile) {
        const p = payload.profile;
        if (!String(p.businessName ?? "").trim() || !String(p.city ?? "").trim()) {
          return json(res, 400, { ok: false, error: "businessName and city are required" });
        }
        p.photos = await saveUploadedPhotos(p.photos, `${p.businessName}-${p.city}`);
        brief = await runAssessmentFromProfile(p);
      } else {
        const businessName = String(payload.businessName ?? "").trim();
        const city = String(payload.city ?? "").trim();
        if (!businessName || !city) {
          return json(res, 400, { ok: false, error: "businessName and city are required" });
        }
        brief = await runAssessment(businessName, city);
      }

      await writeBriefToSite(brief);
      const summary = summaryFor(brief);
      const meta = await saveSite(brief, summary);

      return json(res, 200, { ok: true, siteUrl: SITE_URL, siteId: meta.id, summary });
    }

    if (req.method === "GET" && url === "/api/sites") {
      return json(res, 200, { ok: true, sites: await listSites() });
    }

    const activateMatch = url.match(/^\/api\/sites\/([a-z0-9-]+)\/activate$/);
    if (req.method === "POST" && activateMatch) {
      const saved = await getSite(activateMatch[1]!);
      if (!saved) return json(res, 404, { ok: false, error: "Site not found" });
      await writeBriefToSite(saved.brief);
      return json(res, 200, {
        ok: true,
        siteUrl: SITE_URL,
        siteId: saved.meta.id,
        summary: saved.summary,
      });
    }

    const siteMatch = url.match(/^\/api\/sites\/([a-z0-9-]+)$/);
    if (req.method === "DELETE" && siteMatch) {
      const removed = await removeSite(siteMatch[1]!);
      return json(res, removed ? 200 : 404, removed ? { ok: true } : { ok: false, error: "Site not found" });
    }

    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  } catch (err) {
    json(res, 500, { ok: false, error: err instanceof Error ? err.message : String(err) });
  }
});

server.listen(PORT, () => {
  console.log(`needawebsite studio → http://localhost:${PORT}`);
  console.log(`  previewing site renderer at ${SITE_URL}`);
});
