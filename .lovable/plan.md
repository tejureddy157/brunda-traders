## Admin Portal — Implementation Plan

Building a complete admin portal alongside the existing customer site. This is a large scope; I'll break it into reviewable phases and confirm before starting.

---

### Phase A — Auth Split & Role System (foundation)

**Database (migration):**
- `app_role` enum: `super_admin`, `inventory_manager`, `sales_manager`, `customer`
- `user_roles` table (separate from profiles) + `has_role()` security-definer function
- Add columns/tables needed for the rest: `products` extended (`wholesale_price_inr`, `sku`, `stock_qty`, `min_stock_threshold`, `status`), `stock_history`, `notifications`, `wishlist`, `addresses`
- Update `orders` RLS so admins can read/update all orders
- RLS policies using `has_role()` everywhere

**Routes:**
- `/login` and `/register` → customer-only (rename current `/auth`, keep `/auth` as redirect)
- `/admin/login` → admin-only auth page with distinct dark UI
- `/admin/_layout` → guard: must be signed in AND have an admin role; otherwise redirect to `/admin/login`
- Customer `/account` becomes hub: profile, orders, wishlist, addresses, track order

---

### Phase B — Admin Dashboard

- `/admin/dashboard` with stat cards (Revenue, Orders, Customers, Products, Low Stock, Pending)
- Weekly sales chart (Mon–Sun, revenue + orders) using `recharts`
- Monthly sales chart (Jan–Dec, revenue + orders + growth %)
- Server functions: `getAdminStats`, `getWeeklySales`, `getMonthlySales` (admin-gated)
- Sidebar nav layout distinct from customer site (dark theme, compact)

---

### Phase C — Product & Inventory Management

- `/admin/products` — table list + Add/Edit/Delete (dialog forms)
- Add Product fields: name, category, images (URL list), description, price, wholesale price, stock, weight, SKU, status, featured
- Image upload via Supabase Storage bucket `product-images`
- `/admin/inventory` — stock table with green/yellow/red status; add/remove/update stock; bulk update
- Stock changes write to `stock_history`
- Low stock detection: when stock ≤ threshold, insert notification + (best-effort) email; WhatsApp alerts noted as requiring Twilio/Meta API setup later
- All product mutations invalidate React Query → site updates without reload

---

### Phase D — Order & Customer Management

- `/admin/orders` — list with status filter (pending/confirmed/processing/delivered/cancelled); view details; update status
- Status change to "delivered" triggers email to customer (using Lovable Emails if domain configured, else logged)
- `/admin/customers` — list customers from `profiles` with order count + lifetime value + recent orders
- New-order notification row inserted into `notifications` table on checkout; admin dashboard shows badge

---

### Phase E — Reports & Analytics

- `/admin/reports` — daily/weekly/monthly/yearly sales, best sellers, top customers, inventory report
- CSV export (client-side); PDF/Excel noted as add-on if requested (avoid heavy deps unless asked)
- `/admin/analytics` — charts for revenue, orders, customer growth, product performance, wholesale vs retail

---

### Notes / Out of scope (will flag, not build silently)

- **WhatsApp notifications** require a paid provider (Twilio/Meta Cloud API) + secrets. I'll wire the code path and document the secret to add, but actual sending won't work until you provide credentials. Same for SMS.
- **Email alerts** — will use Lovable Emails. Requires email domain setup; I'll prompt for it when we reach Phase D.
- **PDF/Excel exports** — CSV only by default to keep bundle lean. Confirm if you want PDF (jspdf) and Excel (xlsx).
- **Real-time** — implemented via React Query invalidation + Supabase Realtime on `products`/`orders` for instant cross-tab updates.
- **Seed an initial super admin** — I'll provide a one-time SQL snippet you run to grant your account `super_admin` after signing up (since exposing a public "make me admin" endpoint is unsafe).

---

### Suggested execution order

I'll ship **Phase A + B** in the first turn (foundation + dashboard shell so you can log in as admin and see real numbers), then **C**, then **D**, then **E** in follow-up turns. Each phase is independently usable.

Reply **"go"** to start with Phase A+B, or tell me to reorder/trim.
