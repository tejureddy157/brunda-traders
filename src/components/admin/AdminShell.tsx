import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Package, Boxes, ShoppingBag,
  LogOut, Shield, FileText, Receipt, KeyRound, Menu, X, Inbox,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AdminUser } from "@/lib/admin";

const nav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/billing", label: "Billing", icon: Receipt },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/orders", label: "Orders & Customers", icon: ShoppingBag },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { to: "/admin/reports", label: "Reports & Analytics", icon: FileText },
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
    <div className="min-h-screen flex bg-[#0b0f12] text-zinc-100">
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />
      )}

      {/* Sidebar */}
      <aside
        className={`${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 shrink-0 bg-zinc-900/95 backdrop-blur-md border-r border-white/10 transition-transform duration-200 ease-out`}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-700 flex items-center justify-center">
              <Shield className="h-5 w-5 text-zinc-950" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-white truncate">Brunda Admin</div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-zinc-400">Control Panel</div>
            </div>
          </div>
          <button className="lg:hidden text-zinc-400" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto">
          {nav.map((n) => {
            const active = pathname === n.to || pathname.startsWith(n.to + "/");
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                preload="intent"
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-emerald-500/12 text-emerald-300 border border-emerald-500/25"
                    : "text-zinc-400 border border-transparent hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-zinc-800 bg-zinc-900">
          <div className="px-3 py-2 mb-2 min-w-0">
            <div className="text-xs text-zinc-500">Signed in as</div>
            <div className="text-sm text-white truncate">{admin.email}</div>
            <div className="text-[10px] uppercase tracking-wider text-teal-400 mt-0.5">{admin.roles[0].replace("_", " ")}</div>
          </div>
          <button onClick={signOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-zinc-900/90 backdrop-blur border-b border-zinc-800 flex items-center px-4 lg:px-8 gap-4">
          <button onClick={() => setOpen(true)} className="lg:hidden text-zinc-300 p-1 -ml-1" aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1" />
          <a href="/" target="_blank" rel="noreferrer" className="text-xs text-zinc-400 hover:text-white">View site →</a>
        </header>
        <main className="p-4 lg:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}
