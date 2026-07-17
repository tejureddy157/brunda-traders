
## Goal
Rebuild the Home page and supporting pages of this project to match `brundatraders.bolt.host` — same content, same brands (Bullet Brand, Brunda Bullet, Life Line, Brunda Gold), same sections, same features (AI recommender, bulk calculator, wholesale form). Keep our existing admin portal, cart, auth, and Lovable Cloud backend intact.

## Sections to build (single scrolling Home + dedicated pages)

Home (`/`):
1. Announcement bar (phone / email) + sticky header with nav (Home, Products, About Us, Bulk Calculator, AI Recommend, Contact) + Cart
2. Hero — video/image background, "From Our Farmers to Your Family", CTAs, animated stats strip (Years, Farmers, Customers, Tons, Districts, Rating)
3. Premium Rice Brands — 4 product cards (Bullet Brand, Brunda Bullet, Life Line, Brunda Gold) with badges, star ratings, feature chips, MRP/discount, Add to Cart
4. Farm to Table — 9-step process grid with icons + images + stat under each
5. Rice Comparison table — grain length, aroma, softness, best uses, nutrition, cooking time
6. AI Recommendation — pick dish (Daily Meals, Idli/Dosa, Biryani, Pongal, Hotel, Pulao) → Lovable AI returns best variety + reasoning
7. Bulk Order Calculator — establishment type × meals/day → monthly kg + estimated cost + WhatsApp CTA
8. Wholesale Partner Program — benefits grid + application form (writes to `leads`)
9. Live Activity — animated "orders today / this week / kg shipped" + rolling recent orders feed
10. Trust / certifications — FSSAI, ISO, AGMARK, GST + brand list
11. About / Our Story block
12. Gallery strip
13. Why Choose Us — 8 tiles
14. Testimonials — 4 customer cards + rating stats
15. Contact — info cards + enquiry form (writes to `leads`)
16. Footer

Dedicated pages (reuse Home sections but standalone):
- `/products` — full grid of the 4 YPR brands (variants by weight)
- `/about` — story, mill info, certifications
- `/bulk-calculator` — full calculator page
- `/ai-recommend` — full AI recommender
- `/contact` — full contact + enquiry
- Keep existing `/cart`, `/checkout`, `/login`, `/register`, `/admin/*`

## Data / backend
- Seed `products` table with the 4 YPR brands (Bullet Brand 26kg, Brunda Bullet 25kg, Life Line 26kg, Brunda Gold 26kg) via a new migration; keep admin CRUD working
- Wholesale form + Enquiry form → insert into existing `leads` table
- Live Activity feed = animated mock data (no real orders needed on public page)
- AI Recommendation → `createServerFn` calling Lovable AI Gateway (`google/gemini-3-flash-preview`), returns JSON `{ brand, reason, cookingTip }`

## Assets
Generate 4 product pack images (Bullet Brand silver 4D, Brunda Bullet, Life Line, Brunda Gold), a hero background (paddy field), and reuse existing gallery images. All uploaded via `lovable-assets`.

## Design
Keep existing Forest & Moss palette (deep green + gold) — it already matches the reference site closely. Lora serif headings + Nunito Sans body stays. Add subtle count-up animations for stats and a marquee for the live orders feed.

## Out of scope for this pass
- Real-time WhatsApp/email notifications on order events (already scaffolded elsewhere; not part of the visual rebuild)
- Re-implementing admin portal (kept as-is)

## Delivery
One large batch: new/updated route files, a `lib/ypr-products.ts` catalog, a `lib/ai-recommend.functions.ts` server function, one migration to seed products, generated product images, and a rebuilt `routes/index.tsx` composed of section components under `src/components/site/sections/`.

Reply **go** to build it, or tell me which sections to drop/prioritize.
