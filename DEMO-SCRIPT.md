# needawebsite.ai — The Demo Script

Word-for-word, click-by-click. Runs ~8 minutes full, ~2 minutes short.
**SAY** = what comes out of your mouth. **DO** = what your hands do.

---

## Setup (do this before anyone's watching, ~2 min)

Terminal 1:
```bash
cd ~/Agentic/needawebsite/site && npm run dev -- --port 4399
```
Terminal 2:
```bash
cd ~/Agentic/needawebsite && npm run studio
```
Then open **http://localhost:5050** in your browser, full screen.
Sanity check: the page loads and "Your sites" at the bottom shows ~5 saved businesses. That's it — you're loaded.

---

## Beat 1 — The hook (1 min)

**SAY:** "Picture a plumber in Denver. Good business, no website, no time. Watch what happens when I type just his business name."

**DO:** Click the chip **"Rapid Rooter Plumbing · Denver, CO"**. The build animation starts — that's your talking window.

**SAY (over the animation):** "Right now it's assessing the business… detecting what trade it is… writing every page… and building the local SEO — a page for each service he offers, targeted at his city."

**DO:** Result appears.

**SAY:** "Done. Thirteen pages. Live. That took under a minute — an agency takes three weeks and three grand."

## Beat 2 — "It's not a template" (1.5 min)

**DO:** Scroll inside the site preview — show the deep-blue plumbing design, the click-to-call button.

**SAY:** "And here's the thing — this isn't a template with the name swapped."

**DO:** Click **Build another** → scroll to **Your sites** → click **View** on **Bright Spark Electric**.

**SAY:** "Same machine, electrician this time. Look — completely different site. Dark theme, different fonts, different layout. A roofer gets an industrial look, a handyman gets something warmer. Every trade has its own design DNA. Two prospects will never see the same website."

## Beat 3 — The real-client machine (3 min)

**SAY:** "Now — that was from just a name. Here's what happens when a real client gives us fifteen minutes."

**DO:** Click **Build another**. Walk the wizard, typing as you talk (or better: use a business your audience names):
- **Basics:** Golden State Air & Heat · Long Beach, CA · trade HVAC
- **Contact:** phone, and in Hours type **"24/7 — emergency service any time"**
- **Services:** Emergency AC Repair, Ductless Mini-Splits, Heating Tune-Ups · **Areas:** Long Beach CA, Lakewood CA, Signal Hill CA
- **Story:** paste a 2-line origin story, financing "0% for 12 months, 10-yr warranty"
- **Photos:** drop in 2–3 photos
- **Review:** pause here.

**SAY (on the Review step):** "Everything the owner tells us becomes the website. Watch."

**DO:** Click **⚡ Build my website**. When the result lands, point at the numbers.

**SAY:** "Sixteen pages. Nine of them are local SEO pages — every service, in every city he serves. That's how he starts showing up on Google in Lakewood, not just Long Beach."

**DO:** Scroll the preview slowly: emergency strip → numbered services → their story with the big drop cap → financing band → their photos in the gallery.

**SAY:** "He said 24/7 — so the site got an emergency call strip. He offers financing — it got its own section. His story, his photos, his words. The AI *composed* this site for him. That's the difference between us and Wix."

## Beat 4 — The money moment (1 min)

**DO:** Click **🔒 Claim this website** — let the tiers unfold. Say nothing for two seconds.

**SAY:** "So here's the sale. The owner just watched their own business get a better website than the one they don't have. It's real, it's live, it's right in front of them — and there's exactly one button between them and it. A hundred for the site and monthly content. Two-fifty adds weekly content and lead tracking. Four hundred, we run their whole Google presence. They're not buying a website — they're buying showing up on Google and their phone ringing. And no, they can't take the preview home."

## Beat 5 — The roster close (30 sec)

**DO:** Click **Build another**, scroll to **Your sites**.

**SAY:** "And every site we build in a demo gets saved. So imagine the door-knock: we build their site *before* we walk in. 'We already made this for you. Want to see it?' Nobody else opens like that."

---

## The 2-minute version (when that's all you get)

1. Chip-click **Cool Breeze HVAC** → talk over the animation → "under a minute, thirteen pages."
2. Click **🔒 Claim this website** → tiers → the money line.
3. Flip through **Your sites** → "we pre-build your site before we ever call you."

## Questions you'll get (answers)

- **"Is this on the internet right now?"** — "It's running from our machine today; public links are the very next build phase — weeks, not months."
- **"What does it cost you to make one?"** — "Pennies. That's why we can pre-build sites for prospects for free."
- **"Can the owner edit it?"** — "They give us changes and we regenerate today; self-serve editing comes later."
- **"When can someone actually pay?"** — "Checkout's the next phase with the public links. Right now we're taking founding-customer commitments."

## If something breaks mid-demo

- Studio not loading → in Terminal 2: `Ctrl+C`, then `npm run studio` again.
- Site preview blank → in Terminal 1: `Ctrl+C`, then `npm run dev -- --port 4399` again.
- Port stuck → `lsof -ti :5050 | xargs kill` (or `:4399`), then restart the command.
- Worst case: skip building live — open **Your sites** and demo from the saved roster. The story still works.
