import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CheckCircle2, Circle } from "lucide-react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ErrorState, ListSkeleton } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cancelOrder, getOrderById } from "@/services/api/order.service";
import { toErrorMessage } from "@/services/api/client";
import { ORDER_STATUS_FLOW, QK } from "@/constants";
import { formatDate, formatINR, productImage } from "@/utils/format";

export const Route = createFileRoute("/orders/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Order #${params.orderId} — ApnaMart` },
      {
        name: "description",
        content: "Order timeline, items, shipping address and payment status.",
      },
      { property: "og:title", content: "Order details — ApnaMart" },
      { property: "og:description", content: "Order timeline, items and payment status." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <OrderDetailPage />
    </ProtectedRoute>
  ),
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const qc = useQueryClient();
  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: QK.order(orderId),
    queryFn: () => getOrderById(orderId),
  });

  const cancel = useMutation({
    mutationFn: () => cancelOrder(Number(orderId)),
    onSuccess: () => {
      toast.success("Order cancelled");
      qc.invalidateQueries({ queryKey: QK.order(orderId) });
      qc.invalidateQueries({ queryKey: QK.orders });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const currentIndex = order ? ORDER_STATUS_FLOW.indexOf(order.orderStatus as never) : -1;

  return (
    <ShopLayout>
      <PageShell
        title={`Order #${order?.orderId ?? orderId}`}
        description={order ? `Placed ${formatDate(order.orderDate)}` : undefined}
        actions={
          <Button asChild variant="outline">
            <Link to="/orders">All orders</Link>
          </Button>
        }
      >
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error || !order ? (
          <ErrorState
            message={toErrorMessage(error) || "Order not found"}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <section className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Status</h2>
                  <Badge variant="secondary">{order.orderStatus}</Badge>
                </div>
                {order.orderStatus === "CANCELLED" ? (
                  <p className="mt-4 text-sm text-destructive">This order was cancelled.</p>
                ) : (
                  <ol className="mt-5 space-y-4">
                    {ORDER_STATUS_FLOW.map((status, index) => {
                      const done = index <= currentIndex;
                      return (
                        <li key={status} className="flex items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-success" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground" />
                          )}
                          <span
                            className={
                              done ? "text-sm font-medium" : "text-sm text-muted-foreground"
                            }
                          >
                            {status}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>

              <section className="card-surface p-6">
                <h2 className="text-lg font-semibold">Items</h2>
                <ul className="mt-4 space-y-4">
                  {order.orderItems?.map((item) => (
                    <li key={item.id} className="flex gap-4">
                      <img
                        src={productImage(item.product?.images)}
                        alt={item.product?.title ?? "Product"}
                        loading="lazy"
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to="/products/$productId"
                          params={{ productId: String(item.product?.id) }}
                          className="line-clamp-2 font-medium hover:text-primary"
                        >
                          {item.product?.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Qty {item.quantity}
                          {item.size ? ` · Size ${item.size}` : ""}
                        </p>
                      </div>
                      <span className="font-semibold">{formatINR(item.sellingPrice)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="card-surface p-6">
                <h2 className="text-lg font-semibold">Payment</h2>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">MRP</dt>
                    <dd>{formatINR(order.totalMrpPrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd className="text-success">-{formatINR(order.discount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Payment status</dt>
                    <dd>{order.paymentStatus}</dd>
                  </div>
                </dl>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold">
                  <span>Total paid</span>
                  <span>{formatINR(order.totalSellingPrice)}</span>
                </div>
              </section>

              <section className="card-surface p-6">
                <h2 className="text-lg font-semibold">Shipping address</h2>
                <address className="mt-2 text-sm not-italic leading-relaxed text-muted-foreground">
                  {order.shippingAddress?.name}
                  <br />
                  {order.shippingAddress?.address}, {order.shippingAddress?.locality}
                  <br />
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} —{" "}
                  {order.shippingAddress?.pinCode}
                  <br />
                  {order.shippingAddress?.mobile}
                </address>
              </section>

              {order.orderStatus !== "CANCELLED" && order.orderStatus !== "DELIVERED" && (
                <Button
                  variant="outline"
                  className="w-full text-destructive"
                  onClick={() => cancel.mutate()}
                  disabled={cancel.isPending}
                >
                  {cancel.isPending ? "Cancelling…" : "Cancel order"}
                </Button>
              )}
            </aside>
          </div>
        )}
      </PageShell>
    </ShopLayout>
  );
}
