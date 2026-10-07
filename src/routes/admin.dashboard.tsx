import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  IndianRupee, ShoppingBag, Users, Package, AlertTriangle, Clock,
  TrendingUp, TrendingDown,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, Legend,
} from "recharts";
import { inr } from "@/lib/cart";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => pageHead('Admin Dashboard — Brunda Traders', 'Manage dashboard for Brunda Traders through the secure owner portal.', true),
  component: Dashboard,
});

type Stats = {
  totalRevenue: number; totalOrders: number; totalCustomers: number;
  totalProducts: number; lowStock: number; pending: number;
  monthlyRevenue: number; weeklyRevenue: number;
};

type Order = { id: string; total_inr: number; status: string; created_at: string };

const WEEKDAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function Dashboard() {
  const { admin, loading } = useRequireAdmin();
  const [stats, setStats] = useState<Stats | null>(null);
  const [weekly, setWeekly] = useState<{ day: string; revenue: number; orders: number }[]>([]);
  const [monthly, setMonthly] = useState<{ month: string; revenue: number; orders: number; growth: number }[]>([]);

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const now = new Date();
      const yearStart = new Date(now.getFullYear(), 0, 1);
      const weekStart = new Date(now); weekStart.setDate(now.getDate() - 6); weekStart.setHours(0,0,0,0);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const [ordersRes, productsRes, profilesRes] = await Promise.all([
        supabase.from("orders").select("id,total_inr,status,created_at").gte("created_at", yearStart.toISOString()),
        supabase.from("products").select("id,stock_qty,min_stock_threshold"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);

      const orders = (ordersRes.data ?? []) as Order[];
      const products = (productsRes.data ?? []) as { id: string; stock_qty: number; min_stock_threshold: number }[];

      const totalRevenue = orders.reduce((s, o) => s + Number(o.total_inr), 0);
      const pending = orders.filter((o) => o.status === "pending").length;
      const monthlyRevenue = orders.filter((o) => new Date(o.created_at) >= monthStart).reduce((s,o)=>s+Number(o.total_inr),0);
      const weeklyRevenue = orders.filter((o) => new Date(o.created_at) >= weekStart).reduce((s,o)=>s+Number(o.total_inr),0);
      const lowStock = products.filter((p) => p.stock_qty <= p.min_stock_threshold).length;

      setStats({
        totalRevenue, totalOrders: orders.length,
        totalCustomers: profilesRes.count ?? 0,
        totalProducts: products.length,
        lowStock, pending, monthlyRevenue, weeklyRevenue,
      });

      // Weekly: last 7 days
      const w = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart); d.setDate(weekStart.getDate() + i);
        const dayOrders = orders.filter((o) => {
          const od = new Date(o.created_at);
          return od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth() && od.getDate() === d.getDate();
        });
        return {
          day: WEEKDAYS[d.getDay()],
          revenue: dayOrders.reduce((s,o)=>s+Number(o.total_inr),0),
          orders: dayOrders.length,
        };
      });
      setWeekly(w);

      // Monthly: Jan-Dec current year
      const m = MONTHS.map((label, i) => {
        const mOrders = orders.filter((o) => new Date(o.created_at).getMonth() === i);
        return {
          month: label,
          revenue: mOrders.reduce((s,o)=>s+Number(o.total_inr),0),
          orders: mOrders.length,
          growth: 0,
        };
      });
      for (let i = 1; i < m.length; i++) {
        const prev = m[i-1].revenue;
        m[i].growth = prev > 0 ? Math.round(((m[i].revenue - prev) / prev) * 100) : 0;
      }
      setMonthly(m);
    })();
  }, [admin]);

  if (loading || !admin) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">Loading…</div>;

  return (
    <AdminShell admin={admin}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-zinc-400 text-sm mt-1">Overview of revenue, orders & inventory · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Revenue" value={inr(stats?.totalRevenue ?? 0)} icon={IndianRupee} accent="text-emerald-400" />
        <StatCard label="Total Orders" value={String(stats?.totalOrders ?? 0)} icon={ShoppingBag} accent="text-emerald-400" />
        <StatCard label="Customers" value={String(stats?.totalCustomers ?? 0)} icon={Users} accent="text-sky-400" />
        <StatCard label="Products" value={String(stats?.totalProducts ?? 0)} icon={Package} accent="text-violet-400" />
        <StatCard label="Pending Orders" value={String(stats?.pending ?? 0)} icon={Clock} accent="text-orange-400" />
        <StatCard label="Low Stock" value={String(stats?.lowStock ?? 0)} icon={AlertTriangle} accent="text-rose-400" />
        <StatCard label="Monthly Sales" value={inr(stats?.monthlyRevenue ?? 0)} icon={TrendingUp} accent="text-emerald-400" />
        <StatCard label="Weekly Sales" value={inr(stats?.weeklyRevenue ?? 0)} icon={TrendingUp} accent="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <ChartCard title="Weekly Sales" subtitle="Last 7 days · revenue & orders">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="day" stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip contentStyle={{ background: "#0b0f12", border: "1px solid #27272a", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue (₹)" radius={[6,6,0,0]} />
              <Bar dataKey="orders" fill="#10b981" name="Orders" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Sales" subtitle={`Jan–Dec ${new Date().getFullYear()}`}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip contentStyle={{ background: "#0b0f12", border: "1px solid #27272a", borderRadius: 8 }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="Revenue (₹)" />
              <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Monthly Growth %" subtitle="Month-over-month revenue change">
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {monthly.map((m) => (
            <div key={m.month} className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="text-xs text-zinc-500">{m.month}</div>
              <div className={`text-lg font-bold mt-1 flex items-center gap-1 ${m.growth >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {m.growth >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {m.growth}%
              </div>
            </div>
          ))}
        </div>
      </ChartCard>
    </AdminShell>
  );
}

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: string; icon: React.ComponentType<{ className?: string }>; accent: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-zinc-500">{label}</div>
          <div className="text-2xl font-bold text-white mt-2">{value}</div>
        </div>
        <Icon className={`h-5 w-5 ${accent}`} />
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <div className="mb-4">
        <h3 className="font-bold text-white">{title}</h3>
        <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
