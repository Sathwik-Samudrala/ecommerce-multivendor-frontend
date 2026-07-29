import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ADMIN_NAV } from "@/components/layout/adminNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { getAllSellers, getAllCoupons, updateSellerStatus } from "@/services/api/admin.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import type { AccountStatus } from "@/types/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { AccountStatusBadge } from "@/components/dashboard/StatusBadge";
import { Store, ShieldCheck, Clock3, BadgePercent } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Seller management — ApnaMart Admin" },
      {
        name: "description",
        content: "Review, approve and moderate seller accounts across the ApnaMart marketplace.",
      },
      { property: "og:title", content: "Seller management — ApnaMart Admin" },
      { property: "og:description", content: "Review, approve and moderate seller accounts." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_ADMIN"]}>
      <AdminSellersPage />
    </ProtectedRoute>
  ),
});

const STATUSES: AccountStatus[] = [
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "DEACTIVATED",
  "BANNED",
  "CLOSED",
];

function AdminSellersPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<AccountStatus | "ALL">("ALL");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: QK.sellers(filter),
    queryFn: () => getAllSellers(filter === "ALL" ? undefined : filter),
  });
  const allSellers = useQuery({ queryKey: QK.sellers("ALL"), queryFn: () => getAllSellers() });
  const coupons = useQuery({ queryKey: QK.coupons, queryFn: getAllCoupons });

  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: AccountStatus }) =>
      updateSellerStatus(id, status),
    onSuccess: () => {
      toast.success("Seller status updated");
      qc.invalidateQueries({ queryKey: ["sellers"] });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const sellers = data ?? [];
  const totalSellers = allSellers.data ?? [];
  const activeSellers = totalSellers.filter((s) => s.accountStatus === "ACTIVE").length;
  const pendingSellers = totalSellers.filter(
    (s) => s.accountStatus === "PENDING_VERIFICATION",
  ).length;
  const activeCoupons = (coupons.data ?? []).filter((c) => c.active).length;

  return (
    <DashboardLayout title="Sellers" items={ADMIN_NAV}>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total sellers"
          value={String(totalSellers.length)}
          icon={<Store className="h-5 w-5" />}
        />
        <StatCard
          label="Active sellers"
          value={String(activeSellers)}
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Pending verification"
          value={String(pendingSellers)}
          icon={<Clock3 className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Active coupons"
          value={String(activeCoupons)}
          icon={<BadgePercent className="h-5 w-5" />}
        />
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{sellers.length} seller(s)</h2>
        <div className="flex items-center gap-2">
          <Select
            value={filter}
            onValueChange={(value) => setFilter(value as AccountStatus | "ALL")}
          >
            <SelectTrigger className="w-56" aria-label="Filter sellers by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => refetch()}>
            Refresh
          </Button>
        </div>
      </div>

      {isLoading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
      ) : sellers.length === 0 ? (
        <EmptyState title="No sellers found" description="Try a different status filter." />
      ) : (
        <div className="card-surface overflow-hidden p-0">
          <div className="max-h-[70vh] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card shadow-sm">
                <TableRow>
                  <TableHead scope="col">Seller</TableHead>
                  <TableHead scope="col">Business</TableHead>
                  <TableHead scope="col">Email</TableHead>
                  <TableHead scope="col">Verified</TableHead>
                  <TableHead scope="col">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellers.map((seller) => (
                  <TableRow key={seller.id}>
                    <TableCell className="font-medium">{seller.sellerName}</TableCell>
                    <TableCell>{seller.businessDetails?.businessName ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{seller.email}</TableCell>
                    <TableCell>
                      <Badge variant={seller.isEmailVerified ? "default" : "secondary"}>
                        {seller.isEmailVerified ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <AccountStatusBadge
                        status={seller.accountStatus}
                        className="mb-1.5 block w-fit"
                      />
                      <Select
                        value={seller.accountStatus}
                        onValueChange={(value) =>
                          changeStatus.mutate({ id: seller.id, status: value as AccountStatus })
                        }
                      >
                        <SelectTrigger
                          className="w-52"
                          aria-label={`Status for ${seller.sellerName}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status.replace(/_/g, " ")}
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
