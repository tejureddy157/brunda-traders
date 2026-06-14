import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { FileText, Download } from "lucide-react";
import { inr } from "@/lib/cart";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — Admin" }] }),
  component: ReportsPage,
});

type O = { id: string; created_at: string; total_inr: number; full_name: string; email: string; status: string };
type I = { product_name: string; quantity: number; line_total_inr: number };

function ReportsPage() {
  const { admin, loading } = useRequireAdmin();
  const [orders, setOrders] = useState<O[]>([]);
  const [items, setItems] = useState<I[]>([]);
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "365d">("30d");

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const [{ data: o }, { data: it }] = await Promise.all([
        supabase.from("orders").select("id,created_at,total_inr,full_name,email,status").order("created_at", { ascending: false }),
        supabase.from("order_items").select("product_name,quantity,line_total_inr"),
      ]);
      setOrders((o ?? []) as O[]);
      setItems((it ?? []) as I[]);
    })();
  }, [admin]);

  const cutoff = useMemo(() => {
    const days = { "7d": 7, "30d": 30, "90d": 90, "365d": 365 }[range];
    return Date.now() - days * 86400 * 1000;
  }, [range]);

  const ordersInRange = orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  const revenue = ordersInRange.reduce((s, o) => s + Number(o.total_inr), 0);

  const topProducts = useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number }>();
    for (const it of items) {
      const cur = map.get(it.product_name) ?? { qty: 0, revenue: 0 };
      cur.qty += it.quantity; cur.revenue += Number(it.line_total_inr);
      map.set(it.product_name, cur);
    }
    return [...map.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 10);
  }, [items]);

  const downloadCSV = () => {
    const rows = [
      ["Order ID", "Date", "Customer", "Email", "Status", "Total"],
      ...ordersInRange.map((o) => [
        o.id, new Date(o.created_at).toISOString(), o.full_name, o.email, o.status, String(o.total_inr),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `orders-${range}-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !admin) return <div className="min-h-screen bg-slate-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-amber-400" />
          <h1 className="text-2xl font-bold">Reports</h1>
        </div>
        <div className="flex gap-2">
          <select value={range} onChange={(e) => setRange(e.target.value as "7d" | "30d" | "90d" | "365d")}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="365d">Last year</option>
          </select>
          <button onClick={downloadCSV} className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg px-4 py-2 text-sm">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Stat label="Orders" value={String(ordersInRange.length)} />
        <Stat label="Revenue" value={inr(revenue)} />
        <Stat label="Avg order" value={inr(ordersInRange.length ? Math.round(revenue / ordersInRange.length) : 0)} />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-lg font-bold text-white mb-3">Top products (all time)</h2>
        <table className="w-full text-sm">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr><th className="text-left p-2">Product</th><th className="text-right p-2">Qty</th><th className="text-right p-2">Revenue</th></tr>
          </thead>
          <tbody>
            {topProducts.map(([name, s]) => (
              <tr key={name} className="border-b border-slate-800">
                <td className="p-2 text-white">{name}</td>
                <td className="p-2 text-right text-slate-300">{s.qty}</td>
                <td className="p-2 text-right text-white font-semibold">{inr(s.revenue)}</td>
              </tr>
            ))}
            {topProducts.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-slate-500">No data yet</td></tr>}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="text-xs uppercase tracking-wider text-slate-400">{label}</div>
      <div className="text-2xl font-bold text-white mt-1">{value}</div>
    </div>
  );
}
