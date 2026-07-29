import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ADMIN_NAV } from "@/components/layout/adminNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createCoupon, deleteCoupon, getAllCoupons } from "@/services/api/admin.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatINR } from "@/utils/format";

export const Route = createFileRoute("/admin/coupons")({
  head: () => ({
    meta: [
      { title: "Coupons — ApnaMart Admin" },
      {
        name: "description",
        content: "Create and manage discount coupons for the ApnaMart marketplace.",
      },
      { property: "og:title", content: "Coupons — ApnaMart Admin" },
      { property: "og:description", content: "Create and manage marketplace discount coupons." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_ADMIN"]}>
      <AdminCouponsPage />
    </ProtectedRoute>
  ),
});

const schema = z.object({
  code: z.string().min(3, "Enter a coupon code"),
  discountPercentage: z.coerce.number().min(1).max(90),
  minimumOrderValue: z.coerce.number().nonnegative(),
  validityStartDate: z.string().min(1, "Pick a start date"),
  validityEndDate: z.string().min(1, "Pick an end date"),
});
type Values = z.input<typeof schema>;

function AdminCouponsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: QK.coupons,
    queryFn: getAllCoupons,
  });

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      discountPercentage: "" as unknown as number,
      minimumOrderValue: "" as unknown as number,
      validityStartDate: "",
      validityEndDate: "",
    },
  });

  const create = useMutation({
    mutationFn: (values: Values) => createCoupon(schema.parse(values)),
    onSuccess: () => {
      toast.success("Coupon created");
      form.reset();
      qc.invalidateQueries({ queryKey: QK.coupons });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: deleteCoupon,
    onSuccess: () => {
      toast.success("Coupon deleted");
      qc.invalidateQueries({ queryKey: QK.coupons });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const coupons = data ?? [];

  return (
    <DashboardLayout title="Coupons" items={ADMIN_NAV}>
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <form
          className="card-surface h-fit space-y-4 p-6"
          onSubmit={form.handleSubmit((values) => create.mutate(values))}
        >
          <h2 className="text-lg font-semibold">Create coupon</h2>
          {(
            [
              ["code", "Coupon code", "text"],
              ["discountPercentage", "Discount %", "number"],
              ["minimumOrderValue", "Minimum order value (₹)", "number"],
              ["validityStartDate", "Valid from", "date"],
              ["validityEndDate", "Valid until", "date"],
            ] as const
          ).map(([field, label, type]) => (
            <div key={field} className="space-y-1.5">
              <Label htmlFor={field}>{label}</Label>
              <Input id={field} type={type} {...form.register(field)} />
              {form.formState.errors[field] && (
                <p className="text-sm text-destructive">{form.formState.errors[field]?.message}</p>
              )}
            </div>
          ))}
          <Button type="submit" className="w-full" disabled={create.isPending}>
            {create.isPending ? "Creating…" : "Create coupon"}
          </Button>
        </form>

        <div>
          {isLoading ? (
            <ListSkeleton rows={4} />
          ) : error ? (
            <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
          ) : coupons.length === 0 ? (
            <EmptyState title="No coupons yet" description="Create your first discount coupon." />
          ) : (
            <div className="card-surface overflow-hidden p-0">
              <div className="max-h-[65vh] overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Min order</TableHead>
                      <TableHead>Validity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coupons.map((coupon) => (
                      <TableRow key={coupon.id}>
                        <TableCell className="font-medium">{coupon.code}</TableCell>
                        <TableCell>{coupon.discountPercentage}%</TableCell>
                        <TableCell>{formatINR(coupon.minimumOrderValue)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(coupon.validityStartDate)} –{" "}
                          {formatDate(coupon.validityEndDate)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              coupon.active
                                ? "border-transparent bg-success/15 text-success"
                                : "border-transparent bg-secondary text-secondary-foreground"
                            }
                          >
                            {coupon.active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete coupon ${coupon.code}`}
                            className="text-destructive"
                            onClick={() => remove.mutate(coupon.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
