import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BadgePercent, Heart, ShoppingBag, Sparkles, Store, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import {
  EmptyState,
  ErrorState,
  ListSkeleton,
  ProductGridSkeleton,
} from "@/components/common/States";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ProductCard } from "@/components/common/ProductCard";
import { QuantityStepper } from "@/components/cart/QuantityStepper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCart, useCartMutations, useWishlistToggle } from "@/hooks/useCommerce";
import { getProducts } from "@/services/api/product.service";
import { QK } from "@/constants";
import { toErrorMessage } from "@/services/api/client";
import { formatINR, productImage } from "@/utils/format";
import type { CartItem } from "@/types/api";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — ApnaMart" },
      {
        name: "description",
        content: "Review the items in your ApnaMart cart, apply coupons and checkout securely.",
      },
      { property: "og:title", content: "Your cart — ApnaMart" },
      { property: "og:description", content: "Review items, apply coupons and checkout securely." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <CartPage />
    </ProtectedRoute>
  ),
});

function groupBySeller(items: CartItem[]) {
  const groups = new Map<string, { key: string; label: string; items: CartItem[] }>();
  for (const item of items) {
    const key = item.product.seller ? String(item.product.seller.id) : "unassigned";
    const label =
      item.product.seller?.businessDetails?.businessName ||
      item.product.seller?.sellerName ||
      "Marketplace";
    if (!groups.has(key)) groups.set(key, { key, label, items: [] });
    groups.get(key)!.items.push(item);
  }
  return Array.from(groups.values());
}

