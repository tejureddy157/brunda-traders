import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Package, Boxes, ShoppingBag, Users,
  BarChart3, Bell, LogOut, Shield, FileText, Layers, Receipt, KeyRound,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AdminUser } from "@/lib/admin";

const nav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/billing", label: "Billing", icon: Receipt },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/packs", label: "Pack Sizes", icon: Layers },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/reports", label: "Reports", icon: FileText },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/security", label: "Account Security", icon: KeyRound },
];


export function AdminShell({ admin, children }: { admin: AdminUser; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Ambient glow */}
      <div aria-hidden className="pointer-events-none fixed inset-0 opacity-70" style={{ background: "radial-gradient(60% 45% at 12% 0%, rgba(212,175,55,0.10) 0%, transparent 60%), radial-gradient(55% 45% at 95% 100%, rgba(14,90,54,0.28) 0%, transparent 60%)" }} />
      {/* Sidebar */}
      <aside className={`${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900/80 backdrop-blur-xl border-r border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}>
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(212,175,55,0.7)]">
              <Shield className="h-5 w-5 text-slate-950" />
            </div>
            <div>
              <div className="font-bold text-white">Brunda Admin</div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-slate-400">Control Panel</div>
            </div>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map((n) => {
            const active = pathname === n.to || pathname.startsWith(n.to + "/");
            const Icon = n.icon;
            return (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                  active
                    ? "bg-amber-500/10 text-amber-300 border border-amber-500/25 shadow-[0_10px_30px_-16px_rgba(212,175,55,0.8)]"
                    : "text-slate-400 border border-transparent hover:bg-white/5 hover:text-white hover:translate-x-0.5"
                }`}>
                <span className={`absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-gradient-to-b from-amber-300 to-amber-600 transition-all duration-300 ${active ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`} />
                <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-800 bg-slate-900">
          <div className="px-3 py-2 mb-2">
            <div className="text-xs text-slate-500">Signed in as</div>
            <div className="text-sm text-white truncate">{admin.email}</div>
            <div className="text-[10px] uppercase tracking-wider text-amber-500 mt-0.5">{admin.roles[0].replace("_", " ")}</div>
          </div>
          <button onClick={signOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 lg:ml-0 min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center px-4 lg:px-8 gap-4">
          <button onClick={() => setOpen(!open)} className="lg:hidden text-slate-400">
            <Bell className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <a href="/" target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-white">View site →</a>
        </header>
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
