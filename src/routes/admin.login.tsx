import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminRoles } from "@/lib/admin";
import { toast } from "sonner";
import { Shield, Lock } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  head: () => pageHead('Admin Login — Brunda Traders', 'Manage login for Brunda Traders through the secure owner portal.', true),
  component: AdminLogin,
});

async function checkAdmin(userId: string): Promise<boolean> {
  return (await fetchAdminRoles(userId)).length > 0;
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
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) {
      setLoading(false);
      return toast.error("Incorrect email or password.");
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
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 mb-4 shadow-xl">
            <Shield className="h-8 w-8 text-zinc-950" />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin Portal</h1>
          <p className="text-zinc-400 text-sm mt-2">Restricted area · authorised staff only</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-4 shadow-2xl">


          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Admin Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none" placeholder="admin@brundatraders.com" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-800 text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none" placeholder="••••••••" />
            </div>
            <button disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-zinc-950 font-bold py-3 rounded-lg hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50 transition">
              <Lock className="h-4 w-4" />
              {loading ? "Verifying..." : "Sign In to Admin"}
            </button>
          </form>

          <button type="button" onClick={sendReset} className="w-full text-xs text-emerald-500 hover:underline">
            Set / forgot password?
          </button>

          <p className="text-xs text-zinc-500 text-center pt-2">
            Not an admin? <a href="/" className="text-emerald-500 hover:underline">Back to the store</a>
          </p>


        </div>
      </div>
    </div>
  );
}
