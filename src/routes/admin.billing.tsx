import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { fallbackProducts } from "@/lib/products";
import { inr } from "@/lib/cart";
import { Receipt, Plus, Trash2, IndianRupee, TrendingUp, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/billing")({
  head: () => pageHead('Billing & Daily Sales — Brunda Traders Admin', 'Manage billing for Brunda Traders through the secure owner portal.', true),
  component: BillingPage,
});

type Variant = { id: string; product_slug: string; weight_kg: number; price_inr: number };
type Line = { key: string; product_name: string; weight_kg: number; quantity: number; unit_price_inr: number; cost_price_inr: number };
type Sale = {
  id: string;
  invoice_no: number;
  customer_name: string;
  customer_phone: string | null;
  total_inr: number;
  profit_inr: number;
  payment_mode: string;
  created_at: string;
};

function BillingPage() {
  const { admin, loading } = useRequireAdmin();
  const [variants, setVariants] = useState<Variant[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [name, setName] = useState("Walk-in");
  const [phone, setPhone] = useState("");
  const [discount, setDiscount] = useState(0);
  const [mode, setMode] = useState("cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);

  const load = async () => {
    const [{ data: v }, { data: s }] = await Promise.all([
      supabase.from("product_variants").select("id, product_slug, weight_kg, price_inr").eq("active", true).order("product_slug").order("weight_kg"),
      supabase.from("counter_sales").select("id, invoice_no, customer_name, customer_phone, total_inr, profit_inr, payment_mode, created_at").order("created_at", { ascending: false }).limit(100),
    ]);
    setVariants(((v ?? []) as Variant[]).map((r) => ({ ...r, weight_kg: Number(r.weight_kg), price_inr: Number(r.price_inr) })));
    setSales(((s ?? []) as Sale[]).map((r) => ({ ...r, total_inr: Number(r.total_inr), profit_inr: Number(r.profit_inr) })));
  };

  useEffect(() => {
    if (admin) load();
  }, [admin]);

  const nameOf = (slug: string) => fallbackProducts.find((p) => p.slug === slug)?.name ?? slug;

  const [pickSlug, setPickSlug] = useState("");
  const [pickVariantId, setPickVariantId] = useState("");
  const [pickQty, setPickQty] = useState(1);
  const slugs = useMemo(() => Array.from(new Set(variants.map((v) => v.product_slug))), [variants]);
  const sizeOptions = useMemo(() => variants.filter((v) => v.product_slug === pickSlug), [variants, pickSlug]);
  const picked = useMemo(() => variants.find((v) => v.id === pickVariantId) ?? null, [variants, pickVariantId]);

  const addLine = (id: string, qty = 1) => {
    const v = variants.find((x) => x.id === id);
    if (!v) return;
    setLines((ls) => [
      ...ls,
      {
        key: `${id}-${Date.now()}`,
        product_name: `${nameOf(v.product_slug)} (${v.weight_kg} kg)`,
        weight_kg: v.weight_kg,
        quantity: qty,
        unit_price_inr: v.price_inr,
        cost_price_inr: 0,
      },
    ]);
  };


  const patch = (key: string, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...p } : l)));

  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.quantity * l.unit_price_inr, 0), [lines]);
  const costTotal = useMemo(() => lines.reduce((s, l) => s + l.quantity * l.cost_price_inr, 0), [lines]);
  const total = Math.max(0, subtotal - discount);
  const profit = total - costTotal;

  const saveBill = async () => {
    if (lines.length === 0) return toast.error("Add at least one item");
    setSaving(true);
    const { data, error } = await supabase
      .from("counter_sales")
      .insert({
        customer_name: name.trim() || "Walk-in",
        customer_phone: phone.trim() || null,
        subtotal_inr: subtotal,
        discount_inr: discount,
        total_inr: total,
        cost_total_inr: costTotal,
        profit_inr: profit,
        payment_mode: mode,
        notes: notes.trim() || null,
        created_by: admin?.id,
      })
      .select("id")
      .single();
    if (error || !data) {
      setSaving(false);
      return toast.error(error?.message ?? "Could not save bill");
    }
    const { error: ie } = await supabase.from("counter_sale_items").insert(
      lines.map((l) => ({
        sale_id: data.id,
        product_name: l.product_name,
        weight_kg: l.weight_kg,
        quantity: l.quantity,
        unit_price_inr: l.unit_price_inr,
        cost_price_inr: l.cost_price_inr,
        line_total_inr: l.quantity * l.unit_price_inr,
      })),
    );
    setSaving(false);
    if (ie) return toast.error(ie.message);
    toast.success("Bill saved");
    setLines([]); setDiscount(0); setNotes(""); setName("Walk-in"); setPhone("");
    load();
  };

  const todayKey = new Date().toDateString();
  const today = sales.filter((s) => new Date(s.created_at).toDateString() === todayKey);
  const todayRevenue = today.reduce((s, x) => s + x.total_inr, 0);
  const todayProfit = today.reduce((s, x) => s + x.profit_inr, 0);

  if (loading || !admin) return <div className="min-h-screen bg-zinc-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center gap-3">
        <Receipt className="h-6 w-6 text-emerald-400" />
        <div>
          <h1 className="text-2xl font-bold">Billing &amp; Daily Sales</h1>
          <p className="text-sm text-zinc-400">Create counter bills and track today&apos;s revenue and profit.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Stat icon={ShoppingBag} label="Bills today" value={String(today.length)} />
        <Stat icon={IndianRupee} label="Revenue today" value={inr(todayRevenue)} />
        <Stat icon={TrendingUp} label="Profit today" value={inr(todayProfit)} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Bill builder */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5">
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <Input label="Customer name" value={name} onChange={setName} />
            <Input label="Phone" value={phone} onChange={setPhone} />
          </div>

          {/* Product picker: choose product → bag size → quantity, price is automatic */}
          <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2">Add item</div>
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_130px_90px_auto] gap-2 items-end">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Product</div>
                <select
                  value={pickSlug}
                  onChange={(e) => { setPickSlug(e.target.value); setPickVariantId(""); }}
                  className="w-full h-10 px-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm"
                >
                  <option value="">Select product…</option>
                  {slugs.map((s) => (
                    <option key={s} value={s}>{nameOf(s)}</option>
                  ))}
                </select>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Bag size</div>
                <select
                  value={pickVariantId}
                  onChange={(e) => setPickVariantId(e.target.value)}
                  disabled={!pickSlug}
                  className="w-full h-10 px-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm disabled:opacity-50"
                >
                  <option value="">Size…</option>
                  {sizeOptions.map((v) => (
                    <option key={v.id} value={v.id}>{v.weight_kg} kg</option>
                  ))}
                </select>
              </div>
              <Num label="Qty" value={pickQty} onChange={(v) => setPickQty(Math.max(1, v))} />
              <button
                onClick={() => { if (picked) { addLine(picked.id, pickQty); setPickVariantId(""); setPickQty(1); } }}
                disabled={!picked}
                className="h-10 inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg px-4 text-sm disabled:opacity-40"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="mt-2 text-sm text-zinc-400">
              {picked
                ? <>Rate <b className="text-white">{inr(picked.price_inr)}</b> × {pickQty} = <b className="text-emerald-300">{inr(picked.price_inr * pickQty)}</b></>
                : "Pick a product and bag size — the price fills in automatically."}
            </div>
          </div>


          <div className="space-y-3">
            {lines.map((l) => (
              <div key={l.key} className="rounded-lg border border-zinc-800 p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center mb-2">
                  <div className="min-w-0 text-sm font-semibold text-white truncate">{l.product_name}</div>
                  <button onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="shrink-0 text-zinc-400 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Num label="Qty" value={l.quantity} onChange={(v) => patch(l.key, { quantity: v })} />
                  <Num label="Rate ₹" value={l.unit_price_inr} onChange={(v) => patch(l.key, { unit_price_inr: v })} />
                  <Num label="Cost ₹" value={l.cost_price_inr} onChange={(v) => patch(l.key, { cost_price_inr: v })} />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Line total</div>
                    <div className="h-9 flex items-center text-sm font-bold text-white">{inr(l.quantity * l.unit_price_inr)}</div>
                  </div>
                </div>
              </div>
            ))}
            {lines.length === 0 && <p className="text-sm text-zinc-500 py-4 text-center">No items added yet.</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <Num label="Discount ₹" value={discount} onChange={setDiscount} />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Payment mode</div>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className="w-full h-9 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm">
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="credit">Credit</option>
              </select>
            </div>
          </div>
          <div className="mt-3">
            <Input label="Notes" value={notes} onChange={setNotes} />
          </div>

          <div className="mt-5 border-t border-zinc-800 pt-4 space-y-1 text-sm">
            <Row k="Subtotal" v={inr(subtotal)} />
            <Row k="Discount" v={`- ${inr(discount)}`} />
            <Row k="Cost of goods" v={inr(costTotal)} />
            <div className="flex justify-between text-lg font-bold text-white pt-2">
              <span>Grand total</span><span>{inr(total)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-emerald-400">
              <span>Estimated profit</span><span>{inr(profit)}</span>
            </div>
          </div>

          <button
            onClick={saveBill}
            disabled={saving}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-lg disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> {saving ? "Saving…" : "Save bill"}
          </button>
        </div>

        {/* Recent bills */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5">
          <h2 className="text-lg font-bold text-white mb-3">Recent bills</h2>
          <div className="space-y-2 max-h-[560px] overflow-auto">
            {sales.map((s) => (
              <div key={s.id} className="rounded-lg border border-zinc-800 p-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <div className="min-w-0">
                    <div className="text-sm text-white truncate">#{s.invoice_no} · {s.customer_name}</div>
                    <div className="text-[11px] text-zinc-500">{new Date(s.created_at).toLocaleString("en-IN")}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-white">{inr(s.total_inr)}</div>
                    <div className="text-[11px] text-emerald-400">+{inr(s.profit_inr)}</div>
                  </div>
                </div>
              </div>
            ))}
            {sales.length === 0 && <p className="text-sm text-zinc-500">No bills yet.</p>}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between text-zinc-400"><span>{k}</span><span className="text-zinc-200">{v}</span></div>;
}

function Stat({ icon: Icon, label, value }: { icon: typeof Receipt; label: string; value: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-zinc-400 truncate">{label}</div>
        <div className="text-2xl font-bold text-white mt-1 truncate">{value}</div>
      </div>
      <Icon className="h-6 w-6 text-emerald-400 shrink-0" />
    </div>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-9 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-emerald-500 focus:outline-none" />
    </div>
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{label}</div>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-emerald-500 focus:outline-none" />
    </div>
  );
}
