import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { ShoppingBag, Search, Eye } from "lucide-react";
import { toast } from "sonner";
import { inr } from "@/lib/cart";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({ meta: [{ title: "Orders — Admin" }] }),
  component: OrdersPage,
});

type Order = {
  id: string; created_at: string; full_name: string; email: string; phone: string;
  city: string; state: string; pincode: string; address_line1: string; address_line2: string | null;
  status: string; total_inr: number; subtotal_inr: number; shipping_inr: number;
  payment_method: string; notes: string | null; user_id: string;
};
type Item = { id: string; product_name: string; quantity: number; line_total_inr: number; unit_price_inr: number };

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

const statusColor = (s: string) => ({
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  processing: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  shipped: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  delivered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  cancelled: "bg-rose-500/10 text-rose-400 border-rose-500/20",
}[s] ?? "bg-slate-500/10 text-slate-400 border-slate-500/20");

function OrdersPage() {
  const { admin, loading } = useRequireAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Order | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  const refresh = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) { toast.error(error.message); return; }
    setOrders((data ?? []) as Order[]);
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

  const filtered = orders
    .filter((o) => filter === "all" || o.status === filter)
    .filter((o) => !q || o.full_name.toLowerCase().includes(q.toLowerCase()) || o.email.toLowerCase().includes(q.toLowerCase()) || o.id.includes(q));

  if (loading || !admin) return <div className="min-h-screen bg-slate-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center gap-3">
        <ShoppingBag className="h-6 w-6 text-amber-400" />
        <h1 className="text-2xl font-bold">Orders</h1>
        <span className="text-sm text-slate-400">({orders.length})</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, order id..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-white" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
            <tr>
              <th className="text-left p-3">Order</th>
              <th className="text-left p-3">Customer</th>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Total</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-slate-800 hover:bg-slate-800/40">
                <td className="p-3 font-mono text-xs text-slate-300">#{o.id.slice(0, 8).toUpperCase()}</td>
                <td className="p-3">
                  <div className="text-white">{o.full_name}</div>
                  <div className="text-xs text-slate-500">{o.email}</div>
                </td>
                <td className="p-3 text-slate-400">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td className="p-3 text-white font-semibold">{inr(Number(o.total_inr))}</td>
                <td className="p-3">
                  <span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border ${statusColor(o.status)}`}>{o.status}</span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => openDetails(o)} className="text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 text-xs">
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-500">No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xs text-slate-500 font-mono">#{open.id.slice(0, 8).toUpperCase()}</div>
                <h2 className="text-xl font-bold text-white">{open.full_name}</h2>
                <div className="text-sm text-slate-400">{open.email} · {open.phone}</div>
              </div>
              <span className={`text-[10px] font-semibold uppercase px-2 py-1 rounded border ${statusColor(open.status)}`}>{open.status}</span>
            </div>

            <div className="bg-slate-800/50 rounded-lg p-3 text-sm text-slate-300 mb-4">
              {open.address_line1}{open.address_line2 ? `, ${open.address_line2}` : ""}<br />
              {open.city}, {open.state} — {open.pincode}
            </div>

            <div className="space-y-2 mb-4">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between text-sm border-b border-slate-800 pb-2">
                  <span className="text-slate-300">{it.product_name} × {it.quantity}</span>
                  <span className="text-white">{inr(Number(it.line_total_inr))}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-sm text-slate-400"><span>Subtotal</span><span>{inr(Number(open.subtotal_inr))}</span></div>
            <div className="flex justify-between text-sm text-slate-400"><span>Shipping</span><span>{inr(Number(open.shipping_inr))}</span></div>
            <div className="flex justify-between text-base text-white font-bold mt-2 pt-2 border-t border-slate-800"><span>Total</span><span>{inr(Number(open.total_inr))}</span></div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-wider text-slate-400 mb-2 block">Update status</label>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => updateStatus(open.id, s)}
                    className={`text-xs uppercase font-semibold px-3 py-1.5 rounded border ${
                      open.status === s ? "bg-amber-500 text-slate-950 border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                    }`}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
