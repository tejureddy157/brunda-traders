import { Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin, ShieldCheck, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./Logo";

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

  if (isAdmin) {
    return (
      <Link
        to="/admin/dashboard"
        className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1 text-gold hover:bg-gold/10 transition"
      >
        <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal
      </Link>
    );
  }

  return (
    <Link
      to="/admin/login"
      rel="nofollow"
      aria-label="Owner and staff login"
      className="inline-flex items-center gap-1.5 text-background/30 hover:text-gold transition"
    >
      <Lock className="h-3 w-3" /> Owner Login
    </Link>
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
    <footer className="relative bg-gradient-forest text-background mt-24 overflow-hidden">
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
        {/* Animated paddy silhouette */}
        <div className="absolute bottom-0 left-0 right-0 h-24 flex items-end justify-between px-2 opacity-40">
          {Array.from({ length: 48 }).map((_, i) => (
            <svg key={i} viewBox="0 0 12 60" className="h-16 w-3 animate-sway" style={{ animationDelay: `${(i % 7) * 0.5}s` }}>
              <path d="M6 60 Q5 32 3 8" fill="none" stroke="var(--gold)" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
              <ellipse cx="2" cy="12" rx="1.6" ry="4" fill="var(--gold)" opacity="0.6" />
              <ellipse cx="5" cy="20" rx="1.6" ry="4" fill="var(--gold)" opacity="0.5" />
            </svg>
          ))}
        </div>
      </div>

      <div className="container-page py-16 grid gap-10 md:grid-cols-4 relative">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <Logo className="h-12 w-12" />
            <h3 className="font-serif text-2xl text-gold">M/s Brunda Traders</h3>
          </div>
          <p className="text-sm text-background/70 max-w-md leading-relaxed">
            Farm-fresh rice directly from our fields, milled in our own facility, and delivered to wholesalers and families across India.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-xs tracking-luxe text-gold">Quick Links</h4>
          <ul className="space-y-2 text-sm text-background/80">
            <li><Link to="/products" className="hover:text-gold transition-smooth">Products</Link></li>
            <li><Link to="/about" className="hover:text-gold transition-smooth">About Us</Link></li>
            <li><Link to="/processing" className="hover:text-gold transition-smooth">Our Process</Link></li>
            <li><Link to="/contact" className="hover:text-gold transition-smooth">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-xs tracking-luxe text-gold">Contact</h4>
          <ul className="space-y-3 text-sm text-background/80">
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 mt-0.5" /><a href="tel:+919071108591">+91 90711 08591</a></li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 mt-0.5" /><a href="mailto:tejaswinireddy157@gmail.com" className="break-all">tejaswinireddy157@gmail.com</a></li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 mt-0.5" /><span>Reddy Street, B.D. Halli, Bellary, Karnataka, India</span></li>
          </ul>
        </div>
      </div>
      <div className="rule-gold relative" />
      <div className="relative py-6 text-xs text-background/60 container-page flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-3 text-center">
        <span>© {new Date().getFullYear()} M/s Brunda Traders. All rights reserved.</span>
        <OwnerLink />
      </div>

    </footer>
  );
}
