import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/customers")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/orders" });
  },
});
