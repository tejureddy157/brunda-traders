import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { inr, useCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Brunda Traders" }] }),
  component: Checkout,
});

const schema = z.object({
  full_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(20),
  email: z.string().trim().email().max(255),
  address_line1: z.string().trim().min(3).max(200),
  address_line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().min(4).max(10),
  notes: z.string().trim().max(500).optional(),
});

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", address_line1: "", address_line2: "", city: "", state: "Karnataka", pincode: "", notes: "" });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email });
        setForm((f) => ({ ...f, email: data.user!.email ?? "" }));
      }
    });
  }, []);

  if (items.length === 0) {
    return <div className="container-page py-24 text-center"><h1 className="text-2xl font-bold">No items to checkout.</h1></div>;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("Please sign in to place your order"); navigate({ to: "/auth" }); return; }
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const total = subtotal;
    const { data: order, error } = await supabase.from("orders").insert({
      user_id: user.id, ...parsed.data,
      subtotal_inr: subtotal, shipping_inr: 0, total_inr: total,
      status: "pending", payment_method: "cod",
    }).select().single();
    if (error || !order) { setLoading(false); toast.error("Order failed: " + (error?.message ?? "")); return; }
    const lines = items.map((i) => ({
      order_id: order.id, product_name: i.name, weight_kg: i.weight_kg,
      quantity: i.qty, unit_price_inr: i.price_inr, line_total_inr: i.price_inr * i.qty,
    }));
    const { error: liErr } = await supabase.from("order_items").insert(lines);
    setLoading(false);
    if (liErr) { toast.error("Could not save items: " + liErr.message); return; }
    toast.success("Order placed! We'll contact you shortly.");
    clear();
    navigate({ to: "/account" });
  };

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-bold mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        <form onSubmit={submit} className="space-y-4">
          {!user && <div className="p-4 rounded-lg bg-accent text-accent-foreground text-sm">Please <a href="/auth" className="underline font-semibold">sign in</a> to place your order.</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Full Name *" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
            <Input placeholder="Phone *" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          </div>
          <Input placeholder="Email *" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Input placeholder="Address Line 1 *" value={form.address_line1} onChange={(v) => setForm({ ...form, address_line1: v })} />
          <Input placeholder="Address Line 2" value={form.address_line2} onChange={(v) => setForm({ ...form, address_line2: v })} />
          <div className="grid sm:grid-cols-3 gap-4">
            <Input placeholder="City *" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
            <Input placeholder="State *" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
            <Input placeholder="Pincode *" value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v })} />
          </div>
          <textarea placeholder="Order notes (optional)" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
          <div className="p-4 bg-cream rounded-lg text-sm">Payment: <strong>Cash on Delivery</strong> (online payment coming soon)</div>
          <button disabled={loading || !user} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 disabled:opacity-50">{loading ? "Placing order..." : `Place Order — ${inr(subtotal)}`}</button>
        </form>
        <aside className="bg-gradient-cream rounded-2xl p-6 h-fit space-y-3">
          <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
          {items.map((i) => (
            <div key={i.slug} className="flex justify-between text-sm">
              <span className="truncate pr-2">{i.name} × {i.qty}</span>
              <span className="font-medium">{inr(i.price_inr * i.qty)}</span>
            </div>
          ))}
          <div className="border-t border-border pt-3 flex justify-between font-bold text-lg"><span>Total</span><span className="text-primary font-serif">{inr(subtotal)}</span></div>
        </aside>
      </div>
    </div>
  );
}

function Input({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return <input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />;
}
