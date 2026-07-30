import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a New Password — Brunda Traders" },
      { name: "description", content: "Choose a new password for your Brunda Traders admin account." },
      { property: "og:title", content: "Set a New Password — Brunda Traders" },
      { property: "og:description", content: "Choose a new password for your Brunda Traders admin account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    (async () => {
      // Newer Supabase links use ?code=...; older ones use a #access_token hash.
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) toast.error("This reset link has expired. Request a new one.");
      }
      const { data } = await supabase.auth.getSession();
      if (data.session) setReady(true);
    })();
    return () => sub.subscription.unsubscribe();
  }, []);


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password must be at least 8 characters.");
    if (password !== confirm) return toast.error("Passwords do not match.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password set. You can now sign in.");
    navigate({ to: "/admin/login" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 mb-4 shadow-xl">
            <KeyRound className="h-8 w-8 text-slate-950" />
          </div>
          <h1 className="text-3xl font-bold text-white">Set a new password</h1>
          <p className="text-slate-400 text-sm mt-2">
            {ready ? "Choose a password for your admin account." : "Open this page from the reset link in your email."}
          </p>
        </div>

        <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 shadow-2xl">
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">New password</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none" placeholder="••••••••" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Confirm password</label>
            <input required type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none" placeholder="••••••••" />
          </div>
          <button disabled={loading || !ready} className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-3 rounded-lg hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 transition">
            {loading ? "Saving..." : "Save password"}
          </button>
        </form>
      </div>
    </div>
  );
}
