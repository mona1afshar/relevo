# RELEVO Functional Mock-up: Build Plan

Delivery 2 of the Digital Business final project. This file is the spec for building the clickable web app with Claude Code. Put it in the root of the repo and ask Claude Code to build from it.

## 1. What the brief requires

- A functional mock-up of the solution as a web app. A clickable prototype is enough: no back end, no real data.
- The audience must follow the main user journey **from first contact to the point where the business captures value**.
- The presentation must also cover: recap + feedback log, how it works (user journey, key features and why), value capture (revenue streams, relationships, channels from the Canvas), and a SMACiT assessment.
- Slides plus a link to the mock-up go on Aula Global. GitHub Pages gives the link.

## 2. Tech decisions (optimised for "due tomorrow")

| Decision | Choice | Why |
| --- | --- | --- |
| Stack | Plain HTML + CSS + vanilla JS, no build step | Nothing to configure, deploys to GitHub Pages as-is |
| Styling | Tailwind via the Play CDN script, plus a small `styles.css` for brand tokens | Fast to style, no build |
| Routing | Single `index.html` with **hash routes** (`#/browse`, `#/listing/carmen`) | GitHub Pages serves no SPA fallback, so hash routes avoid 404s on refresh |
| State | One `state` object in JS, saved to `localStorage`, with a **Reset demo** button | Lets the journey carry over between screens (Carmen pays, her listing goes live, Lucía sees it) |
| Data | Seed data in `data.js` (fictional businesses) | No back end needed |
| Payments | Fake checkout with a visible "Demo: no real payment" label | Shows value capture without collecting anything real |
| Deploy | Repo Settings > Pages > Deploy from branch `main`, folder `/root` | Link like `https://<user>.github.io/relevo/` |

File layout:

```
index.html      shell, header, role switcher, <main id="app">
styles.css      brand colours and small custom styles
data.js         seed listings, Carmen's bakery, Lucía's profile, adviser
app.js          router, state, render functions per screen
assets/         logo, photos (free-licence images only, credited in footer)
```

## 3. Brand

- Colours from the deck: dark green `#2F4F3F` (primary), mid green `#4A8564`, light mint `#D3EADF`, white background, near-black text.
- Font: a condensed bold display font for headings (Bebas Neue or Oswald from Google Fonts) to match the deck titles, and Inter or system sans for body text.
- Logo: the word RELEVO in the heading font.
- Tagline: "Existing options list businesses. RELEVO manages the handover."

## 4. Demo characters and data (all fictional)

