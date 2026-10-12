import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/customers")({
  head: () => pageHead("Customers — Brunda Traders Admin", "Manage Brunda Traders customers and their orders.", true),
  beforeLoad: () => {
    throw redirect({ to: "/admin/orders" });
  },
});
