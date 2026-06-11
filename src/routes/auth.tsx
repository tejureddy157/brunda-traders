import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign In — Brunda Traders" }] }),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/account" }); });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: window.location.origin } });
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("Check your email to confirm your account!");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("Welcome back!");
      navigate({ to: "/account" });
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/account" });
    if (r.error) toast.error("Google sign-in failed");
  };

  return (
    <div className="container-page py-16 max-w-md">
      <div className="text-center mb-8">
        <img src={logo} alt="Brunda Traders" className="h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="text-muted-foreground text-sm mt-2">Order tracking, faster checkout, saved addresses.</p>
      </div>

      <button onClick={google} className="w-full mb-4 flex items-center justify-center gap-3 border border-border rounded-md py-3 font-medium hover:bg-accent transition-smooth">
        <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1.1 2.6-2.3 3.4v2.8h3.7c2.2-2 3.4-4.9 3.4-8.3z"/><path fill="#34A853" d="M12 23c3.1 0 5.7-1 7.6-2.8l-3.7-2.8c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v2.9C3.7 20.4 7.5 23 12 23z"/><path fill="#FBBC05" d="M5.6 13.8c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.5H1.8C1 8.1.5 9.9.5 11.6s.5 3.5 1.3 5.1l3.8-2.9z"/><path fill="#EA4335" d="M12 4.7c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.2 15.1 0 12 0 7.5 0 3.7 2.6 1.8 6.5l3.8 2.9C6.5 6.7 9 4.7 12 4.7z"/></svg>
        Continue with Google
      </button>
      <div className="relative my-6"><div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div><div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or email</span></div></div>

      <form onSubmit={submit} className="space-y-3">
        {mode === "signup" && <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />}
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <input required type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} className="w-full px-4 py-3 rounded-md border border-input bg-background text-sm" />
        <button disabled={loading} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md hover:bg-primary/90 disabled:opacity-50">{loading ? "Please wait..." : (mode === "signin" ? "Sign In" : "Create Account")}</button>
      </form>
      <p className="text-center text-sm text-muted-foreground mt-6">
        {mode === "signin" ? "Don't have an account?" : "Already have an account?"}{" "}
        <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="text-primary font-semibold hover:underline">{mode === "signin" ? "Sign up" : "Sign in"}</button>
      </p>
    </div>
  );
}
