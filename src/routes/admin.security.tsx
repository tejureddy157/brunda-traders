import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { KeyRound, ShieldCheck } from "lucide-react";
import { useRequireAdmin } from "@/lib/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/admin/security")({
  head: () => ({
    meta: [
      { title: "Account Security — Brunda Admin" },
      { name: "description", content: "Set or change the password for your Brunda Traders owner account." },
      { property: "og:title", content: "Account Security — Brunda Admin" },
      { property: "og:description", content: "Set or change the password for your Brunda Traders owner account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminSecurity,
});

function AdminSecurity() {
  const { admin, loading } = useRequireAdmin();
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const identities = data.user?.identities ?? [];
      setHasPassword(identities.some((i) => i.provider === "email"));
    })();
  }, [admin?.id]);

  if (loading || !admin) {
    return <div className="min-h-screen grid place-items-center bg-zinc-950 text-zinc-400">Loading…</div>;
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password must be at least 8 characters.");
    if (password !== confirm) return toast.error("Passwords do not match.");
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return toast.error(error.message);
    setPassword("");
    setConfirm("");
    setHasPassword(true);
    toast.success("Password saved. You can now sign in with email + password.");
  };

  return (
    <AdminShell admin={admin}>
      <div className="max-w-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center">
            <KeyRound className="h-5 w-5 text-zinc-950" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Account security</h1>
            <p className="text-sm text-zinc-400">{admin.email}</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 mb-6 flex items-start gap-3 text-sm">
          <ShieldCheck className="h-4 w-4 mt-0.5 text-emerald-500 shrink-0" />
          <p className="text-zinc-300">
            {hasPassword === null
              ? "Checking your sign-in methods…"
              : hasPassword
                ? "Your account has a password. You can sign in with Google or with email + password."
                : "Your account was created with Google and has no password yet. Set one below to also sign in with email + password."}
          </p>
        </div>

        <form onSubmit={save} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              {hasPassword ? "New password" : "Create password"}
            </label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none" placeholder="••••••••" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Confirm password</label>
            <input required type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none" placeholder="••••••••" />
          </div>
          <button disabled={saving} className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-zinc-950 font-bold py-3 rounded-lg hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50 transition">
            {saving ? "Saving…" : hasPassword ? "Update password" : "Set password"}
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
