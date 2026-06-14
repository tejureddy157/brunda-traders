import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { BarChart3 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Admin" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { admin, loading } = useRequireAdmin();
  const [orders, setOrders] = useState<{ created_at: string; total_inr: number }[]>([]);
  const [customers, setCustomers] = useState<{ created_at: string }[]>([]);

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const [{ data: o }, { data: p }] = await Promise.all([
        supabase.from("orders").select("created_at,total_inr"),
        supabase.from("profiles").select("created_at"),
      ]);
      setOrders((o ?? []) as { created_at: string; total_inr: number }[]);
      setCustomers((p ?? []) as { created_at: string }[]);
    })();
  }, [admin]);

  const monthly = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const year = new Date().getFullYear();
    return months.map((m, i) => {
      const inMonth = orders.filter((o) => {
        const d = new Date(o.created_at);
        return d.getFullYear() === year && d.getMonth() === i;
      });
      const cust = customers.filter((c) => {
        const d = new Date(c.created_at);
        return d.getFullYear() === year && d.getMonth() === i;
      });
      return {
        month: m,
        revenue: inMonth.reduce((s, o) => s + Number(o.total_inr), 0),
        orders: inMonth.length,
        customers: cust.length,
      };
    });
  }, [orders, customers]);

  if (loading || !admin) return <div className="min-h-screen bg-slate-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center gap-3">
        <BarChart3 className="h-6 w-6 text-amber-400" />
        <h1 className="text-2xl font-bold">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <ChartCard title="Revenue by month">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }} />
              <Line type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Orders per month">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }} />
                <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="New customers">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8 }} />
                <Bar dataKey="customers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </AdminShell>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
      {children}
    </div>
  );
}
