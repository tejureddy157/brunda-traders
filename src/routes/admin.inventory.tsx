import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Boxes, Search, Plus, Minus, History, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/inventory")({
  head: () => ({ meta: [{ title: "Inventory — Admin" }] }),
  component: InventoryPage,
});

type Row = {
  id: string; name: string; sku: string | null; image_url: string;
  stock_qty: number; min_stock_threshold: number;
};
type HistoryRow = {
  id: string; change_qty: number; new_qty: number; reason: string;
  created_at: string; product_id: string;
};

function statusOf(qty: number, min: number): { label: string; cls: string } {
  if (qty <= 0) return { label: "Out", cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" };
  if (qty <= min) return { label: "Low", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" };
  return { label: "In stock", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
}

function InventoryPage() {
  const { admin, loading } = useRequireAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  const refresh = async () => {
    const [{ data: prods, error: e1 }, { data: hist }] = await Promise.all([
      supabase.from("products").select("id,name,sku,image_url,stock_qty,min_stock_threshold").order("name"),
      supabase.from("stock_history").select("*").order("created_at", { ascending: false }).limit(25),
    ]);
    if (e1) toast.error(e1.message);
    setRows((prods ?? []) as Row[]);
    setHistory((hist ?? []) as HistoryRow[]);
  };

  useEffect(() => { if (admin) refresh(); }, [admin]);

  const adjust = async (row: Row, delta: number) => {
    const newQty = Math.max(0, row.stock_qty + delta);
    const { error } = await supabase.from("products")
      .update({ stock_qty: newQty, in_stock: newQty > 0 }).eq("id", row.id);
    if (error) return toast.error(error.message);
    await supabase.from("stock_history").insert({
      product_id: row.id, change_qty: delta, new_qty: newQty,
      reason: delta > 0 ? "manual-add" : "manual-remove",
      changed_by: admin?.id,
    });
    if (newQty <= row.min_stock_threshold) {
      await supabase.from("notifications").insert({
        type: "low_stock",
        title: `Low stock: ${row.name}`,
        body: `Only ${newQty} units left (threshold ${row.min_stock_threshold})`,
        payload: { product_id: row.id, qty: newQty, severity: newQty === 0 ? "critical" : "warning" },
      }).then(() => {}, () => {});
    }
    refresh();
  };

  const setStock = async (row: Row, value: number) => {
    const delta = value - row.stock_qty;
    if (delta === 0) return;
    const { error } = await supabase.from("products")
      .update({ stock_qty: value, in_stock: value > 0 }).eq("id", row.id);
    if (error) return toast.error(error.message);
    await supabase.from("stock_history").insert({
      product_id: row.id, change_qty: delta, new_qty: value,
      reason: "manual-set", changed_by: admin?.id,
    });
    toast.success(`${row.name} → ${value}`);
    refresh();
  };

  const filtered = rows.filter((r) => {
    if (q && !(r.name.toLowerCase().includes(q.toLowerCase()) || (r.sku ?? "").toLowerCase().includes(q.toLowerCase()))) return false;
    if (filter === "low") return r.stock_qty > 0 && r.stock_qty <= r.min_stock_threshold;
    if (filter === "out") return r.stock_qty <= 0;
    return true;
  });

  const lowCount = rows.filter((r) => r.stock_qty > 0 && r.stock_qty <= r.min_stock_threshold).length;
  const outCount = rows.filter((r) => r.stock_qty <= 0).length;
  const nameOf = (pid: string) => rows.find((r) => r.id === pid)?.name ?? "Product";

  if (loading || !admin) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading…</div>;

  return (
    <AdminShell admin={admin}>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Boxes className="h-7 w-7 text-amber-400" /> Inventory</h1>
          <p className="text-slate-400 text-sm mt-1">Adjust stock in real-time · changes sync to the storefront</p>
        </div>
        {(lowCount > 0 || outCount > 0) && (
          <div className="flex gap-2">
            {outCount > 0 && <Badge tone="rose" icon={<AlertTriangle className="h-3.5 w-3.5" />}>{outCount} out of stock</Badge>}
            {lowCount > 0 && <Badge tone="amber" icon={<AlertTriangle className="h-3.5 w-3.5" />}>{lowCount} low stock</Badge>}
          </div>
        )}
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products"
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500" />
        </div>
        <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1">
          {(["all","low","out"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded ${filter === f ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"}`}>
              {f === "all" ? "All" : f === "low" ? "Low stock" : "Out of stock"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-center px-4 py-3">Stock</th>
                  <th className="text-center px-4 py-3">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map((r) => {
                  const s = statusOf(r.stock_qty, r.min_stock_threshold);
                  return (
                    <tr key={r.id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={r.image_url} alt={r.name} className="h-10 w-10 rounded-lg object-cover bg-slate-800" />
                          <div>
                            <div className="font-medium text-white">{r.name}</div>
                            <div className="text-xs text-slate-500">{r.sku || "—"} · min {r.min_stock_threshold}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${s.cls}`}>{s.label}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="number" defaultValue={r.stock_qty} key={r.stock_qty}
                          onBlur={(e) => { const v = Math.max(0, Number(e.target.value)); if (v !== r.stock_qty) setStock(r, v); }}
                          className="w-20 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-center text-white focus:outline-none focus:border-amber-500" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => adjust(r, -1)} className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-300"><Minus className="h-3.5 w-3.5" /></button>
                          <button onClick={() => adjust(r, +1)} className="p-1.5 rounded bg-slate-800 hover:bg-emerald-500/20 hover:text-emerald-400 text-slate-300"><Plus className="h-3.5 w-3.5" /></button>
                          <button onClick={() => adjust(r, +10)} className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-500/20 hover:text-emerald-400 text-xs text-slate-300">+10</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={4} className="text-center py-12 text-slate-500">No products match</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl">
          <div className="p-4 border-b border-slate-800 flex items-center gap-2">
            <History className="h-4 w-4 text-amber-400" />
            <h3 className="font-bold text-white">Recent Activity</h3>
          </div>
          <div className="p-2 max-h-[600px] overflow-y-auto">
            {history.length === 0 && <div className="text-center py-8 text-slate-500 text-sm">No activity yet</div>}
            {history.map((h) => (
              <div key={h.id} className="px-3 py-2.5 rounded-lg hover:bg-slate-800/40">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm text-white truncate">{nameOf(h.product_id)}</div>
                  <div className={`text-xs font-bold ${h.change_qty >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {h.change_qty >= 0 ? "+" : ""}{h.change_qty}
                  </div>
                </div>
                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span>{h.reason} · now {h.new_qty}</span>
                  <span>{new Date(h.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function Badge({ tone, icon, children }: { tone: "rose" | "amber"; icon: React.ReactNode; children: React.ReactNode }) {
  const cls = tone === "rose" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${cls}`}>{icon}{children}</span>;
}
