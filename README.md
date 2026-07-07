# needawebsite.ai

**Type a business name. Get a live, SEO-ready website — composed by AI, in minutes.**

A subscription product for local home-service businesses (HVAC, plumbing, electrical, roofing, and more): an AI assessment agent turns a business's real data into a complete website with per-city local SEO pages, positioned as a *local lead machine* — the site is the artifact, getting found on Google is the product.

## How it works

```
Assess → Architect → Generate → Preview (gated) → Claim ($100/$250/$400 per month)
```

1. **Assessment agent** (`src/agent.ts`) — takes a business name + city (or a full intake profile) and produces a validated **Brief**: the single contract between data and rendering.
2. **Site Architect** (`src/planner.ts` + `src/llm/claude.ts`) — composes a per-business homepage from a 13-section registry based on *real signals* (24/7 service, financing, story, reviews, photos). No two businesses get the same stack. With an Anthropic key, Claude architects the composition and writes bespoke copy; without one, a rule-based planner + templated copy keep everything working.
3. **Renderer** (`site/`, Astro) — builds ~10–20 static pages per site: home, services, `[service] in [city]` pages for **every** service × city, about, reviews, contact, blog. Five per-trade design kits (fonts, palettes, textures, light/dark).
4. **Studio** (`src/studio/`) — the local front door: a 6-step intake wizard (with optional photo uploads), live build animation, a gated **view-only preview** with a "Claim this website" pricing CTA, and a saved-sites roster.

## Quickstart

```bash
npm install && (cd site && npm install)

# terminal 1 — the generated-site renderer (http://localhost:4399)
cd site && npm run dev -- --port 4399

# terminal 2 — the studio front door (http://localhost:5050)
npm run studio
```

Or generate from the CLI:

```bash
npm run generate -- "Cool Breeze HVAC" "Austin, TX"
```

## API keys (optional but recommended)

Runs fully on mocks with **zero keys**. Add real providers via `.env` in the repo root:

```
ANTHROPIC_API_KEY=...      # bespoke copy + AI site architecture (claude-sonnet-5 by default)
GOOGLE_PLACES_API_KEY=...  # real business data: phone, hours, reviews, photos (Places API + billing)
```

Never commit `.env` (it's gitignored).

## Layout

```
src/            agent, planner, providers, pipeline, studio server
site/           Astro renderer: section components, design kits, pages
data/sites/     saved roster (one JSON per generated business)
ROADMAP.md      phased plan: demo → first paying customer → retention → scale
```
