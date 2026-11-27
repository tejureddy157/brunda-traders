
## Goal
Finish the remaining Brunda Traders requests while preserving the existing luxury rice identity, owner portal, no-customer-account policy, and WhatsApp ordering.

## Work
1. **Photo approval:** Use the existing non-generative browser photo tool in the owner product form. Preserve the source photo separately, export a genuinely transparent bag image, validate transparency, and prevent draft or live saves until conversion and owner approval succeed.
2. **Order tracking:** Add no-account tracking for WhatsApp order requests using an unpredictable private tracking link. Validate products and prices against the live catalog, show only safe order status to the link holder, and let the owner manage status in the existing portal.
3. **Luxury polish:** Refine existing storefront motion, product interactions, and details with restrained effects that preserve the paddy-green, harvest-gold, and cream direction; respect reduced-motion settings and phone performance.
4. **Verification:** Recheck public pages and the cart-to-WhatsApp tracking flow, run relevant tests, and confirm the owner upload gate without creating or changing a live product.

## Constraints
- Keep WhatsApp as checkout; online payments are deferred at the user's request.
- Do not add customer accounts or redraw product packaging with generative AI.
- No external image-processing provider is configured; use the existing browser-side processor and report this limitation accurately.
- Keep order PII private; tracking links must not expose customer contact or address details.

## Technical details
- Use an isolated guest-order data path with explicit grants and row-level access rules; public tracking requests must validate the random token and return minimal status fields only.
- Keep Worker-side work within TanStack server-route boundaries and use the Lovable Cloud migration workflow for schema changes.
- Preserve existing products, customer cart behavior, owner authentication, and WhatsApp handoff.
