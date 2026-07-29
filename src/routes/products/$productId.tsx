import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Heart, ShieldCheck, ShoppingCart, Store, Truck } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { ProductCard } from "@/components/common/ProductCard";
import { ProductGallery } from "@/components/common/ProductGallery";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/States";
import { Rating } from "@/components/common/Rating";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  createReview,
  getProductById,
  getProductReviews,
  getProducts,
} from "@/services/api/product.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { averageRating, formatDate, formatINR, productImage } from "@/utils/format";
import {
  getRecentlyViewed,
  pushRecentlyViewed,
  type RecentlyViewedItem,
} from "@/utils/recentlyViewed";
import { useCartMutations, useWishlistToggle } from "@/hooks/useCommerce";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/api";

export const Route = createFileRoute("/products/$productId")({
  loader: async ({ params, context }) => {
    try {
      const product = await context.queryClient.ensureQueryData({
        queryKey: QK.product(params.productId),
        queryFn: () => getProductById(params.productId),
      });
      return { product };
    } catch {
      return { product: undefined };
    }
  },
  head: ({ params, loaderData }) => {
    const product = loaderData?.product;
    const title = product
      ? `${product.title} — ApnaMart`
      : `Product #${params.productId} — ApnaMart`;
    const description = product
      ? product.description?.slice(0, 155) ||
        "Product details, specifications and verified customer reviews on ApnaMart."
      : "Product details, specifications, seller information and verified customer reviews on ApnaMart.";

    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ];

    if (!product) return { meta };

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      description: product.description,
      image: product.images ?? [],
      sku: String(product.id),
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: product.sellingPrice,
        availability:
          product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
      ...(product.reviews?.length
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: averageRating(product.reviews),
              reviewCount: product.reviews.length,
            },
          }
        : {}),
    };

    return {
      meta,
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
    };
  },
  component: ProductDetailPage,
});

