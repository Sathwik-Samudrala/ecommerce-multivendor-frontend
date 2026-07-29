import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Pencil, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SELLER_NAV } from "@/components/layout/sellerNav";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteProduct, getSellerProducts } from "@/services/api/product.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { LOW_STOCK_THRESHOLD } from "@/utils/dashboard";
import { formatINR, productImage } from "@/utils/format";

export const Route = createFileRoute("/seller/products/")({
  head: () => ({
    meta: [
      { title: "Manage products — ApnaMart Seller" },
      {
        name: "description",
        content: "View, update and remove the products listed in your ApnaMart store.",
      },
      { property: "og:title", content: "Manage products — ApnaMart Seller" },
      { property: "og:description", content: "View, update and remove your listings." },
    ],
  }),
  component: () => (
    <ProtectedRoute roles={["ROLE_SELLER"]} loginPath="/seller/login">
      <SellerProductsPage />
    </ProtectedRoute>
  ),
});

function StockBadge({ quantity }: { quantity: number }) {
  if (quantity === 0)
    return (
      <Badge className="border-transparent bg-destructive/10 text-destructive">Out of stock</Badge>
    );
  if (quantity <= LOW_STOCK_THRESHOLD)
    return (
      <Badge className="border-transparent bg-warning/20 text-warning-foreground">
        {quantity} left
      </Badge>
    );
  return (
    <Badge className="border-transparent bg-success/15 text-success">{quantity} in stock</Badge>
  );
}

function SellerProductsPage() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: QK.sellerProducts,
    queryFn: getSellerProducts,
  });

  const remove = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("Product deleted");
      qc.invalidateQueries({ queryKey: QK.sellerProducts });
    },
    onError: (err) => toast.error(toErrorMessage(err)),
  });

  const products = data ?? [];

  return (
    <DashboardLayout title="Products" items={SELLER_NAV}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{products.length} listing(s)</h2>
        <Button asChild>
          <Link to="/seller/products/new">Add product</Link>
        </Button>
      </div>

      {isLoading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="List your first product to start selling."
          action={
            <Button asChild>
              <Link to="/seller/products/new">Add product</Link>
            </Button>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden p-0">
          <div className="max-h-[70vh] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card shadow-sm">
                <TableRow>
                  <TableHead scope="col">Product</TableHead>
                  <TableHead scope="col">Price</TableHead>
                  <TableHead scope="col">MRP</TableHead>
                  <TableHead scope="col">Stock</TableHead>
                  <TableHead scope="col" className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={productImage(product.images)}
                          alt={product.title}
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <Link
                          to="/products/$productId"
                          params={{ productId: String(product.id) }}
                          className="line-clamp-1 max-w-xs font-medium hover:text-primary"
                        >
                          {product.title}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatINR(product.sellingPrice)}
                    </TableCell>
                    <TableCell className="text-muted-foreground line-through">
                      {formatINR(product.mrpPrice)}
                    </TableCell>
                    <TableCell>
                      <StockBadge quantity={product.quantity} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`View ${product.title}`}
                          asChild
                        >
                          <Link
                            to="/products/$productId"
                            params={{ productId: String(product.id) }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${product.title}`}
                          className="text-destructive hover:text-destructive"
                          onClick={() => remove.mutate(product.id)}
                          disabled={remove.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
