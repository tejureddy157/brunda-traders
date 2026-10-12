import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/analytics")({
  head: () => pageHead("Analytics — Brunda Traders Admin", "View Brunda Traders sales analytics and reports.", true),
  beforeLoad: () => {
    throw redirect({ to: "/admin/reports" });
  },
});
