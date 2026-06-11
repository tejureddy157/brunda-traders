import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { inr } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account — Brunda Traders" }] }),
  component: Account,
});

type Order = { id: string; created_at: string; total_inr: number; status: string; full_name: string };

function Account() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { navigate({ to: "/auth" }); return; }
      setUser({ email: data.user.email });
      const { data: o } = await supabase.from("orders").select("id, created_at, total_inr, status, full_name").order("created_at", { ascending: false });
      setOrders((o ?? []) as Order[]);
      setLoading(false);
    })();
  }, [navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  return (
    <div className="container-page py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-2">My Account</p>
          <h1 className="text-4xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground mt-1">{user?.email}</p>
        </div>
        <button onClick={signOut} className="border border-border px-4 py-2 rounded-md hover:bg-accent text-sm font-medium">Sign Out</button>
      </div>

      <h2 className="text-2xl font-bold mb-4">Order History</h2>
      {loading ? <p className="text-muted-foreground">Loading...</p> :
        orders.length === 0 ? <p className="text-muted-foreground">No orders yet.</p> :
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="p-5 bg-card border border-border rounded-xl flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="font-semibold">Order #{o.id.slice(0, 8).toUpperCase()}</div>
                <div className="text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
              </div>
              <span className="text-xs font-semibold uppercase px-3 py-1 rounded-full bg-gold/20 text-gold-foreground">{o.status}</span>
              <span className="font-serif text-xl font-bold text-primary">{inr(Number(o.total_inr))}</span>
            </div>
          ))}
        </div>}
    </div>
  );
}
