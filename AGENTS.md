# Architecture rules
- Keep storefront image framing in ProductShot so every catalog view uses the same stable dimensions.
- Optimize and trim converted product images in the browser before storage to preserve transparency without server-native image dependencies.
- Keep uploaded source previews separate from publishable image URLs and block saving until conversion succeeds, so failed conversion cannot publish an original backdrop.
- Use document scrolling for the admin main area and independently scrollable navigation and tables to avoid nested vertical scroll traps on phones.
- Scope the owner palette and legacy utility aliases to admin-shell/admin-login so storefront colors stay unchanged.
- Validate transparent pixels before storing converted bags so opaque AI outputs cannot be published.
- Use unguessable guest tracking tokens and status-only public results so order contact details stay private without customer accounts.