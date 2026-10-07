import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Inbox, Search, Phone, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/enquiries")({
  head: () => pageHead('Enquiries — Brunda Traders Admin', 'Manage enquiries for Brunda Traders through the secure owner portal.', true),
  component: EnquiriesPage,
});

type Lead = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  business_type: string | null;
  requirement: string;
  source: string;
};

function EnquiriesPage() {
  const { admin, loading } = useRequireAdmin();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!admin) return;
    let live = true;
    const load = async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return toast.error(error.message);
      if (live) setLeads((data ?? []) as Lead[]);
    };
    void load();
    const channel = supabase
      .channel("admin-leads")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "leads" }, () => {
        toast.success("New enquiry received");
        void load();
      })
      .subscribe();
    return () => {
      live = false;
      void supabase.removeChannel(channel);
    };
  }, [admin]);

  const filtered = leads.filter(
    (l) =>
      !q ||
      [l.name, l.email, l.phone, l.requirement].join(" ").toLowerCase().includes(q.toLowerCase()),
  );

  if (loading || !admin) return <div className="min-h-screen bg-zinc-950" />;

  return (
    <AdminShell admin={admin}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Inbox className="h-6 w-6 shrink-0 text-emerald-400" />
          <h1 className="truncate text-xl font-bold sm:text-2xl">Enquiries</h1>
          <span className="shrink-0 text-sm text-zinc-400">({leads.length})</span>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, message…"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2 pl-10 pr-3 text-sm text-white"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((l) => (
          <div key={l.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-semibold text-white">{l.name}</div>
                <div className="truncate text-xs text-zinc-500">
                  {new Date(l.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  {" · "}
                  {l.source}
                </div>
              </div>
              {l.business_type && (
                <span className="shrink-0 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-400">
                  {l.business_type}
                </span>
              )}
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{l.requirement}</p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800">
                <Phone className="h-3.5 w-3.5" /> {l.phone}
              </a>
              <a
                href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0+/, "").replace(/^(?!91)/, "91")}?text=${encodeURIComponent(`Hello ${l.name}, thank you for your enquiry to Brunda Traders.`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366]/15 border border-[#25D366]/30 px-2.5 py-1.5 text-[#25D366] hover:bg-[#25D366]/25"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <a
                href={`mailto:${l.email}?subject=${encodeURIComponent("Re: Your enquiry — Brunda Traders")}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800"
              >
                <Mail className="h-3.5 w-3.5" /> Reply
              </a>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-500 md:col-span-2 xl:col-span-3">
            No enquiries yet.
          </div>
        )}
      </div>
    </AdminShell>
  );
}
