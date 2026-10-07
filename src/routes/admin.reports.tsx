import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { FileText, Download, BarChart3 } from "lucide-react";
import { inr } from "@/lib/cart";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/admin/reports")({
  head: () => pageHead('Reports & Analytics — Brunda Traders Admin', 'Manage reports for Brunda Traders through the secure owner portal.', true),
  component: ReportsPage,
});

type O = { id: string; created_at: string; total_inr: number; full_name: string; email: string; status: string };
type I = { product_name: string; quantity: number; line_total_inr: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const axis = { stroke: "#71717a", fontSize: 12 };
const tooltipStyle = { background: "#0b0f12", border: "1px solid #27272a", borderRadius: 8, color: "#fff" };

function ReportsPage() {
  const { admin, loading } = useRequireAdmin();
  const [orders, setOrders] = useState<O[]>([]);
  const [items, setItems] = useState<I[]>([]);
  const [customers, setCustomers] = useState<{ created_at: string }[]>([]);
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "365d">("30d");

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const [{ data: o }, { data: it }, { data: c }] = await Promise.all([
        supabase.from("orders").select("id,created_at,total_inr,full_name,email,status").order("created_at", { ascending: false }),
        supabase.from("order_items").select("product_name,quantity,line_total_inr"),
        supabase.from("profiles").select("created_at"),
      ]);
      setOrders((o ?? []) as O[]);
      setItems((it ?? []) as I[]);
      setCustomers((c ?? []) as { created_at: string }[]);
    })();
  }, [admin]);

  const cutoff = useMemo(() => {
    const days = { "7d": 7, "30d": 30, "90d": 90, "365d": 365 }[range];
    return Date.now() - days * 86400 * 1000;
  }, [range]);

  const ordersInRange = orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  const revenue = ordersInRange.reduce((s, o) => s + Number(o.total_inr), 0);

  /** Rolling last 12 months so the chart always ends at the current month. */
  const monthly = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; label: string; revenue: number; orders: number; customers: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        revenue: 0, orders: 0, customers: 0,
      });
    }
    const index = new Map(buckets.map((b, i) => [b.key, i]));
    for (const o of orders) {
      const d = new Date(o.created_at);
      const i = index.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (i !== undefined) { buckets[i].revenue += Number(o.total_inr); buckets[i].orders += 1; }
    }
    for (const c of customers) {
      const d = new Date(c.created_at);
      const i = index.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (i !== undefined) buckets[i].customers += 1;
    }
    return buckets;
  }, [orders, customers]);

  /** Daily revenue inside the selected range. */
  const daily = useMemo(() => {
    const days = { "7d": 7, "30d": 30, "90d": 90, "365d": 365 }[range];
    const step = days > 90 ? 7 : 1;
    const out: { label: string; revenue: number; orders: number }[] = [];
    for (let i = days - step; i >= 0; i -= step) {
      const start = Date.now() - (i + step) * 86400_000;
      const end = Date.now() - i * 86400_000;
      const inBucket = orders.filter((o) => {
        const t = new Date(o.created_at).getTime();
        return t > start && t <= end;
      });
      out.push({
        label: new Date(end).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        revenue: inBucket.reduce((s, o) => s + Number(o.total_inr), 0),
        orders: inBucket.length,
      });
    }
    return out;
  }, [orders, range]);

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

  if (loading || !admin) return <div className="min-h-screen bg-[#0b0f12]" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <FileText className="h-6 w-6 shrink-0 text-emerald-400" />
          <h1 className="truncate text-xl font-bold sm:text-2xl">Reports &amp; Analytics</h1>
        </div>
        <div className="flex flex-wrap gap-2">

          <select value={range} onChange={(e) => setRange(e.target.value as "7d" | "30d" | "90d" | "365d")}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="365d">Last year</option>
          </select>
          <button onClick={downloadCSV} className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg px-4 py-2 text-sm">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Stat label="Orders" value={String(ordersInRange.length)} />
        <Stat label="Revenue" value={inr(revenue)} />
        <Stat label="Avg order" value={inr(ordersInRange.length ? Math.round(revenue / ordersInRange.length) : 0)} />
      </div>

      <div className="flex items-center gap-2 mb-4 text-zinc-300">
        <BarChart3 className="h-5 w-5 text-teal-400" />
        <h2 className="font-bold">Analytics</h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <ChartCard title={`Revenue trend · last ${range.replace("d", " days").replace("365 days", "year")}`}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={daily} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="label" tick={axis} interval="preserveStartEnd" minTickGap={24} />
              <YAxis tick={axis} width={64} tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => inr(Number(v))} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Orders per month (last 12)">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="label" tick={axis} interval={0} angle={-35} textAnchor="end" height={52} />
                <YAxis tick={axis} allowDecimals={false} width={44} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="orders" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="New customers per month (last 12)">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="label" tick={axis} interval={0} angle={-35} textAnchor="end" height={52} />
                <YAxis tick={axis} allowDecimals={false} width={44} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="customers" fill="#84cc16" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-lg font-bold text-white mb-3">Top products (all time)</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="text-zinc-400 border-b border-zinc-800">
                <tr><th className="text-left p-2">Product</th><th className="text-right p-2">Qty</th><th className="text-right p-2">Revenue</th></tr>
              </thead>
              <tbody>
                {topProducts.map(([name, s]) => (
                  <tr key={name} className="border-b border-zinc-800">
                    <td className="p-2 text-white">{name}</td>
                    <td className="p-2 text-right text-zinc-300">{s.qty}</td>
                    <td className="p-2 text-right text-white font-semibold">{inr(s.revenue)}</td>
                  </tr>
                ))}
                {topProducts.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-zinc-500">No data yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <div className="text-xs uppercase tracking-wider text-zinc-400">{label}</div>
      <div className="text-2xl font-bold text-white mt-1">{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-zinc-300 mb-3">{title}</h3>
      {children}
    </div>
  );
}
