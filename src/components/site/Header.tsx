import { Link } from "@tanstack/react-router";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Logo } from "./Logo";



const nav = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/about", label: "About Us" },
  { to: "/bulk-calculator", label: "Bulk Calculator" },
  { to: "/ai-recommend", label: "AI Recommend" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="glass-card rounded-none border-x-0 border-t-0 shadow-soft transition-smooth">
        <div className={`container-page flex items-center justify-between gap-4 transition-smooth ${scrolled ? "h-16" : "h-20"}`}>
          <Link to="/" className="group flex items-center gap-3 shrink-0">
            <Logo className={`transition-smooth drop-shadow-[0_4px_16px_color-mix(in_oklab,var(--primary)_35%,transparent)] group-hover:rotate-[8deg] ${scrolled ? "h-10 w-10" : "h-12 w-12"}`} />
            <div className="leading-tight">
              <div className="font-serif font-bold text-lg tracking-tight bg-gradient-to-r from-primary via-primary to-[color:var(--gold)] bg-clip-text text-transparent">Brunda Traders</div>
              <div className="text-[9px] font-bold tracking-luxe text-muted-foreground">Premium YPR Rice</div>
            </div>
          </Link>


          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">

            {nav.map((n) => (
              <Link key={n.to} to={n.to} preload="intent" className="relative text-sm font-medium text-foreground/75 hover:text-primary transition-smooth after:absolute after:left-0 after:-bottom-1.5 after:h-[2px] after:w-full after:origin-right after:scale-x-0 after:bg-gradient-gold after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100"
                activeProps={{ className: "text-primary after:scale-x-100 after:origin-left" }} activeOptions={{ exact: n.to === "/" }}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/cart" className="btn-luxe relative inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-forest text-primary-foreground shadow-soft">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-sm font-semibold">Cart</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full bg-gradient-gold text-gold-foreground text-xs font-extrabold leading-none flex items-center justify-center ring-2 ring-background shadow-gold tabular-nums">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
            <button onClick={() => setOpen(!open)} className="lg:hidden p-2 rounded-full hover:bg-secondary transition-smooth" aria-label="Menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden border-t border-border/60 glass-card rounded-none">

            <nav className="container-page py-4 flex flex-col gap-1">
              {nav.map((n, i) => (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                  className="py-2.5 text-base font-medium hover:text-primary transition-smooth animate-fade-in-up"
                  style={{ animationDelay: `${i * 45}ms` }}>
                  {n.label}
                </Link>
              ))}
              
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