const reviewSchema = z.object({
  reviewText: z.string().min(5, "Please write at least 5 characters").max(1000),
  reviewRating: z.number().min(1, "Pick a rating").max(5),
});
type ReviewValues = z.infer<typeof reviewSchema>;

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { add } = useCartMutations();
  const wishlist = useWishlistToggle();
  const [size, setSize] = useState<string>("");
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([]);

  const productQuery = useQuery({
    queryKey: QK.product(productId),
    queryFn: () => getProductById(productId),
  });
  const reviewsQuery = useQuery({
    queryKey: QK.productReviews(productId),
    queryFn: () => getProductReviews(productId),
  });
  const product = productQuery.data;

  const related = useQuery({
    queryKey: QK.products({ related: product?.category?.name }),
    queryFn: () => getProducts({ category: product?.category?.name, PageNumber: 0 }),
    enabled: !!product?.category?.name,
  });

  // Read recently viewed on mount only (avoid hydration mismatch).
  useEffect(() => {
    setRecentlyViewed(getRecentlyViewed().filter((item) => String(item.id) !== productId));
  }, [productId]);

  // Record this product as viewed once it has loaded.
  useEffect(() => {
    if (!product) return;
    pushRecentlyViewed({
      id: product.id,
      title: product.title,
      image: productImage(product.images),
      price: product.sellingPrice,
    });
  }, [product]);

  const form = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { reviewText: "", reviewRating: 5 },
  });

  const reviewMutation = useMutation({
    mutationFn: (values: ReviewValues) => createReview(productId, { ...values, productImages: [] }),
    onSuccess: () => {
      toast.success("Review posted");
      form.reset({ reviewText: "", reviewRating: 5 });
      qc.invalidateQueries({ queryKey: QK.productReviews(productId) });
      qc.invalidateQueries({ queryKey: QK.product(productId) });
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  if (productQuery.isLoading) {
    return (
      <ShopLayout>
        <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </ShopLayout>
    );
  }

  if (productQuery.error || !product) {
    return (
      <ShopLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <ErrorState
            message={toErrorMessage(productQuery.error) || "Product not found"}
            onRetry={() => productQuery.refetch()}
          />
        </div>
      </ShopLayout>
    );
  }

  const sizes = (product.sizes ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const reviews = reviewsQuery.data ?? [];
  const rating = averageRating(reviews);
  const inStock = product.quantity > 0;
  const lowStock = inStock && product.quantity <= 5;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate({ to: "/auth/login", search: { redirect: `/products/${productId}` } });
      return;
    }
    add.mutate({ productId: product.id, size: size || sizes[0] || "FREE", quantity: 1 });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    if (isAuthenticated) navigate({ to: "/cart" });
  };

  const sellerName = product.seller?.businessDetails?.businessName ?? product.seller?.sellerName;

  return (
    <ShopLayout>
      <div className="mx-auto max-w-[1600px] px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/products">Products</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {product.category?.name && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      to="/products"
                      search={{ category: product.category.name }}
                      className="capitalize"
                    >
                      {product.category.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[200px] truncate">{product.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <ProductGallery images={product.images ?? []} title={product.title} />
          </div>

          <div className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <p className="text-sm text-muted-foreground">{sellerName ?? "Marketplace seller"}</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.title}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Rating value={rating} />
                <span className="text-sm text-muted-foreground">
                  {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "border-none",
                    inStock
                      ? lowStock
                        ? "bg-warning/15 text-warning"
                        : "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive",
                  )}
                >
                  {inStock
                    ? lowStock
                      ? `Only ${product.quantity} left`
                      : "In stock"
                    : "Out of stock"}
                </Badge>
              </div>

              <div className="mt-5 flex flex-wrap items-end gap-3">
                <span className="text-3xl font-bold">{formatINR(product.sellingPrice)}</span>
                {product.mrpPrice > product.sellingPrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatINR(product.mrpPrice)}
                    </span>
                    <span className="rounded-full bg-success/10 px-2 py-1 text-sm font-semibold text-success">
                      {product.discountPercent}% off
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes</p>

              {sizes.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-sm font-medium">Select size</p>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((option) => (
                      <Button
                        key={option}
                        variant={size === option ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSize(option)}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7 hidden flex-wrap gap-3 sm:flex">
                <Button size="lg" onClick={handleAddToCart} disabled={add.isPending || !inStock}>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {inStock ? "Add to cart" : "Out of stock"}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={handleBuyNow}
                  disabled={add.isPending || !inStock}
                >
                  Buy now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  aria-label="Toggle wishlist"
                  onClick={() => wishlist.mutate(product.id)}
                >
                  <Heart className="mr-2 h-4 w-4" /> Wishlist
                </Button>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Truck className="h-4 w-4 shrink-0 text-primary" /> Delivery in ~7 days
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> Secure Razorpay checkout
                </div>
              </div>

              {product.seller && (
                <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {sellerName ?? "Marketplace seller"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {product.seller.pickupAddress?.city
                        ? `Ships from ${product.seller.pickupAddress.city}`
                        : "Verified seller on ApnaMart"}
                    </p>
                  </div>
                </div>
              )}

              <Separator className="my-7" />

              <section>
                <h2 className="text-lg font-semibold">Description</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </section>

              <section className="mt-7">
                <h2 className="text-lg font-semibold">Specifications</h2>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {[
                    ["Colour", product.color || "—"],
                    ["Sizes", product.sizes || "—"],
                    ["Category", product.category?.name ?? "—"],
                    ["In stock", String(product.quantity)],
                    ["Listed on", formatDate(product.createdAt)],
                    ["Seller", product.seller?.sellerName ?? "—"],
                  ].map(([labelText, value]) => (
                    <div
                      key={labelText}
                      className="flex justify-between gap-3 border-b border-border py-1.5"
                    >
                      <dt className="text-muted-foreground">{labelText}</dt>
                      <dd className="truncate text-right font-medium capitalize">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-14">
          <h2 className="text-xl font-bold">Customer reviews</h2>

          {isAuthenticated && (
            <form
              className="card-surface mt-4 space-y-3 p-5"
              onSubmit={form.handleSubmit((values) => reviewMutation.mutate(values))}
            >
              <p className="text-sm font-medium">Write a review</p>
              <Rating
                size="md"
                value={form.watch("reviewRating")}
                onChange={(value) => form.setValue("reviewRating", value, { shouldValidate: true })}
              />
              <Textarea
                placeholder="Share your experience with this product"
                aria-label="Review text"
                {...form.register("reviewText")}
              />
              {form.formState.errors.reviewText && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.reviewText.message}
                </p>
              )}
              <Button type="submit" disabled={reviewMutation.isPending}>
                {reviewMutation.isPending ? "Posting…" : "Post review"}
              </Button>
            </form>
          )}

          <div className="mt-6">
            {reviewsQuery.isLoading ? (
              <ListSkeleton rows={3} />
            ) : reviews.length === 0 ? (
              <EmptyState
                title="No reviews yet"
                description="Be the first to review this product."
              />
            ) : (
              <ul className="space-y-4">
                {reviews.map((review) => (
                  <li key={review.id} className="card-surface p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">
                        {review.user?.userName ?? "Verified buyer"}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <Rating value={review.rating} />
                    <p className="mt-2 text-sm text-muted-foreground">{review.reviewText}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Related */}
        {(related.data?.content?.length ?? 0) > 1 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold">Related products</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {related
                .data!.content.filter((p) => p.id !== product.id)
                .slice(0, 5)
                .map((p) => (
                  <ProductCard key={p.id} product={p} onWishlist={(id) => wishlist.mutate(id)} />
                ))}
            </div>
          </section>
        )}

        {/* Recently viewed */}
        {recentlyViewed.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold">Recently viewed</h2>
            <div className="mt-5 flex gap-4 overflow-x-auto pb-2">
              {recentlyViewed.map((item) => (
                <Link
                  key={item.id}
                  to="/products/$productId"
                  params={{ productId: String(item.id) }}
                  className="card-surface w-36 shrink-0 overflow-hidden transition-shadow hover:shadow-lift"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-2.5">
                    <p className="line-clamp-2 text-xs font-medium">{item.title}</p>
                    <p className="mt-1 text-sm font-bold">{formatINR(item.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-background/95 p-3 backdrop-blur sm:hidden">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label="Toggle wishlist"
          onClick={() => wishlist.mutate(product.id)}
          className="shrink-0"
        >
          <Heart className="h-4 w-4" />
        </Button>
        <Button
          className="flex-1"
          variant="secondary"
          onClick={handleAddToCart}
          disabled={add.isPending || !inStock}
        >
          <ShoppingCart className="mr-2 h-4 w-4" /> Add to cart
        </Button>
        <Button className="flex-1" onClick={handleBuyNow} disabled={add.isPending || !inStock}>
          Buy now
        </Button>
      </div>
    </ShopLayout>
  );
}
