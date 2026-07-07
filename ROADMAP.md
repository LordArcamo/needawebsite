# needawebsite.ai — Phase Roadmap

Positioning: a **local lead machine** that happens to include a website — not a website builder.
The 30-minute AI build is the hook; Google visibility + calls is why they keep paying $100/$250/$400 a month.

---

## Phase 0 — Foundation ✅ DONE
Goal: prove the magic loop end-to-end, locally, no keys.

- [x] Assessment agent: business name → validated Brief (the data contract)
- [x] Astro site renderer: Brief → ~13 pages incl. `[service] in [city]` SEO pages
- [x] Per-trade design kits (HVAC / plumbing / electrical-dark / roofing / general) — distinct fonts, colors, textures
- [x] Studio front door: type a name → live build animation → embedded preview
- [x] 13-field intake form (specialties, differentiators, story, voice, financing…) → bespoke tailoring
- [x] Real providers wired + env-gated w/ mock fallback: Claude bespoke copy (`claude-sonnet-5`), Google Places + self-hosted photos
- [x] Preview gating: view-only preview + "Claim this website" → $100/$250/$400 tiers
- [x] Site Architect: per-business homepage composition (13-section registry; rule signals from real data + Claude as architect; owner's explicit services respected; pre-architect briefs fall back cleanly)

**Exit: a demo that makes someone say "wait, that's MY business" — reached (pending real keys).**

## Phase 1 — Sellable Demo 🟡 IN PROGRESS (you are here)
Goal: partner can demo to a real prospect and take a check.

- [ ] **API keys in `needawebsite/.env`** ← the only blocker (ANTHROPIC_API_KEY + GOOGLE_PLACES_API_KEY, billing on)
- [ ] Real-business run: California Air Conditioning Systems (Long Beach, CA) — real reviews-driven copy, real photos
- [ ] Multi-site studio: saved client roster (stop overwriting one brief.json), re-open/rebuild per site

**Exit: 3+ real local businesses generated and browsable side-by-side from the roster.**

## Phase 2 — First Paying Customer 💳
Goal: a stranger can pay and get a live site on a real URL.

- [ ] Deploy pipeline: publish per-site to Cloudflare Pages → `biz.needawebsite.ai` subdomains
- [ ] Custom domain connect + registration (Cloudflare Registrar)
- [ ] Working lead capture: contact form → email/SMS to the owner (today it's demo-only)
- [ ] Stripe checkout wired to the Claim CTA (the tiers already shown in studio)
- [ ] Human "approve before publish" gate on AI copy for the first cohort

**Exit: first subscription charged; first customer site live on its own domain.**

## Phase 3 — Retention Engine 🔁
Goal: make cancelling feel like turning off the phone. This defends the $250/$400 tiers.

- [ ] Lead dashboard: "your site got X visits, Y calls this month" (tracking number + form analytics)
- [ ] Recurring SEO/blog cron per tier (auto-publish cadence: monthly / weekly / 2× weekly)
- [ ] Monthly value email to the owner (auto-generated wins report)

**Exit: churn measurably below ~4%/mo; customers cite leads as the reason they stay.**

## Phase 4 — Scale & Moat 🚀
Goal: expand market and average revenue per account.

- [ ] More verticals beyond home services (new trade packs + kits)
- [ ] Google Business Profile management (top tier)
- [ ] Reviews widget, booking, chat add-ons
- [ ] White-label / agency reseller mode

**Exit: repeatable growth without founder-led sales.**
