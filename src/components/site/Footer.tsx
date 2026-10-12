import { Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin, LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";

/**
 * Discreet owner entry point. The link is only a convenience — the real gate is
 * the admin role check in the database (RLS + is_admin()), so exposing it never
 * grants access to a customer.
 */
function OwnerLink() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: ures } = await supabase.auth.getUser();
      if (!ures.user) {
        if (!cancelled) setIsAdmin(false);
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", ures.user.id)
        .in("role", ["super_admin", "inventory_manager", "sales_manager"])
        .limit(1)
        .maybeSingle();
      if (!cancelled) setIsAdmin(!!data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Button asChild variant="ghost" size="icon" className="text-background/70 hover:text-gold hover:bg-background/10">
      <Link to={isAdmin ? "/admin/dashboard" : "/admin/login"} rel="nofollow"
        aria-label={isAdmin ? "Admin portal" : "Owner login"} title={isAdmin ? "Admin portal" : "Owner login"}>
        <LogIn aria-hidden className="h-4 w-4" />
      </Link>
    </Button>
  );
}


export function Footer() {
  const stars = Array.from({ length: 26 }).map((_, i) => ({
    left: (i * 41 + 7) % 100,
    top: (i * 23 + 5) % 55,
    d: (i % 5) * 0.8,
    s: 1 + (i % 3),
  }));

  return (
    <footer className="relative bg-gradient-forest text-background mt-8 overflow-hidden">
      {/* Night sky: moon, stars, soft glow */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute right-[8%] top-10 h-16 w-16 rounded-full bg-[color:var(--gold)]/80 blur-[1px] shadow-gold animate-float" />
        <div className="absolute right-[8%] top-10 h-16 w-16 rounded-full bg-[color:var(--gold)]/25 blur-2xl" />
        {stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-background animate-twinkle"
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }}
          />
        ))}
      </div>



      <div className="container-page py-6 grid gap-5 md:grid-cols-4 relative">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-2">
            <Logo className="h-9 w-9 shrink-0" />
            <h3 className="font-serif text-xl text-gold">M/s Brunda Traders</h3>
          </div>
          <p className="text-xs text-background/70 max-w-md leading-relaxed">
            Farm-fresh rice directly from our fields, milled in our own facility, and delivered to wholesalers and families across India.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-xs tracking-luxe text-gold">Quick Links</h4>
          <ul className="space-y-1.5 text-xs text-background/80">
            <li><Link to="/products" className="hover:text-gold transition-smooth">Products</Link></li>
            <li><Link to="/about" className="hover:text-gold transition-smooth">About Us</Link></li>
            <li><Link to="/processing" className="hover:text-gold transition-smooth">Our Process</Link></li>
            <li><Link to="/contact" className="hover:text-gold transition-smooth">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-xs tracking-luxe text-gold">Contact</h4>
          <ul className="space-y-2 text-xs text-background/80">
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 mt-0.5" /><a href="tel:+919071108591">+91 90711 08591</a></li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 mt-0.5" /><a href="mailto:tejaswinireddy157@gmail.com" className="break-all">tejaswinireddy157@gmail.com</a></li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5" /><span>Reddy Street, B.D. Halli, Bellary, Karnataka, India</span></li>
          </ul>
        </div>
      </div>
      <div className="rule-gold relative" />
      <div className="relative py-2 text-xs text-background/60 container-page flex items-center justify-between gap-3">
        <span>© {new Date().getFullYear()} M/s Brunda Traders. All rights reserved.</span>
        <div className="shrink-0 mr-16"><OwnerLink /></div>
      </div>

    </footer>
  );
}
