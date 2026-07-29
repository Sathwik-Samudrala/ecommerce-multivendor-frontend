import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Copy, Loader2, Package, ShoppingBag, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { confirmPayment } from "@/services/api/order.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";

export const Route = createFileRoute("/payment-success")({
  validateSearch: (search: Record<string, unknown>) => ({
    payment_id: (search.payment_id as string) || (search.razorpay_payment_id as string) || "",
    payment_link_id:
      (search.payment_link_id as string) || (search.razorpay_payment_link_id as string) || "",
    order_id: (search.order_id as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Payment confirmation — ApnaMart" },
      {
        name: "description",
        content: "We're confirming your ApnaMart payment and finalising your order.",
      },
      { property: "og:title", content: "Payment confirmation — ApnaMart" },
      { property: "og:description", content: "Confirming your payment and finalising your order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentSuccessPage,
});

function PaymentSuccessPage() {
  const { payment_id, payment_link_id } = Route.useSearch();
  const qc = useQueryClient();
  const fired = useRef(false);

  const confirm = useMutation({
    mutationFn: () => confirmPayment(payment_id, payment_link_id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.orders });
      qc.invalidateQueries({ queryKey: QK.cart });
    },
  });

  useEffect(() => {
    if (!fired.current && payment_id && payment_link_id) {
      fired.current = true;
      confirm.mutate();
    }
  }, [confirm, payment_id, payment_link_id]);

  const failed = confirm.isError || !payment_id || !payment_link_id;
  const pending = confirm.isPending;

  const copyReference = () => {
    if (!payment_id) return;
    navigator.clipboard.writeText(payment_id).then(() => toast.success("Reference copied"));
  };

  return (
    <ShopLayout>
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center sm:py-20">
        <div
          className={
            pending
              ? "rounded-full bg-muted p-5"
              : failed
                ? "rounded-full bg-destructive/10 p-5"
                : "rounded-full bg-success/10 p-5"
          }
          aria-hidden="true"
        >
          {pending ? (
            <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
          ) : failed ? (
            <XCircle className="h-12 w-12 text-destructive" />
          ) : (
            <CheckCircle2 className="h-12 w-12 text-success" />
          )}
        </div>

        <h1 className="mt-6 text-2xl font-bold" role="status" aria-live="polite">
          {pending
            ? "Confirming your payment…"
            : failed
              ? "We couldn't confirm this payment"
              : "Payment successful"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {pending
            ? "Please hold on while we verify your payment with the bank."
            : failed
              ? toErrorMessage(confirm.error) ||
                "If money was deducted it will be reflected on your order shortly."
              : "Thanks for shopping with ApnaMart. Your order is confirmed and being processed."}
        </p>

        {!pending && payment_id && (
          <div className="mt-6 w-full rounded-xl border border-border bg-card p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Payment reference
                </p>
                <p className="truncate font-mono font-medium">{payment_id}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Copy payment reference"
                className="shrink-0"
                onClick={copyReference}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {!pending && !failed && (
          <div className="mt-6 w-full space-y-3 rounded-xl border border-border bg-card p-4 text-left text-sm">
            <p className="font-medium">What happens next</p>
            <Separator />
            <ul className="space-y-2 text-muted-foreground">
              <li className="flex gap-2">
                <Package className="h-4 w-4 shrink-0 translate-y-0.5" aria-hidden="true" />
                The seller will pack and ship your order soon.
              </li>
              <li className="flex gap-2">
                <ShoppingBag className="h-4 w-4 shrink-0 translate-y-0.5" aria-hidden="true" />
                Track progress anytime from your orders page.
              </li>
            </ul>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/orders">View my orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/products">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </ShopLayout>
  );
}