function CartPage() {
  const navigate = useNavigate();
  const { data: cart, isLoading, error, refetch } = useCart();
  const { update, remove, coupon } = useCartMutations();
  const wishlist = useWishlistToggle();
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);

  const items = cart?.cartItems ?? [];
  const grouped = useMemo(() => groupBySeller(items), [items]);
  const savings = (cart?.totalMrpPrice ?? 0) - (cart?.totalSellingPrice ?? 0);

  const firstCategory = items[0]?.product.category?.name;
  const recommendations = useQuery({
    queryKey: QK.products({ category: firstCategory, PageNumber: 0 }),
    queryFn: () => getProducts({ category: firstCategory, PageNumber: 0 }),
    enabled: items.length > 0,
  });
  const recommendedProducts = (recommendations.data?.content ?? [])
    .filter((p) => !items.some((i) => i.product.id === p.id))
    .slice(0, 5);

  const handleApplyCoupon = () => {
    setCouponError(null);
    coupon.mutate(
      { apply: "true", code, orderValue: cart?.totalSellingPrice ?? 0 },
      {
        onError: (err) => setCouponError(toErrorMessage(err)),
        onSuccess: () => setCode(""),
      },
    );
  };

  const moveToWishlist = (item: CartItem) => {
    wishlist.mutate(item.product.id, {
      onSuccess: () => remove.mutate(item.id),
    });
  };

  return (
    <ShopLayout>
      <PageShell title="Your cart" description={`${cart?.totalItem ?? 0} item(s) in your cart`}>
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Browse the marketplace and add something you love."
            icon={<ShoppingBag className="h-7 w-7" />}
            action={
              <Button asChild>
                <Link to="/products">Shop products</Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
              <div className="space-y-6">
                {grouped.map((group) => (
                  <section key={group.key} className="card-surface overflow-hidden p-0">
                    <div className="flex items-center gap-2 border-b border-border bg-surface px-4 py-3">
                      <Store
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <p className="truncate text-sm font-semibold">{group.label}</p>
                    </div>
                    <ul className="divide-y divide-border">
                      {group.items.map((item) => (
                        <li key={item.id} className="flex gap-4 p-4">
                          <Link
                            to="/products/$productId"
                            params={{ productId: String(item.product.id) }}
                            className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-surface"
                          >
                            <img
                              src={productImage(item.product.images)}
                              alt={item.product.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to="/products/$productId"
                                params={{ productId: String(item.product.id) }}
                                className="line-clamp-2 min-w-0 font-medium hover:text-primary"
                              >
                                {item.product.title}
                              </Link>
                              <Button
                                size="icon"
                                variant="ghost"
                                aria-label="Remove item"
                                className="shrink-0 text-muted-foreground hover:text-destructive"
                                onClick={() => setRemoveTarget(item)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            {item.size && (
                              <p className="text-xs text-muted-foreground">Size: {item.size}</p>
                            )}
                            <div className="mt-1 flex items-baseline gap-2">
                              <p className="font-semibold">{formatINR(item.sellingPrice)}</p>
                              {item.mrpPrice > item.sellingPrice && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatINR(item.mrpPrice)}
                                </p>
                              )}
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <QuantityStepper
                                quantity={item.quantity}
                                disabled={update.isPending}
                                onChange={(next) => update.mutate({ id: item.id, quantity: next })}
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                className="gap-1.5 text-muted-foreground"
                                disabled={wishlist.isPending}
                                onClick={() => moveToWishlist(item)}
                              >
                                <Heart className="h-3.5 w-3.5" />
                                Move to wishlist
                              </Button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <aside className="card-surface h-fit space-y-4 p-6 lg:sticky lg:top-24">
                <h2 className="text-lg font-semibold">Order summary</h2>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">MRP total</dt>
                    <dd>{formatINR(cart?.totalMrpPrice)}</dd>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Savings</dt>
                      <dd className="text-success">-{formatINR(savings)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="text-success">Free</dd>
                  </div>
                </dl>
                <Separator />
                <div className="flex justify-between text-base font-bold" aria-live="polite">
                  <span>Total</span>
                  <span>{formatINR(cart?.totalSellingPrice)}</span>
                </div>
                {savings > 0 && (
                  <p className="flex items-center gap-1.5 rounded-lg bg-success/10 px-3 py-2 text-xs font-medium text-success">
                    <BadgePercent className="h-3.5 w-3.5 shrink-0" />
                    You're saving {formatINR(savings)} on this order
                  </p>
                )}

                <div className="space-y-2">
                  <label htmlFor="coupon" className="text-sm font-medium">
                    Coupon code
                  </label>
                  {cart?.couponCode ? (
                    <div className="flex items-center justify-between rounded-lg bg-success/10 px-3 py-2 text-sm">
                      <span className="min-w-0 truncate font-medium text-success">
                        {cart.couponCode} applied
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="shrink-0"
                        disabled={coupon.isPending}
                        onClick={() =>
                          coupon.mutate({
                            apply: "false",
                            code: cart.couponCode as string,
                            orderValue: cart.totalSellingPrice,
                          })
                        }
                      >
                        <X className="mr-1 h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <Input
                          id="coupon"
                          value={code}
                          onChange={(e) => {
                            setCode(e.target.value.toUpperCase());
                            setCouponError(null);
                          }}
                          placeholder="SAVE10"
                          aria-invalid={!!couponError}
                        />
                        <Button
                          variant="outline"
                          disabled={!code || coupon.isPending}
                          onClick={handleApplyCoupon}
                        >
                          Apply
                        </Button>
                      </div>
                      {couponError && (
                        <p className="text-sm text-destructive" role="alert">
                          {couponError}
                        </p>
                      )}
                    </>
                  )}
                </div>

                <Button className="w-full" size="lg" onClick={() => navigate({ to: "/checkout" })}>
                  Proceed to checkout
                </Button>
              </aside>
            </div>

            {(recommendations.isLoading || recommendedProducts.length > 0) && (
              <section className="mt-10 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h2 className="text-lg font-semibold">You might also like</h2>
                </div>
                {recommendations.isLoading ? (
                  <ProductGridSkeleton count={5} />
                ) : (
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
                    {recommendedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </PageShell>

      <AlertDialog open={!!removeTarget} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove item?</AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget
                ? `"${removeTarget.product.title}" will be removed from your cart.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (removeTarget) remove.mutate(removeTarget.id);
                setRemoveTarget(null);
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ShopLayout>
  );
}
