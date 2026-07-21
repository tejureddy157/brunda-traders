import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { inr, useCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Brunda Traders" }] }),
  component: Checkout,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().trim().min(6, "Enter a valid mobile number").max(20),
  address: z.string().trim().min(3, "Enter your address").max(300),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Enter your state").max(80),
});

const WHATSAPP_NUMBER = "918123273979";

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", address: "", city: "", state: "Karnataka" });

  if (items.length === 0) {
    return <div className="container-page py-24 text-center"><h1 className="text-2xl font-bold">No items to checkout.</h1></div>;
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);

    const d = parsed.data;
    const lines = items.map((i) => `• ${i.name} × ${i.qty} — ${inr(i.price_inr * i.qty)}`).join("%0A");
    const msg =
      `*New Order — Brunda Traders*%0A%0A` +
      `*Name:* ${encodeURIComponent(d.full_name)}%0A` +
      `*Mobile:* ${encodeURIComponent(d.phone)}%0A` +
      `*Address:* ${encodeURIComponent(d.address)}%0A` +
      `*City:* ${encodeURIComponent(d.city)}%0A` +
      `*State:* ${encodeURIComponent(d.state)}%0A%0A` +
      `*Items:*%0A${lines}%0A%0A` +
      `*Total:* ${encodeURIComponent(inr(subtotal))}%0A` +
      `*Payment:* Cash on Delivery`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
    toast.success("Order sent! We'll contact you shortly on WhatsApp.");
    clear();
    setLoading(false);
    navigate({ to: "/" });
  };

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-bold mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        <form onSubmit={submit} className="space-y-4">
          <Input placeholder="Full Name *" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} />
          <Input placeholder="Mobile Number *" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <Input placeholder="Address *" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="City *" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
            <Input placeholder="State *" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
          </div>
          <div className="p-4 bg-cream rounded-lg text-sm">Payment: <strong>Cash on Delivery</strong>. On submit, your order is sent to us on WhatsApp for confirmation.</div>
          <button disabled={loading} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 disabled:opacity-50">{loading ? "Sending..." : `Place Order — ${inr(subtotal)}`}</button>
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
