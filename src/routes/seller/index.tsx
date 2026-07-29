import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, IndianRupee, Package, Receipt, ShoppingBag } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SELLER_NAV } from "@/components/layout/sellerNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ErrorState, ListSkeleton } from "@/components/common/States";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/StatCard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { OrderStatusBadge } from "@/components/dashboard/StatusBadge";
import { getSellerReport, getSellerTransactions } from "@/services/api/admin.service";
import { getSellerOrders } from "@/services/api/order.service";
import { getSellerProducts } from "@/services/api/product.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { buildRevenueSeries, LOW_STOCK_THRESHOLD } from "@/utils/dashboard";
import { formatDate, formatINR, productImage } from "@/utils/format";

export const Route = createFileRoute("/seller/")({
  head: () => ({
    meta: [
      { title: "Seller dashboard — ApnaMart" },
      {
        name: "description",
        content: "Earnings, orders and inventory insights for ApnaMart sellers.",
      },
      { property: "og:title", content: "Seller dashboard — ApnaMart" },
      { property: "og:description", content: "Earnings, orders and inventory at a glance." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_SELLER"]} loginPath="/seller/login">
      <SellerDashboard />
    </ProtectedRoute>
  ),
});

function SellerDashboard() {
  const report = useQuery({ queryKey: QK.sellerReport, queryFn: getSellerReport });
  const orders = useQuery({ queryKey: QK.sellerOrders, queryFn: getSellerOrders });
  const products = useQuery({ queryKey: QK.sellerProducts, queryFn: getSellerProducts });
  const transactions = useQuery({
    queryKey: QK.sellerTransactions,
    queryFn: getSellerTransactions,
  });

  const ordersList = orders.data ?? [];
  const productsList = products.data ?? [];

  const totalOrders = report.data?.totalOrders ?? ordersList.length;
  const revenue =
    report.data?.totalEarnings ?? ordersList.reduce((sum, o) => sum + o.totalSellingPrice, 0);
  const avgOrderValue = totalOrders > 0 ? revenue / totalOrders : 0;

  const lowStock = [...productsList]
    .filter((p) => p.quantity <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 6);

  const revenueSeries = buildRevenueSeries(ordersList);
  const anyLoading = report.isLoading || orders.isLoading || products.isLoading;

  return (
    <DashboardLayout title="Seller dashboard" items={SELLER_NAV}>
      {report.error ? (
        <ErrorState message={toErrorMessage(report.error)} onRetry={() => report.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {anyLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Total revenue"
                value={formatINR(revenue)}
                icon={<IndianRupee className="h-5 w-5" />}
                hint="Lifetime earnings"
              />
              <StatCard
                label="Total orders"
                value={String(totalOrders)}
                icon={<ShoppingBag className="h-5 w-5" />}
                tone="success"
                hint={`${report.data?.canceledOrders ?? 0} cancelled`}
              />
              <StatCard
                label="Products listed"
                value={String(productsList.length)}
                icon={<Package className="h-5 w-5" />}
                tone="warning"
                hint={
                  lowStock.length > 0 ? `${lowStock.length} low on stock` : "Stock levels healthy"
                }
              />
              <StatCard
                label="Avg. order value"
                value={formatINR(avgOrderValue)}
                icon={<Receipt className="h-5 w-5" />}
              />
            </>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card-surface p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Revenue trend</h2>
            <span className="text-xs text-muted-foreground">
              Last {revenueSeries.length || 0} active days
            </span>
          </div>
          {orders.isLoading ? (
            <ListSkeleton rows={4} />
          ) : revenueSeries.length === 0 ? (
            <p className="grid h-72 place-items-center text-sm text-muted-foreground">
              No orders yet — revenue trends will appear here once you receive sales.
            </p>
          ) : (
            <RevenueChart data={revenueSeries} />
          )}
        </section>

        <section className="card-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning-foreground" />
            <h2 className="text-lg font-semibold">Low stock alerts</h2>
          </div>
          {products.isLoading ? (
            <ListSkeleton rows={3} />
          ) : lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All products are well stocked.</p>
          ) : (
            <ul className="space-y-3">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={productImage(product.images)}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <span className="line-clamp-1 flex-1">{product.title}</span>
                  <span
                    className={
                      product.quantity === 0
                        ? "font-semibold text-destructive"
                        : "font-semibold text-warning-foreground"
                    }
                  >
                    {product.quantity === 0 ? "Out of stock" : `${product.quantity} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card-surface p-6">
          <h2 className="text-lg font-semibold">Recent orders</h2>
          {orders.isLoading ? (
            <ListSkeleton rows={3} />
          ) : ordersList.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {ordersList.slice(0, 6).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">#{order.orderId ?? order.id}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.orderDate)}</p>
                  </div>
                  <OrderStatusBadge status={order.orderStatus} />
                  <span className="shrink-0 font-semibold">
                    {formatINR(order.totalSellingPrice)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-surface p-6">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          {transactions.isLoading ? (
            <ListSkeleton rows={3} />
          ) : (transactions.data?.length ?? 0) === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No transactions yet — completed sales will show up here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {transactions.data!.slice(0, 6).map((txn) => (
                <li key={txn.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{txn.customer?.userName ?? "Customer"}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(txn.date)}</p>
                  </div>
                  <span className="shrink-0 font-semibold">
                    {formatINR(txn.order?.totalSellingPrice)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
