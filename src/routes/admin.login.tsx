import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Shield, Lock } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Admin Login — Brunda Traders" }] }),
  component: AdminLogin,
});

async function checkAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", ["super_admin", "inventory_manager", "sales_manager"])
    .limit(1)
    .maybeSingle();
  return !!data;
}

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user && (await checkAdmin(data.user.id))) {
        navigate({ to: "/admin/dashboard" });
      }
    })();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      setLoading(false);
      if (error?.message?.toLowerCase().includes("invalid login credentials")) {
        return toast.error(
          "Wrong password — or this account was created with Google and has no password yet. Use “Continue with Google”, or tap “Set / forgot password”.",
        );
      }
      return toast.error(error?.message ?? "Sign-in failed");
    }
    const isAdmin = await checkAdmin(data.user.id);
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      return toast.error("This account does not have admin access.");
    }
    setLoading(false);
    toast.success("Welcome, admin.");
    navigate({ to: "/admin/dashboard" });
  };

  const sendReset = async () => {
    if (!email) return toast.error("Enter your admin email first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return toast.error(error.message);
    toast.success("Password link sent — check your email inbox.");
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 mb-4 shadow-xl">
            <Shield className="h-8 w-8 text-slate-950" />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin Portal</h1>
          <p className="text-slate-400 text-sm mt-2">Restricted area · authorised staff only</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 shadow-2xl">
          <button
            type="button"
            onClick={async () => {
              const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/admin/login" });
              if (r.error) toast.error("Google sign-in failed");
            }}
            className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 font-semibold py-3 rounded-lg hover:bg-slate-100 transition"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1.1 2.6-2.3 3.4v2.8h3.7c2.2-2 3.4-4.9 3.4-8.3z"/><path fill="#34A853" d="M12 23c3.1 0 5.7-1 7.6-2.8l-3.7-2.8c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v2.9C3.7 20.4 7.5 23 12 23z"/><path fill="#FBBC05" d="M5.6 13.8c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.5H1.8C1 8.1.5 9.9.5 11.6s.5 3.5 1.3 5.1l3.8-2.9z"/><path fill="#EA4335" d="M12 4.7c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.2 15.1 0 12 0 7.5 0 3.7 2.6 1.8 6.5l3.8 2.9C6.5 6.7 9 4.7 12 4.7z"/></svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-600">
            <div className="flex-1 h-px bg-slate-800" /> OR <div className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Admin Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none" placeholder="admin@brundatraders.com" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none" placeholder="••••••••" />
            </div>
            <button disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold py-3 rounded-lg hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 transition">
              <Lock className="h-4 w-4" />
              {loading ? "Verifying..." : "Sign In to Admin"}
            </button>
          </form>

          <button type="button" onClick={sendReset} className="w-full text-xs text-amber-500 hover:underline">
            Set / forgot password?
          </button>

          <p className="text-xs text-slate-500 text-center pt-2">
            Not an admin? <a href="/" className="text-amber-500 hover:underline">Back to the store</a>
          </p>


        </div>
      </div>
    </div>
  );
}
