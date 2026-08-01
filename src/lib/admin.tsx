import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type AdminRole = "super_admin" | "inventory_manager" | "sales_manager";

export type AdminUser = { id: string; email: string; roles: AdminRole[] };

/** Auto sign-out after this much inactivity (ms). */
export const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000;
/** How often we re-validate the session with the auth server (ms). */
const SESSION_CHECK_INTERVAL_MS = 60 * 1000;

const ADMIN_ROLES: AdminRole[] = ["super_admin", "inventory_manager", "sales_manager"];

/**
 * Admin identity is decided by the database (public.user_roles) — never by a
 * hardcoded email/password in the codebase. Grant or revoke access by adding /
 * removing a row in user_roles for that account.
 */
export async function fetchAdminRoles(userId: string): Promise<AdminRole[]> {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return (data ?? [])
    .map((r) => r.role as AdminRole)
    .filter((r) => ADMIN_ROLES.includes(r));
}

export function useRequireAdmin() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const lastActive = useRef(Date.now());

  const kick = useCallback(
    async (message?: string) => {
      await supabase.auth.signOut();
      if (message) toast.error(message);
      navigate({ to: "/admin/login", replace: true });
    },
    [navigate],
  );

  // Initial gate: valid session + admin role in the database.
  useEffect(() => {
    (async () => {
      const { data: ures } = await supabase.auth.getUser();
      if (!ures.user) {
        navigate({ to: "/admin/login", replace: true });
        return;
      }
      const roles = await fetchAdminRoles(ures.user.id);
      if (roles.length === 0) {
        await kick("This account does not have admin access.");
        return;
      }
      setAdmin({ id: ures.user.id, email: ures.user.email ?? "", roles });
      setLoading(false);
    })();
  }, [navigate, kick]);

  // Inactivity auto-logout + short-lived session revalidation.
  useEffect(() => {
    if (!admin) return;

    const bump = () => {
      lastActive.current = Date.now();
    };
    const events = ["mousedown", "keydown", "touchstart", "scroll", "visibilitychange"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));

    const timer = window.setInterval(async () => {
      if (Date.now() - lastActive.current > ADMIN_IDLE_TIMEOUT_MS) {
        await kick("Signed out after 15 minutes of inactivity.");
        return;
      }
      // Re-validate with the auth server; a revoked/expired token ends the session.
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        await kick("Your session expired. Please sign in again.");
        return;
      }
      const roles = await fetchAdminRoles(data.user.id);
      if (roles.length === 0) await kick("Admin access was revoked.");
    }, SESSION_CHECK_INTERVAL_MS);

    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(timer);
    };
  }, [admin, kick]);

  return { admin, loading };
}
