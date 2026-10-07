import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { inr, useCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead('Checkout — Brunda Traders', 'Send your Brunda Traders rice order and delivery details through WhatsApp.'),
  component: Checkout,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().trim().min(6, "Enter a valid mobile number").max(20),
  email: z.string().trim().email("Enter a valid email").max(120).optional().or(z.literal("")),
  business: z.string().trim().max(120).optional().or(z.literal("")),
  gst: z.string().trim().max(30).optional().or(z.literal("")),
  address: z.string().trim().min(3, "Enter your address").max(300),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().trim().min(2, "Enter your state").max(80),
  pincode: z.string().trim().min(4, "Enter pincode").max(10),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

const WHATSAPP_NUMBER = "919071108591";

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "", phone: "", email: "", business: "", gst: "",
    address: "", city: "", state: "Karnataka", pincode: "", notes: "",
  });

  if (items.length === 0) {
    return <div className="container-page py-24 text-center"><h1 className="text-2xl font-bold">No items to checkout.</h1></div>;
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);

    const d = parsed.data;
    const NL = "\n";
    const divider = "─────────────────────";

    const itemLines = items
      .map((i, idx) =>
        `${idx + 1}. ${i.name}${NL}   Weight: ${i.weight_kg} kg${NL}   Qty: ${i.qty} × ${inr(i.price_inr)} = ${inr(i.price_inr * i.qty)}`
      )
      .join(NL + NL);

    const message =
      `Hello M/s Brunda Traders,${NL}${NL}` +
      `I would like to place the following order.${NL}${NL}` +
      `${divider}${NL}` +
      `*CUSTOMER DETAILS*${NL}` +
      `Name: ${d.full_name}${NL}` +
      `Phone: ${d.phone}${NL}` +
      (d.email ? `Email: ${d.email}${NL}` : "") +
      (d.business ? `Business: ${d.business}${NL}` : "") +
      (d.gst ? `GST: ${d.gst}${NL}` : "") +
      `Address: ${d.address}, ${d.city}, ${d.state} - ${d.pincode}${NL}${NL}` +
      `${divider}${NL}` +
      `*ORDER DETAILS*${NL}` +
      `${itemLines}${NL}${NL}` +
      `${divider}${NL}` +
      `*ORDER SUMMARY*${NL}` +
      `Subtotal: ${inr(subtotal)}${NL}` +
      `Delivery: FREE${NL}` +
      `*Grand Total: ${inr(subtotal)}*${NL}${NL}` +
      (d.notes ? `${divider}${NL}*NOTES*${NL}${d.notes}${NL}${NL}` : "") +
      `Please confirm stock availability, delivery timeline & payment details.${NL}${NL}` +
      `Thank you!`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    toast.success("Order opened in WhatsApp — just tap Send.");
    clear();
    setLoading(false);
    navigate({ to: "/" });
  };

  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-bold mb-2">Checkout</h1>
      <p className="text-muted-foreground mb-8">Fill your details — we'll open WhatsApp with your order pre-filled. Just tap Send.</p>
      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Full Name *" value={form.full_name} onChange={set("full_name")} />
            <Input placeholder="Mobile Number *" value={form.phone} onChange={set("phone")} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input placeholder="Email (optional)" value={form.email} onChange={set("email")} />
            <Input placeholder="Business Name (optional)" value={form.business} onChange={set("business")} />
          </div>
          <Input placeholder="GST Number (optional)" value={form.gst} onChange={set("gst")} />
          <Input placeholder="Address *" value={form.address} onChange={set("address")} />
          <div className="grid sm:grid-cols-3 gap-4">
            <Input placeholder="City *" value={form.city} onChange={set("city")} />
            <Input placeholder="State *" value={form.state} onChange={set("state")} />
            <Input placeholder="Pincode *" value={form.pincode} onChange={set("pincode")} />
          </div>
          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => set("notes")(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="p-4 bg-cream rounded-lg text-sm">Payment: <strong>Cash on Delivery</strong>. On submit, WhatsApp opens with your full order message ready — just tap Send.</div>
          <button disabled={loading} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 disabled:opacity-50">{loading ? "Opening WhatsApp..." : `Place Order — ${inr(subtotal)}`}</button>
        </form>
        <aside className="bg-gradient-cream rounded-2xl p-6 h-fit space-y-3">
          <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
          {items.map((i) => (
            <div key={i.slug} className="flex justify-between text-sm">
              <span className="truncate pr-2">{i.name} × {i.qty}</span>
              <span className="font-medium">{inr(i.price_inr * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm text-muted-foreground"><span>Delivery</span><span>FREE</span></div>
          <div className="border-t border-border pt-3 flex justify-between font-bold text-lg"><span>Total</span><span className="text-primary font-serif">{inr(subtotal)}</span></div>
        </aside>
      </div>
    </div>
  );
}

function Input({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return <input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />;
}
