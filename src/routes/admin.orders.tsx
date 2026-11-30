import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ShoppingBag, Search, Eye, Users } from "lucide-react";
import { toast } from "sonner";
import { inr } from "@/lib/cart";
import type { GuestOrderItem } from "@/lib/guest-order-utils";

export const Route = createFileRoute("/admin/orders")({
  head: () => pageHead('Orders & Customers — Brunda Traders Admin', 'Manage orders for Brunda Traders through the secure owner portal.', true),
  component: OrdersPage,
});

type Order = {
  id: string; created_at: string; full_name: string; email: string; phone: string;
  city: string; state: string; pincode: string; address_line1: string; address_line2: string | null;
  status: string; total_inr: number; subtotal_inr: number; shipping_inr: number;
  payment_method: string; notes: string | null; user_id: string;
};
type Item = { id: string; product_name: string; quantity: number; line_total_inr: number; unit_price_inr: number };
type Profile = { id: string; email: string | null; full_name: string | null; created_at: string };
type GuestOrder = {
  id: string; created_at: string; updated_at: string; full_name: string; email: string | null; phone: string;
  business_name: string | null; gst_number: string | null; city: string; state: string; pincode: string;
  address_line1: string; address_line2: string | null; status: string; total_inr: number; subtotal_inr: number;
  shipping_inr: number; notes: string | null; items: GuestOrderItem[];
};

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

const statusColor = (s: string) => ({
  pending: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  processing: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  shipped: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  delivered: "bg-teal-500/10 text-teal-300 border-teal-500/20",
  cancelled: "bg-rose-500/10 text-rose-400 border-rose-500/20",
}[s] ?? "bg-zinc-500/10 text-zinc-400 border-zinc-500/20");

