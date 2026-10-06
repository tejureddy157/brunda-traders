# Architecture rules
- Keep storefront image framing in ProductShot so every catalog view uses the same stable dimensions.
- Optimize and trim converted product images in the browser before storage to preserve transparency without server-native image dependencies.
- Use document scrolling for the admin main area and independently scrollable navigation and tables to avoid nested vertical scroll traps on phones.