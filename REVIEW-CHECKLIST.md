# needawebsite.ai — Project Review Checklist

What a reviewer should walk through, in order, with current status.
Legend: ✅ done & verified · 🟡 partial / works with a caveat · ❌ not built yet (planned phase noted)

---

## 0. Before the review (presenter prep)

- [ ] Start the renderer: `cd site && npm run dev -- --port 4399`
- [ ] Start the studio: `npm run studio` → http://localhost:5050
- [ ] Roster has 4–5 seeded businesses across different trades (it ships with them)
- [ ] Optional but high-impact: add `ANTHROPIC_API_KEY` + `GOOGLE_PLACES_API_KEY` to `.env` and generate one **real** business (California Air Conditioning Systems, Long Beach) so at least one demo site has genuinely AI-written copy and real photos/reviews
- [ ] Have `ROADMAP.md` open for the "what's next" part of the conversation

## 1. The 30-second magic (first impression)

- [x] ✅ Type a business name → live build animation → site appears in under a minute
- [x] ✅ "Skip the details — build instantly from just the name" shortcut works
- [x] ✅ Demo chips (Cool Breeze HVAC, Rapid Rooter, Bright Spark, Joe's) one-click build
- [x] ✅ Result summary: page count, local SEO pages per city, targeting keywords

## 2. The intake wizard (how real client data gets in)

- [x] ✅ 6 small steps — Basics → Contact → Services → Story → Photos → Review — with progress bar, back/next, everything after Basics optional
- [x] ✅ Photo upload: up to 4, thumbnail previews, remove buttons, browser-side downscaling
- [x] ✅ Review step summarizes the whole business before the build button
- [x] ✅ Owner's explicit inputs are respected verbatim (their exact services — no boilerplate padding)

## 3. Output quality — the generated sites (the product)

- [x] ✅ **Per-trade design identity**: HVAC (blueprint blue) / plumbing (deep blue) / electrical (dark + yellow) / roofing (industrial red) / general (editorial serif) — distinct fonts, palettes, textures, not one recolored template
- [x] ✅ **Per-business composition** (Site Architect): sections are *earned* by real signals — 24/7 → emergency strip, financing → financing band, story → story section with drop cap, photos → photo hero + gallery, reviews → trust bar. Bare business ≠ rich business, same pipeline
- [x] ✅ **Local SEO structure**: a page for every service × every city (multi-city verified: 3 services × 3 cities = 9 pages, 16-page site), city-specific titles/slugs/keywords
- [x] ✅ Honest content policy: nothing invented — no fake licenses, awards, or years in business; reviews only if real ones exist
- [x] ✅ Click-to-call everywhere, mobile-responsive layouts, static Astro output (fast by construction)
- [ ] 🟡 Copy quality: currently rule-based/templated fallback — flips to bespoke Claude-written copy + AI-chosen architecture the moment an Anthropic key is present (engine built & wired, ~3–6¢ per site)
- [ ] 🟡 Business data: mock until Google Places key present (then real phone/hours/reviews/photos, photos self-hosted)

## 4. The sales mechanics (why clients pay)

- [x] ✅ Preview is **view-only**: browsable iframe with LIVE PREVIEW badge, no link out of the demo
- [x] ✅ 🔒 "Claim this website" reveals the three tiers — Starter $100 / Growth $250 / Pro $400 per month — framed as content cadence + SEO pages + lead tracking (lead-machine rungs, not website tiers)
- [x] ✅ Client roster: every generated business saved, re-openable, deletable — a demo feels like a client book
- [ ] ❌ Checkout: stubbed ("coming soon") — Stripe wiring is Phase 2
- [ ] ❌ Contact form on generated sites is demo-only (no lead delivery yet) — Phase 2

## 5. Engineering quality (if the reviewer is technical)

- [x] ✅ Repo public on GitHub with README quickstart + phased ROADMAP
- [x] ✅ Clean architecture: one validated **Brief** contract between agent and renderer; Site Architect constrained to a 13-section registry (AI can compose, not break); providers env-gated with mock fallback (zero-key demo always works)
- [x] ✅ TypeScript strict, `tsc --noEmit` clean, production builds green
- [x] ✅ Secrets hygiene: `.env` gitignored, keys never reach client code, Google photos downloaded server-side (key never in an `<img>` URL), upload size caps + payload limits
- [x] ✅ Data-quality guards: "City, ST" normalization, no roster slug forks, pack boilerplate can't fake business signals

## 6. What's honestly not there yet (say it before they ask)

- [ ] ❌ Public deploys — sites live on localhost; Cloudflare Pages + `biz.needawebsite.ai` subdomains are Phase 2's first brick
- [ ] ❌ Custom domains, Stripe billing, working lead capture — Phase 2
- [ ] ❌ Lead dashboard ("your site got X visits, Y calls") + recurring blog cron — Phase 3, the retention engine
- [ ] ❌ Editing an existing site's content from the studio (regenerate-only today)

## 7. Questions the reviewer will ask — prepared answers

- **"Is this real AI or a template?"** → The composition engine is real and runs today; copy is templated *until* the API key lands (built, wired, pennies per site). One real-keyed demo site closes this question — see prep.
- **"Why would a plumber pay $250/mo for this?"** → They're not buying a website; they're buying being found on Google + calls. Tiers map to content cadence, SEO page count, lead tracking. Traffic decays on cancel — that's retention.
- **"What does it cost us per site?"** → ~3–6¢ of Claude (Sonnet 5, cached) + a few cents of Places per real business. Rounding error vs. $100–400/mo.
- **"When can a stranger pay and get a live site?"** → Phase 2: deploy pipeline + Stripe + lead capture. That's the next build block after keys.
- **"What's defensible here?"** → Speed of onboarding (30 min vs agency weeks), per-business composition quality, and the decay-on-cancel SEO retention loop — not the site builder itself.