function OrdersPage() {
  const { admin, loading } = useRequireAdmin();
  const [tab, setTab] = useState<"orders" | "customers" | "whatsapp">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [guestOrders, setGuestOrders] = useState<GuestOrder[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Order | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [guestOpen, setGuestOpen] = useState<GuestOrder | null>(null);

  const refresh = async () => {
    const [{ data, error }, { data: p }, { data: requests, error: requestsError }] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,email,full_name,created_at").order("created_at", { ascending: false }),
      supabase.from("guest_order_requests").select("id,created_at,updated_at,full_name,email,phone,business_name,gst_number,city,state,pincode,address_line1,address_line2,status,total_inr,subtotal_inr,shipping_inr,notes,items").order("created_at", { ascending: false }),
    ]);
    if (error) { toast.error(error.message); return; }
    if (requestsError) toast.error("Could not load WhatsApp order requests.");
    setOrders((data ?? []) as Order[]);
    setProfiles((p ?? []) as Profile[]);
    setGuestOrders((requests ?? []).map((request) => ({
      ...request,
      email: request.email ?? null,
      business_name: request.business_name ?? null,
      gst_number: request.gst_number ?? null,
      address_line2: request.address_line2 ?? null,
      notes: request.notes ?? null,
      items: (request.items ?? []) as unknown as GuestOrderItem[],
      total_inr: Number(request.total_inr),
      subtotal_inr: Number(request.subtotal_inr),
      shipping_inr: Number(request.shipping_inr),
    })));
  };

  useEffect(() => { if (admin) refresh(); }, [admin]);

  const openDetails = async (o: Order) => {
    setOpen(o);
    const { data } = await supabase.from("order_items").select("*").eq("order_id", o.id);
    setItems((data ?? []) as Item[]);
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    if (status === "delivered") {
      const o = orders.find((x) => x.id === id);
      if (o) {
        await supabase.from("notifications").insert({
          type: "order_delivered",
          title: "Order delivered",
          body: `Order #${o.id.slice(0, 8).toUpperCase()} for ${o.full_name} has been delivered.`,
          payload: { order_id: o.id, user_id: o.user_id },
        });
      }
    }
    toast.success(`Order marked ${status}`);
    setOpen(null);
    refresh();
  };

  const updateGuestStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("guest_order_requests").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`WhatsApp request marked ${status}`);
    setGuestOpen(null);
    refresh();
  };

  const openGuestDetails = (order: GuestOrder) => setGuestOpen(order);

  const filtered = orders
    .filter((o) => filter === "all" || o.status === filter)
    .filter((o) => !q || o.full_name.toLowerCase().includes(q.toLowerCase()) || o.email.toLowerCase().includes(q.toLowerCase()) || o.id.includes(q));
  const filteredGuest = guestOrders
    .filter((order) => filter === "all" || order.status === filter)
    .filter((order) => !q || order.full_name.toLowerCase().includes(q.toLowerCase()) || order.phone.includes(q) || order.id.includes(q));

  const customerStats = useMemo(() => {
    const map = new Map<string, { count: number; lifetime: number; last?: string }>();
    for (const o of orders) {
      const cur = map.get(o.user_id) ?? { count: 0, lifetime: 0 };
      cur.count += 1;
      cur.lifetime += Number(o.total_inr);
      if (!cur.last || new Date(o.created_at) > new Date(cur.last)) cur.last = o.created_at;
      map.set(o.user_id, cur);
    }
    return map;
  }, [orders]);

  const filteredCustomers = profiles.filter((p) =>
    !q || (p.email ?? "").toLowerCase().includes(q.toLowerCase()) || (p.full_name ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  if (loading || !admin) return <div className="min-h-screen bg-[#0b0f12]" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-5">
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <ShoppingBag className="h-6 w-6 text-emerald-400" /> Orders &amp; Customers
        </h1>
        <p className="text-sm text-zinc-400 mt-1">{orders.length} account orders · {guestOrders.length} WhatsApp requests · {profiles.length} customers</p>
      </div>

      <div className="inline-flex rounded-xl bg-zinc-900 border border-zinc-800 p-1 mb-4">
        {(["orders", "whatsapp", "customers"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${
              tab === t ? "bg-emerald-500 text-zinc-950" : "text-zinc-400 hover:text-white"
            }`}>
            {t === "orders" ? <span className="inline-flex items-center gap-1.5"><ShoppingBag className="h-3.5 w-3.5" /> Orders</span>
              : t === "whatsapp" ? <span className="inline-flex items-center gap-1.5"><ShoppingBag className="h-3.5 w-3.5" /> WhatsApp requests</span>
                : <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> Customers</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "orders" ? "Search name, email, order id…" : tab === "whatsapp" ? "Search name, phone or reference…" : "Search name or email…"}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2 text-sm text-white" />
        </div>
        {(tab === "orders" || tab === "whatsapp") && (
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </div>

      {tab === "orders" ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl">
          <div className="overflow-x-auto rounded-xl [-webkit-overflow-scrolling:touch]">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-zinc-800 text-zinc-400">
                <tr>
                  <th className="text-left p-3 whitespace-nowrap">Order</th>
                  <th className="text-left p-3 whitespace-nowrap">Customer</th>
                  <th className="text-left p-3 whitespace-nowrap">Date</th>
                  <th className="text-left p-3 whitespace-nowrap">Total</th>
                  <th className="text-left p-3 whitespace-nowrap">Status</th>
                  <th className="text-right p-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id} className="border-b border-zinc-800 hover:bg-zinc-800/40">
                    <td className="p-3 font-mono text-xs text-zinc-300 whitespace-nowrap">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="p-3">
                      <div className="text-white whitespace-nowrap">{o.full_name}</div>
                      <div className="text-xs text-zinc-500 whitespace-nowrap">{o.email}</div>
                    </td>
                    <td className="p-3 text-zinc-400 whitespace-nowrap">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="p-3 text-white font-semibold whitespace-nowrap">{inr(Number(o.total_inr))}</td>
                    <td className="p-3">
                      <span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border whitespace-nowrap ${statusColor(o.status)}`}>{o.status}</span>
                    </td>
                    <td className="p-3 text-right">
                      <button onClick={() => openDetails(o)} className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 text-xs whitespace-nowrap">
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-zinc-500">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "whatsapp" ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl">
          <div className="overflow-x-auto rounded-xl [-webkit-overflow-scrolling:touch]">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="border-b border-zinc-800 text-zinc-400">
                <tr>
                  <th className="text-left p-3 whitespace-nowrap">Reference</th>
                  <th className="text-left p-3 whitespace-nowrap">Customer</th>
                  <th className="text-left p-3 whitespace-nowrap">Date</th>
                  <th className="text-left p-3 whitespace-nowrap">Rice total</th>
                  <th className="text-left p-3 whitespace-nowrap">Status</th>
                  <th className="text-right p-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredGuest.map((order) => (
                  <tr key={order.id} className="border-b border-zinc-800 hover:bg-zinc-800/40">
                    <td className="p-3 font-mono text-xs text-zinc-300 whitespace-nowrap">#BT-{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="p-3"><div className="text-white whitespace-nowrap">{order.full_name}</div><div className="text-xs text-zinc-500">{order.phone}</div></td>
                    <td className="p-3 text-zinc-400 whitespace-nowrap">{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="p-3 text-white font-semibold whitespace-nowrap">{inr(order.total_inr)}</td>
                    <td className="p-3"><span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border whitespace-nowrap ${statusColor(order.status)}`}>{order.status}</span></td>
                    <td className="p-3 text-right"><button onClick={() => openGuestDetails(order)} className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 text-xs whitespace-nowrap"><Eye className="h-3.5 w-3.5" /> View</button></td>
                  </tr>
                ))}
                {filteredGuest.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-zinc-500">No WhatsApp requests found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl">
          <div className="overflow-x-auto rounded-xl [-webkit-overflow-scrolling:touch]">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-zinc-800 text-zinc-400">
                <tr>
                  <th className="text-left p-3 whitespace-nowrap">Customer</th>
                  <th className="text-left p-3 whitespace-nowrap">Joined</th>
                  <th className="text-left p-3 whitespace-nowrap">Orders</th>
                  <th className="text-left p-3 whitespace-nowrap">Lifetime value</th>
                  <th className="text-left p-3 whitespace-nowrap">Last order</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((p) => {
                  const s = customerStats.get(p.id) ?? { count: 0, lifetime: 0, last: undefined };
                  return (
                    <tr key={p.id} className="border-b border-zinc-800 hover:bg-zinc-800/40">
                      <td className="p-3">
                        <div className="text-white whitespace-nowrap">{p.full_name ?? "—"}</div>
                        <div className="text-xs text-zinc-500 whitespace-nowrap">{p.email}</div>
                      </td>
                      <td className="p-3 text-zinc-400 whitespace-nowrap">{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                      <td className="p-3 text-white whitespace-nowrap">{s.count}</td>
                      <td className="p-3 text-white font-semibold whitespace-nowrap">{inr(s.lifetime)}</td>
                      <td className="p-3 text-zinc-400 whitespace-nowrap">{s.last ? new Date(s.last).toLocaleDateString("en-IN") : "—"}</td>
                    </tr>
                  );
                })}
                {filteredCustomers.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No customers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start gap-3 mb-4">
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 font-mono">#{open.id.slice(0, 8).toUpperCase()}</div>
                <h2 className="text-xl font-bold text-white truncate">{open.full_name}</h2>
                <div className="text-sm text-zinc-400 break-words">{open.email} · {open.phone}</div>
              </div>
              <span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border shrink-0 ${statusColor(open.status)}`}>{open.status}</span>
            </div>

            <div className="bg-zinc-800/50 rounded-lg p-3 text-sm text-zinc-300 mb-4">
              {open.address_line1}{open.address_line2 ? `, ${open.address_line2}` : ""}<br />
              {open.city}, {open.state} — {open.pincode}
            </div>

            <div className="space-y-2 mb-4">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between gap-3 text-sm border-b border-zinc-800 pb-2">
                  <span className="text-zinc-300">{it.product_name} × {it.quantity}</span>
                  <span className="text-white whitespace-nowrap">{inr(Number(it.line_total_inr))}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-sm text-zinc-400"><span>Subtotal</span><span>{inr(Number(open.subtotal_inr))}</span></div>
            <div className="flex justify-between text-sm text-zinc-400"><span>Shipping</span><span>{inr(Number(open.shipping_inr))}</span></div>
            <div className="flex justify-between text-base text-white font-bold mt-2 pt-2 border-t border-zinc-800"><span>Total</span><span>{inr(Number(open.total_inr))}</span></div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-wider text-zinc-400 mb-2 block">Update status</label>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => updateStatus(open.id, s)}
                    className={`text-xs uppercase font-semibold px-3 py-1.5 rounded border ${
                      open.status === s ? "bg-emerald-500 text-zinc-950 border-emerald-500" : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700"
                    }`}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {guestOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setGuestOpen(null)}>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start gap-3 mb-4">
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 font-mono">#BT-{guestOpen.id.slice(0, 8).toUpperCase()}</div>
                <h2 className="text-xl font-bold text-white truncate">{guestOpen.full_name}</h2>
                <div className="text-sm text-zinc-400 break-words">{guestOpen.phone}{guestOpen.email ? ` · ${guestOpen.email}` : ""}</div>
              </div>
              <span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border shrink-0 ${statusColor(guestOpen.status)}`}>{guestOpen.status}</span>
            </div>
            <div className="bg-zinc-800/50 rounded-lg p-3 text-sm text-zinc-300 mb-4">
              {guestOpen.address_line1}{guestOpen.address_line2 ? `, ${guestOpen.address_line2}` : ""}<br />
              {guestOpen.city}, {guestOpen.state} — {guestOpen.pincode}
              {guestOpen.business_name ? <><br />Business: {guestOpen.business_name}</> : null}
              {guestOpen.gst_number ? <><br />GST: {guestOpen.gst_number}</> : null}
            </div>
            <div className="space-y-2 mb-4">
              {guestOpen.items.map((item, index) => (
                <div key={`${item.product_name}-${item.weight_kg}-${index}`} className="flex justify-between gap-3 text-sm border-b border-zinc-800 pb-2">
                  <span className="text-zinc-300">{item.product_name} · {item.weight_kg} kg × {item.quantity}</span>
                  <span className="text-white whitespace-nowrap">{inr(Number(item.line_total_inr))}</span>
                </div>
              ))}
            </div>
            {guestOpen.notes && <p className="mb-4 text-sm text-zinc-400">Notes: {guestOpen.notes}</p>}
            <div className="flex justify-between text-sm text-zinc-400"><span>Rice subtotal</span><span>{inr(Number(guestOpen.subtotal_inr))}</span></div>
            <div className="flex justify-between text-base text-white font-bold mt-2 pt-2 border-t border-zinc-800"><span>Rice total</span><span>{inr(Number(guestOpen.total_inr))}</span></div>
            <div className="mt-6">
              <label className="text-xs uppercase tracking-wider text-zinc-400 mb-2 block">Update request status</label>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((status) => (
                  <button key={status} onClick={() => updateGuestStatus(guestOpen.id, status)}
                    className={`text-xs uppercase font-semibold px-3 py-1.5 rounded border ${guestOpen.status === status ? "bg-emerald-500 text-zinc-950 border-emerald-500" : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700"}`}>{status}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
