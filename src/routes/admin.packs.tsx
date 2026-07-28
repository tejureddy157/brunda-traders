import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { fallbackProducts } from "@/lib/products";
import { inr } from "@/lib/cart";
import { Layers, Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/packs")({
  head: () => ({ meta: [{ title: "Pack Sizes & Prices — Admin" }] }),
  component: PacksPage,
});

type Row = {
  id: string;
  product_slug: string;
  weight_kg: number;
  price_inr: number;
  mrp_inr: number;
  active: boolean;
  sort_order: number;
};

function PacksPage() {
  const { admin, loading } = useRequireAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const { data, error } = await supabase
      .from("product_variants")
      .select("id, product_slug, weight_kg, price_inr, mrp_inr, active, sort_order")
      .order("product_slug")
      .order("weight_kg");
    if (error) return toast.error(error.message);
    setRows(
      (data ?? []).map((r) => ({
        ...r,
        weight_kg: Number(r.weight_kg),
        price_inr: Number(r.price_inr),
        mrp_inr: Number(r.mrp_inr),
      })) as Row[],
    );
  };

  useEffect(() => {
    if (admin) refresh();
  }, [admin]);

  const patch = (id: string, p: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const save = async (r: Row) => {
    setBusy(true);
    const { error } = await supabase
      .from("product_variants")
      .update({
        weight_kg: r.weight_kg,
        price_inr: r.price_inr,
        mrp_inr: r.mrp_inr,
        active: r.active,
      })
      .eq("id", r.id);
    setBusy(false);
    error ? toast.error(error.message) : toast.success("Pack updated");
  };

  const addPack = async (slug: string) => {
    const { error } = await supabase
      .from("product_variants")
      .insert({ product_slug: slug, weight_kg: 1, price_inr: 0, mrp_inr: 0, sort_order: 99 });
    if (error) return toast.error(error.message);
    toast.success("Pack size added");
    refresh();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("product_variants").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Pack removed");
    setRows((rs) => rs.filter((r) => r.id !== id));
  };

  if (loading || !admin) return <div className="min-h-screen bg-slate-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex items-center gap-3">
        <Layers className="h-6 w-6 text-amber-400" />
        <div>
          <h1 className="text-2xl font-bold">Pack Sizes &amp; Prices</h1>
          <p className="text-sm text-slate-400">Set the weight, selling price and MRP customers see for each pack.</p>
        </div>
      </div>

      <div className="space-y-6">
        {fallbackProducts.map((p) => {
          const list = rows.filter((r) => r.product_slug === p.slug);
          return (
            <div key={p.slug} className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-4">
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{p.name}</div>
                  <div className="text-xs text-slate-500 truncate">{p.slug}</div>
                </div>
                <button
                  onClick={() => addPack(p.slug)}
                  className="shrink-0 inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg px-3 py-2"
                >
                  <Plus className="h-3.5 w-3.5" /> Add size
                </button>
              </div>

              <div className="space-y-3">
                {list.map((r) => (
                  <div key={r.id} className="grid grid-cols-2 md:grid-cols-[100px_120px_120px_110px_auto_auto] gap-2 items-end">
                    <Field label="Weight (kg)" value={r.weight_kg} onChange={(v) => patch(r.id, { weight_kg: v })} />
                    <Field label="Price ₹" value={r.price_inr} onChange={(v) => patch(r.id, { price_inr: v })} />
                    <Field label="MRP ₹" value={r.mrp_inr} onChange={(v) => patch(r.id, { mrp_inr: v })} />
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Per kg</div>
                      <div className="h-9 flex items-center text-sm text-slate-300">
                        {r.weight_kg > 0 ? inr(Math.round(r.price_inr / r.weight_kg)) : "—"}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-300 h-9">
                      <input type="checkbox" checked={r.active} onChange={(e) => patch(r.id, { active: e.target.checked })} />
                      Visible
                    </label>
                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        onClick={() => save(r)}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg px-3 py-2 disabled:opacity-50"
                      >
                        <Save className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        onClick={() => remove(r.id)}
                        className="inline-flex items-center justify-center bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white rounded-lg px-3 py-2"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {list.length === 0 && <p className="text-sm text-slate-500">No pack sizes yet — add one.</p>}
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">{label}</div>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-sm focus:border-amber-500 focus:outline-none"
      />
    </div>
  );
}
