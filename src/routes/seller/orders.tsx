import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SELLER_NAV } from "@/components/layout/sellerNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSellerOrders, updateSellerOrderStatus } from "@/services/api/order.service";
import { toErrorMessage } from "@/services/api/client";
import { ORDER_STATUS_FLOW, QK } from "@/constants";
import { formatDate, formatINR } from "@/utils/format";
import type { OrderStatus } from "@/types/api";

export const Route = createFileRoute("/seller/orders")({
  head: () => ({
    meta: [
      { title: "Seller orders — ApnaMart" },
      {
        name: "description",
        content:
          "Fulfil customer orders and update delivery status from your ApnaMart seller account.",
      },
      { property: "og:title", content: "Seller orders — ApnaMart" },
      { property: "og:description", content: "Fulfil orders and update delivery status." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_SELLER"]} loginPath="/seller/login">
      <SellerOrdersPage />
    </ProtectedRoute>
  ),
});

const STATUSES: OrderStatus[] = [...ORDER_STATUS_FLOW, "CANCELLED"];

function SellerOrdersPage() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: QK.sellerOrders,
    queryFn: getSellerOrders,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      updateSellerOrderStatus(id, status),
    onSuccess: () => {
      toast.success("Order status updated");
      qc.invalidateQueries({ queryKey: QK.sellerOrders });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const orders = data ?? [];

  return (
    <DashboardLayout title="Orders" items={SELLER_NAV}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{orders.length} order(s)</h2>
      </div>

      {isLoading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Orders from customers will appear here." />
      ) : (
        <div className="card-surface overflow-hidden p-0">
          <div className="max-h-[70vh] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card shadow-sm">
                <TableRow>
                  <TableHead scope="col">Order</TableHead>
                  <TableHead scope="col">Date</TableHead>
                  <TableHead scope="col">Items</TableHead>
                  <TableHead scope="col">Total</TableHead>
                  <TableHead scope="col">Payment</TableHead>
                  <TableHead scope="col">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.orderId ?? order.id}</TableCell>
                    <TableCell>{formatDate(order.orderDate)}</TableCell>
                    <TableCell>{order.totalItem}</TableCell>
                    <TableCell className="font-semibold">
                      {formatINR(order.totalSellingPrice)}
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.orderStatus}
                        onValueChange={(value) =>
                          updateStatus.mutate({ id: order.id, status: value as OrderStatus })
                        }
                      >
                        <SelectTrigger className="w-40" aria-label={`Status for order ${order.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