- **Carmen** (seller): owner of *Horno San Lorenzo*, a bakery in Madrid. 32 years trading, profitable, retiring next year, no successor. Asking price **€65,000** (matches the deck's average deal).
- **Lucía** (buyer): 34, has worked in bakeries for years, has savings plus needs some financing.
- **Adviser**: one named RELEVO adviser (e.g. "Javier, your RELEVO adviser") assigned per transfer.
- **Other listings** (6 to 8, to make the feed feel real): a café in Valencia, a hardware store in Seville, a hair salon in Bilbao, a bookshop in Zaragoza, a family restaurant in Málaga, a print shop in Barcelona, a florist in Granada. Each with sector, city, years trading, asking price, revenue band, staff count and a verification level. Use invented names only.

Carmen's standardised profile fields (the "dossier"), each marked **Verified** (document uploaded) or **Pending review**:

- Activity and years trading
- Annual revenue (last 3 years) and net result
- Main costs (rent, staff, supplies)
- Assets included (ovens, counters, van, lease)
- Key suppliers
- Staff (number, roles, whether they stay)
- Owner dependence (low / medium / high) and what only Carmen knows
- Reason for sale

## 5. Screens (in journey order)

Global header on every screen: RELEVO logo, nav (Browse, Sell, How it works), and a **"Viewing as" switcher: Visitor / Carmen (seller) / Lucía (buyer) / Adviser**, plus **Reset demo**. The switcher is what makes the live demo smooth.

### P0: the core journey (must have)

**S1. Landing** `#/`
- Hero with tagline and two CTAs: "Sell your business" and "Find a business to take over".
- "How it works" in 3 steps from the deck: **Preparation, Matching, Support**.
- Problem stats strip with sources in small print (from the deck: 224,000 projected self-employed retirements in Spain 2026 to 2028; Reempresa 630 deals in 2025).
- Pricing teaser: free to register and browse, €400 preparation fee, 6% only if the sale closes.

**S2. Seller onboarding wizard** `#/sell`
- 4 steps with a progress bar: (1) Business basics, (2) The numbers, (3) Assets, suppliers and staff, (4) Owner dependence and documents.
- Step 4 shows a documents checklist (tax returns, P&L, lease, equipment list) with fake "Upload" buttons that flip an item to **Verified**.
- A live **profile completeness / verification meter** in the sidebar.
- Prefill with Carmen's data when "Viewing as Carmen" so the demo is fast.

**S3. Pricing and checkout** `#/sell/checkout`  **VALUE CAPTURE #1**
- Two cards: **Free** (register, browse, first interview) and **Preparation package €400** (adviser, standardised dossier, verification, listing in the feed, confidential mode).
- Note under the cards: "Success fee: 6% of the sale price, only if your business is transferred."
- Fake card form with a clear "Demo: no real payment" label. Pay button leads to a confirmation and sets `state.carmen.paid = true`, listing status = Live.

**S4. Marketplace feed** `#/browse`
- Social-style feed of listing cards (deck: "social-style feed").
- Filters: location, sector, investment range, experience required.
- Cards are **anonymised** until the buyer is screened: "Bakery in Madrid, 32 years, €65,000", not the bakery's name. Badges: "Verified dossier", "Adviser-backed".
- Carmen's listing only appears after S3 is paid (or always, if state is reset to "live").

**S5. Listing detail (standardised profile)** `#/listing/horno`
- The dossier sections from section 4, each with a Verified or Pending badge.
- Confidential fields (exact name, address, staff names) shown blurred with a lock: "Unlocks after your screening interview".
- Actions: **Request screening interview** (primary), Save, **Share** (copies link; Social in SMACiT).
- "Compare" chip showing that all listings use the same criteria.

**S6. Buyer screening** `#/screening/horno`
- Short buyer profile form: available capital, financing needed (yes/no, with "Connect me with a partner lender" checkbox, an optional buyer service), sector experience, availability to run the business.
- Interview slot picker (3 to 4 fake time slots), then confirmation: "Your screening interview with Javier is booked".
- Then a demo-only button (visible as Adviser or in a small "Demo controls" panel): **Adviser approves Lucía**, which unlocks the full listing and creates the match.

**S7. Deal room** `#/deal/horno`
- Visible to Carmen, Lucía and the adviser (switch roles to show each view).
- **Progress tracker**: Prepared, Matched, Negotiation, Documents, Signing, Handover, Follow-up.
- **Messages** between Carmen and Lucía with the adviser in the thread (seeded with 3 to 4 messages, plus a working input that appends).
- **Documents** checklist (cloud storage) with the partner professionals: lawyer/notary, accountant, lender.
- **Knowledge transfer plan** (the innovative part): checklist grouped into Production routines, Supplier introductions, Order planning and Customers; handover period of 3 months with a simple week-by-week timeline. Ticking items updates a percentage.
- Button: **Sign and complete transfer**.

**S8. Transfer complete** `#/deal/horno/complete`  **VALUE CAPTURE #2**
- Celebration screen: "Horno San Lorenzo stays open. Carmen retires, Lucía takes over."
- **Fee summary**: sale price €65,000; success fee 6% = €3,900; preparation fee already paid €400; **RELEVO revenue from this deal: €4,300** (matches the deck's break-even unit).
- Post-transfer follow-up scheduled (e.g. 30, 90 and 180 day check-ins), linking to the Canvas "post-transfer follow-up" relationship.

### P1: strong extras (build if time allows)

**S9. Seller dashboard** `#/seller` (Analytics)
- Listing status, views this week, saves, buyer requests, screened buyers, a small bar chart (inline SVG or Chart.js via CDN).
- Confidential mode toggle ("only screened buyers see details").

**S10. Adviser dashboard** `#/adviser` (Analytics)
- Pipeline of transfers by stage, buyers awaiting screening, deals closed this month vs the break-even target of 23 deals/year (about 2 per month).

**S11. How it works / pricing page** `#/how`
- The 3 steps, pricing, FAQ (confidentiality, what "verified" means, GDPR note).

### P2: nice to have
- Notifications bell with a few seeded items.
- "Success stories" strip on the landing page (clearly labelled as illustrative).
- Spanish/English toggle (skip; the class is in English).

## 6. SMACiT hooks to build in, and how to present them

| Pillar | Where it shows in the mock-up | What to say |
| --- | --- | --- |
| **Social** | Social-style feed, Share button, messaging between seller and buyer, LinkedIn as a channel | Reach and trust: two-sided community, referrals, LinkedIn for buyer acquisition |
| **Mobile** | Fully responsive layout; demo one screen on a phone | Owners and buyers check listings and messages on the go |
| **Analytics** | Seller and adviser dashboards, matching by filters, verification meter | Matching algorithm, demand signals for pricing, pipeline vs break-even |
| **Cloud** | Document checklist and storage in the deal room, hosted platform | Secure shared dossier, accessible to lawyer, accountant and lender |
| **IoT** | Not in the mock-up | Honest answer: low relevance today. Future: connected POS/till data to auto-verify revenue in the dossier |

## 7. Acceptance checklist (test before presenting)

- [ ] Whole journey S1 to S8 clickable with no dead ends and no console errors
- [ ] Role switcher changes the view correctly; Reset demo restores the starting state
- [ ] Carmen's listing goes live only after the €400 checkout
- [ ] Confidential fields locked before screening, unlocked after adviser approval
- [ ] Fee maths on S8: 65,000 x 6% = 3,900; + 400 = 4,300
- [ ] Works on a phone-width screen
- [ ] Refreshing on any hash route still works on GitHub Pages
- [ ] Every image is free-licence and credited; stats have sources in small print
- [ ] Footer: "Prototype for a university project. Fictional data. No real payments."

## 8. Build order and time budget (about 5 to 6 hours)

1. Shell, router, state, role switcher, brand (45 min)
2. S1 Landing and S4 Feed with seed data (60 min)
3. S5 Listing detail with verified badges and locked fields (45 min)
4. S2 Onboarding wizard and S3 Checkout (60 min)
5. S6 Screening and S7 Deal room with knowledge transfer plan (75 min)
6. S8 Transfer complete (20 min)
7. Deploy to GitHub Pages and test the checklist (30 min)
8. P1 dashboards if time remains

## 9. Prompt to paste into Claude Code

> Build the RELEVO functional mock-up described in RELEVO_MOCKUP_PLAN.md in this repo. Use plain HTML, CSS and vanilla JS with Tailwind via CDN, hash-based routing and localStorage state, so it deploys to GitHub Pages with no build step. Build the P0 screens S1 to S8 first in the order of section 8, then the P1 screens if time allows. Use the brand in section 3 and the fictional data in section 4. Keep all content in English. After each screen, check it in the browser and fix any console errors. Finish by running through the acceptance checklist in section 7.

## 10. Demo script outline (10 to 12 minutes)

1. Recap and feedback log (1.5 min): one slide with the business model and a table of Delivery 1 feedback and the change made.
2. Seller journey as Carmen (3 min): Landing, Sell, onboarding wizard (prefilled), documents turn Verified, checkout €400 (**value capture #1**).
3. Buyer journey as Lucía (3 min): Feed, filters, anonymised card, listing detail with locked fields, request screening, book slot, adviser approves, details unlock.
4. Deal room (2 min): messages, documents with partners, knowledge transfer plan ticks, sign.
5. Transfer complete (1 min): fee breakdown, €4,300 per deal, link to break-even of 23 deals (**value capture #2**).
6. SMACiT (1.5 min): one slide using the table in section 6, pointing back to the screens just shown.

## 11. Reminders

- **AI disclosure**: the brief requires the written plan (Delivery 3) to state which AI tools were used and for what. Note now that this plan and the mock-up were built with Claude / Claude Code.
- **Everyone answers questions**: every member should click through the full journey once before the presentation.
- **Feedback log**: Delivery 2 must show the Delivery 1 feedback and what changed. Collect it before building, in case it changes a screen.
