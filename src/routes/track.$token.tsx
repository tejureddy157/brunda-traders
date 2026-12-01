import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Clock3, PackageCheck, RefreshCw, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { getGuestOrderByToken, type GuestOrderLookup } from "@/lib/guest-orders.functions";
import { guestOrderStatuses, isGuestOrderStatus } from "@/lib/guest-order-utils";
import { inr } from "@/lib/cart";

const trackingQuery = (token: string) => queryOptions<GuestOrderLookup>({
  queryKey: ["guest-order-tracking", token],
  queryFn: async (): Promise<GuestOrderLookup> => {
    if (!/^[0-9a-f]{64}$/.test(token)) return { found: false };
    return getGuestOrderByToken({ data: { token } });
  },
});

export const Route = createFileRoute("/track/$token")({
  head: () => ({
    meta: [
      ...pageHead("Track an Order — M/s Brunda Traders", "View the delivery progress of a Brunda Traders order request.", true).meta,
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(trackingQuery(params.token)),
  component: OrderTracking,
});

const progressStatuses = guestOrderStatuses.filter((status) => status !== "cancelled");
const progressIcons = [Clock3, Check, PackageCheck, Truck, Check];

function OrderTracking() {
  const { token } = Route.useParams();
  const { data, refetch, isFetching } = useSuspenseQuery(trackingQuery(token));

  if (!data.found) {
    return (
      <div className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-xl border-y border-border py-10 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Private order link</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold">We couldn’t find this order</h1>
          <p className="mt-3 text-sm text-muted-foreground">Check the link in your WhatsApp message or contact our team for help.</p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/products"><ArrowLeft className="h-4 w-4" /> Back to rice</Link>
          </Button>
        </div>
      </div>
    );
  }

  const status = isGuestOrderStatus(data.status) ? data.status : "pending";
  const currentStep = status === "cancelled" ? -1 : progressStatuses.indexOf(status);
  const statusLabels: Record<string, string> = {
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    processing: "Being prepared",
    shipped: "On the way",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  return (
    <div className="container-page py-8 md:py-14">
      <div className="mx-auto max-w-4xl">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Continue shopping
        </Link>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-gold/35 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Order tracking</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold md:text-4xl">{data.reference}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Placed {new Date(data.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <Button type="button" variant="outline" onClick={() => void refetch()} disabled={isFetching} className="rounded-full">
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh status
          </Button>
        </div>

        <section className="py-8" aria-labelledby="tracking-status-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="tracking-status-title" className="font-serif text-xl font-semibold">{statusLabels[status] ?? "Order in progress"}</h2>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${status === "cancelled" ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-gold/40 bg-secondary text-primary"}`}>
              {status}
            </span>
          </div>
          {status === "cancelled" ? (
            <p className="mt-3 text-sm text-muted-foreground">This request was cancelled. Contact our team if you need help.</p>
          ) : (
            <ol className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-5" aria-label="Order progress">
              {progressStatuses.map((step, index) => {
                const Icon = progressIcons[index] ?? PackageCheck;
                const complete = index <= currentStep;
                return (
                  <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border ${complete ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className={`text-xs font-medium ${complete ? "text-foreground" : "text-muted-foreground"}`}>{statusLabels[step]}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {status === "pending" && <p className="mt-5 border-l-2 border-gold pl-3 text-sm text-muted-foreground">Stock, delivery charges, and payment details are confirmed by the Brunda Traders team on WhatsApp.</p>}
        </section>

        <section className="border-t border-border py-6" aria-labelledby="order-items-title">
          <h2 id="order-items-title" className="font-serif text-xl font-semibold">Rice in this request</h2>
          <div className="mt-4 divide-y divide-border">
            {data.items.map((item, index) => (
              <div key={`${item.product_name}-${item.weight_kg}-${index}`} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="font-medium">{item.product_name} <span className="text-muted-foreground">· {item.weight_kg} kg × {item.quantity}</span></span>
                <span className="font-semibold text-primary">{inr(item.line_total_inr)}</span>
              </div>
            ))}
          </div>
          <dl className="ml-auto mt-4 max-w-sm space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Rice subtotal</dt><dd>{inr(data.subtotal_inr)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>Confirmed on WhatsApp</dd></div>
            <div className="flex justify-between border-t border-border pt-3 font-semibold"><dt>Rice total</dt><dd className="text-primary">{inr(data.total_inr)}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}