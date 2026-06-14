import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Users, Search } from "lucide-react";
import { inr } from "@/lib/cart";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({ meta: [{ title: "Customers — Admin" }] }),
  component: CustomersPage,
});

type Profile = { id: string; email: string | null; full_name: string | null; created_at: string };
type OrderAgg = { user_id: string; total_inr: number; created_at: string };

function CustomersPage() {
  const { admin, loading } = useRequireAdmin();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [orders, setOrders] = useState<OrderAgg[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const [{ data: p }, { data: o }] = await Promise.all([
        supabase.from("profiles").select("id,email,full_name,created_at").order("created_at", { ascending: false }),
        supabase.from("orders").select("user_id,total_inr,created_at"),
      ]);
      setProfiles((p ?? []) as Profile[]);
      setOrders((o ?? []) as OrderAgg[]);
    })();
  }, [admin]);

  const stats = (uid: string) => {
    const list = orders.filter((o) => o.user_id === uid);
    return {
      count: list.length,
      lifetime: list.reduce((s, o) => s + Number(o.total_inr), 0),
      last: list[0]?.created_at,
    };
  };

  const filtered = profiles.filter((p) =>
    !q || (p.email ?? "").toLowerCase().includes(q.toLowerCase()) || (p.full_name ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  if (loading || !admin) return <div className="min-h-screen bg-slate-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center gap-3">
        <Users className="h-6 w-6 text-amber-400" />
        <h1 className="text-2xl font-bold">Customers</h1>
        <span className="text-sm text-slate-400">({profiles.length})</span>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email..."
          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-white" />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
            <tr>
              <th className="text-left p-3">Customer</th>
              <th className="text-left p-3">Joined</th>
              <th className="text-left p-3">Orders</th>
              <th className="text-left p-3">Lifetime value</th>
              <th className="text-left p-3">Last order</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const s = stats(p.id);
              return (
                <tr key={p.id} className="border-b border-slate-800 hover:bg-slate-800/40">
                  <td className="p-3">
                    <div className="text-white">{p.full_name ?? "—"}</div>
                    <div className="text-xs text-slate-500">{p.email}</div>
                  </td>
                  <td className="p-3 text-slate-400">{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                  <td className="p-3 text-white">{s.count}</td>
                  <td className="p-3 text-white font-semibold">{inr(s.lifetime)}</td>
                  <td className="p-3 text-slate-400">{s.last ? new Date(s.last).toLocaleDateString("en-IN") : "—"}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">No customers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
