import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { inr, useCart } from "@/lib/cart";
import { createGuestOrder } from "@/lib/guest-orders.functions";
import { productSlugForCartLine, type GuestOrderItem } from "@/lib/guest-order-utils";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, MessageCircle, PackageCheck } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead('Checkout — Brunda Traders', 'Prepare a Brunda Traders rice order request, continue in WhatsApp, and track its progress privately.'),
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
type Receipt = { token: string; reference: string; items: GuestOrderItem[]; total_inr: number; whatsappUrl: string };

function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const saveOrder = useServerFn(createGuestOrder);
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [form, setForm] = useState({
    full_name: "", phone: "", email: "", business: "", gst: "",
    address: "", city: "", state: "Karnataka", pincode: "", notes: "", website: "",
  });

  if (receipt) {
    return (
      <div className="container-page py-10 md:py-16">
        <section className="mx-auto max-w-2xl border-y border-gold/35 py-9 md:py-12" aria-labelledby="request-ready-title">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-6 w-6" /></div>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Request {receipt.reference}</p>
          <h1 id="request-ready-title" className="mt-2 font-serif text-3xl font-semibold md:text-4xl">Your rice request is ready</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">Send the request to Brunda Traders on WhatsApp to confirm stock, delivery charges, and payment. Your private tracking link is ready below.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button type="button" className="rounded-full" onClick={() => {
              window.open(receipt.whatsappUrl, "_blank", "noopener,noreferrer");
              void navigate({ to: "/track/$token", params: { token: receipt.token } });
            }}>
              <MessageCircle className="h-4 w-4" /> Send in WhatsApp <ArrowRight className="h-4 w-4" />
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/track/$token" params={{ token: receipt.token }}><PackageCheck className="h-4 w-4" /> Track this request</Link>
            </Button>
          </div>
          <div className="mt-7 border-t border-border pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rice total before delivery</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-primary">{inr(receipt.total_inr)}</p>
          </div>
        </section>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="container-page py-24 text-center"><h1 className="font-serif text-2xl font-semibold">No items to checkout.</h1><Button asChild className="mt-5 rounded-full"><Link to="/products">Browse rice</Link></Button></div>;
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const d = parsed.data;
    try {
      const saved = await saveOrder({ data: {
        full_name: d.full_name,
        phone: d.phone,
        email: d.email ?? "",
        business_name: d.business ?? "",
        gst_number: d.gst ?? "",
        address_line1: d.address,
        address_line2: "",
        city: d.city,
        state: d.state,
        pincode: d.pincode,
        notes: d.notes ?? "",
        website: form.website,
        items: items.map((item) => ({
          product_slug: productSlugForCartLine(item),
          weight_kg: item.weight_kg,
          quantity: item.qty,
        })),
      } });
      const trackingUrl = `${window.location.origin}/track/${saved.token}`;
      const itemLines = saved.items.map((item, index) =>
        `${index + 1}. ${item.product_name} — ${item.weight_kg} kg × ${item.quantity}: ${inr(item.line_total_inr)}`,
      ).join("\n");
      const message = [
        "Hello M/s Brunda Traders,",
        "I would like to place this rice order request.",
        `Reference: ${saved.reference}`,
        `Name: ${d.full_name}`,
        `Phone: ${d.phone}`,
        d.email ? `Email: ${d.email}` : "",
        d.business ? `Business: ${d.business}` : "",
        d.gst ? `GST: ${d.gst}` : "",
        `Address: ${d.address}, ${d.city}, ${d.state} - ${d.pincode}`,
        "Rice items:",
        itemLines,
        `Rice subtotal: ${inr(saved.total_inr)}`,
        "Delivery charges and payment: Please confirm with me.",
        d.notes ? `Notes: ${d.notes}` : "",
        `Private tracking link: ${trackingUrl}`,
        "Please confirm stock and delivery details. Thank you!",
      ].filter(Boolean).join("\n\n");
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      setReceipt({ token: saved.token, reference: saved.reference, items: saved.items, total_inr: saved.total_inr, whatsappUrl });
      clear();
      toast.success("Your order request is ready to send");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't save your request. Please contact us on WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  return (
    <div className="container-page py-8 md:py-12">
      <div className="mb-7 border-b border-gold/35 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Secure order request</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold md:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">Share your delivery details. The order and payment are confirmed with our team on WhatsApp.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="space-y-4" aria-busy={loading}>
          <label aria-hidden="true" className="absolute h-px w-px overflow-hidden opacity-0">
            Leave this field empty
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input required autoComplete="name" placeholder="Full name *" value={form.full_name} onChange={set("full_name")} />
            <Input required autoComplete="tel" placeholder="Mobile number *" value={form.phone} onChange={set("phone")} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input type="email" autoComplete="email" placeholder="Email (optional)" value={form.email} onChange={set("email")} />
            <Input placeholder="Business name (optional)" value={form.business} onChange={set("business")} />
          </div>
          <Input placeholder="GST number (optional)" value={form.gst} onChange={set("gst")} />
          <Input required autoComplete="street-address" placeholder="Address *" value={form.address} onChange={set("address")} />
          <div className="grid sm:grid-cols-3 gap-4">
            <Input required autoComplete="address-level2" placeholder="City *" value={form.city} onChange={set("city")} />
            <Input required autoComplete="address-level1" placeholder="State *" value={form.state} onChange={set("state")} />
            <Input required autoComplete="postal-code" placeholder="Pincode *" value={form.pincode} onChange={set("pincode")} />
          </div>
          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => set("notes")(e.target.value)}
            rows={3}
            aria-label="Notes (optional)"
            className="w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
          />
          <div className="border-l-2 border-gold bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Delivery charges and payment details are confirmed directly with our team.</div>
          <Button type="submit" disabled={loading} className="w-full rounded-full py-3">
            {loading ? "Preparing request…" : `Prepare WhatsApp order — ${inr(subtotal)}`}
          </Button>
        </form>
        <aside className="h-fit border-y border-gold/35 bg-gradient-cream p-5 md:p-6">
          <h2 className="font-serif text-xl font-semibold">Order summary</h2>
          {items.map((i) => (
            <div key={i.slug} className="flex justify-between gap-3 border-b border-border/70 py-3 text-sm">
              <span className="min-w-0">{i.name} × {i.qty}</span>
              <span className="shrink-0 font-medium">{inr(i.price_inr * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between py-3 text-sm text-muted-foreground"><span>Delivery</span><span>Confirmed on WhatsApp</span></div>
          <div className="flex justify-between border-t border-border pt-3 font-semibold"><span>Rice subtotal</span><span className="font-serif text-xl text-primary">{inr(subtotal)}</span></div>
          <p className="mt-2 text-xs text-muted-foreground">Delivery is not included in this subtotal.</p>
        </aside>
      </div>
    </div>
  );
}

function Input({ placeholder, value, onChange, type = "text", required = false, autoComplete }: { placeholder: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; autoComplete?: string }) {
  return <input type={type} required={required} autoComplete={autoComplete} aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" />;
}
