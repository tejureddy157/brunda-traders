import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const ADMIN_EMAIL = "admin@brundatraders.com";

export type AdminRole = "super_admin" | "inventory_manager" | "sales_manager";

export type AdminUser = { id: string; email: string; roles: AdminRole[] };

export function useRequireAdmin() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: ures } = await supabase.auth.getUser();
      if (!ures.user) {
        navigate({ to: "/admin/login" });
        return;
      }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", ures.user.id);
      const adminRoles = (roles ?? [])
        .map((r) => r.role as string)
        .filter((r): r is AdminRole =>
          r === "super_admin" || r === "inventory_manager" || r === "sales_manager",
        );
      if (adminRoles.length === 0 || (ures.user.email ?? "").toLowerCase() !== ADMIN_EMAIL) {
        await supabase.auth.signOut();
        navigate({ to: "/admin/login" });
        return;
      }
      setAdmin({ id: ures.user.id, email: ures.user.email ?? "", roles: adminRoles });
      setLoading(false);
    })();
  }, [navigate]);

  return { admin, loading };
}
