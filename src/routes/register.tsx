import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create Account — Brunda Traders" }] }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/account" }); });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name, phone }, emailRedirectTo: window.location.origin + "/account" },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created! Check your email to confirm.");
    navigate({ to: "/login" });
  };

  return (
    <div className="container-page py-16 max-w-md">
      <div className="text-center mb-8">
        <img src={logo} alt="Brunda Traders" className="h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="text-muted-foreground text-sm mt-2">Save addresses, track orders, build a wishlist.</p>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <input required type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <button disabled={loading} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 disabled:opacity-50">{loading ? "Creating..." : "Create Account"}</button>
      </form>
      <p className="text-center text-sm text-muted-foreground mt-6">
        Already a customer? <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
