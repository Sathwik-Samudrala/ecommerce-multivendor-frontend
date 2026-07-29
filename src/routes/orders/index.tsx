import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getUserOrders } from "@/services/api/order.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { formatDate, formatINR, productImage } from "@/utils/format";

export const Route = createFileRoute("/orders/")({
  head: () => ({
    meta: [
      { title: "Your orders — ApnaMart" },
      {
        name: "description",
        content: "Track every ApnaMart order, view delivery status and manage returns.",
      },
      { property: "og:title", content: "Your orders — ApnaMart" },
      { property: "og:description", content: "Track delivery status for all your purchases." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <OrdersPage />
    </ProtectedRoute>
  ),
});

function OrdersPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: QK.orders,
    queryFn: getUserOrders,
  });
  const orders = data ?? [];

  return (
    <ShopLayout>
      <PageShell title="Your orders" description="Track and manage your purchases">
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            icon={<Package className="h-7 w-7" />}
            description="Once you place an order it will show up here."
            action={
              <Button asChild>
                <Link to="/products">Start shopping</Link>
              </Button>
            }
          />
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Order #{order.orderId ?? order.id}</p>
                    <p className="text-xs text-muted-foreground">
                      Placed {formatDate(order.orderDate)} · {order.totalItem} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{order.orderStatus}</Badge>
                    <span className="font-semibold">{formatINR(order.totalSellingPrice)}</span>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/orders/$orderId" params={{ orderId: String(order.id) }}>
                        View
                      </Link>
                    </Button>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 overflow-x-auto">
                  {order.orderItems?.slice(0, 6).map((item) => (
                    <img
                      key={item.id}
                      src={productImage(item.product?.images)}
                      alt={item.product?.title ?? "Product"}
                      loading="lazy"
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </PageShell>
    </ShopLayout>
  );
}
