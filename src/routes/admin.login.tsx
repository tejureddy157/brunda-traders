import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminRoles } from "@/lib/admin";
import { toast } from "sonner";
import { Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div className="admin-login min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-lg bg-primary mb-4 shadow-soft">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Admin Portal</h1>
          <p className="text-muted-foreground text-sm mt-2">Restricted area · authorised staff only</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 sm:p-8 space-y-4 shadow-soft">


          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs uppercase text-muted-foreground font-semibold">Admin Email</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" placeholder="admin@brundatraders.com" />
            </div>
            <div>
              <label className="text-xs uppercase text-muted-foreground font-semibold">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full px-4 py-3 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" placeholder="••••••••" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12 gap-2 font-bold">
              <Lock className="h-4 w-4" />
              {loading ? "Verifying..." : "Sign In to Admin"}
            </Button>
          </form>

          <Button variant="link" type="button" onClick={sendReset} className="w-full text-xs">
            Set / forgot password?
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-2">
            Not an admin? <a href="/" className="text-primary hover:underline">Back to the store</a>
          </p>


        </div>
      </div>
    </div>
  );
}
