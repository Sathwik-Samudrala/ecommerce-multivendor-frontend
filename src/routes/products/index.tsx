import { Heart, Star } from "lucide-react";
import { formatINR, productImage } from "@/utils/format";
import type { Product } from "@/types/api";
import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { ProductCard } from "@/components/common/ProductCard";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@/components/common/States";
import {
  ActiveFilterChips,
  FilterPanel,
  type ShopFilters,
} from "@/components/common/ProductFilters";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProducts } from "@/services/api/product.service";
import { QK, SORT_OPTIONS } from "@/constants";
import { toErrorMessage } from "@/services/api/client";
import { useWishlistToggle } from "@/hooks/useCommerce";
import { averageRating } from "@/utils/format";
import { cn } from "@/lib/utils";

interface ProductSearch extends ShopFilters {
  sort?: string;
  page?: number;
}

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    category: (search.category as string) || undefined,
    color: (search.color as string) || undefined,
    size: (search.size as string) || undefined,
    brand: (search.brand as string) || undefined,
    minPrice: search.minPrice ? Number(search.minPrice) : undefined,
    maxPrice: search.maxPrice ? Number(search.maxPrice) : undefined,
    minDiscount: search.minDiscount ? Number(search.minDiscount) : undefined,
    minRating: search.minRating ? Number(search.minRating) : undefined,
    sort: (search.sort as string) || undefined,
    page: search.page ? Number(search.page) : 0,
  }),
  head: () => ({
    meta: [
      { title: "Shop All Products — ApnaMart" },
      {
        name: "description",
        content:
          "Browse every product on ApnaMart. Filter by category, price, seller, rating and discount, then sort to find your perfect match.",
      },
      { property: "og:title", content: "Shop All Products — ApnaMart" },
      {
        property: "og:description",
        content: "Filter, sort and discover products from verified sellers.",
      },
    ],
  }),
  component: ProductListPage,
});

function ProductListPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const wishlist = useWishlistToggle();
  const [view, setView] = useState<"grid" | "list">("grid");

  const setSearch = (patch: Partial<ProductSearch>) =>
    navigate({ to: ".", search: { ...search, ...patch, page: patch.page ?? 0 } });

  const clearAll = () => navigate({ to: ".", search: { page: 0 } });

  const query = useQuery({
    queryKey: QK.products(search),
    queryFn: () =>
      getProducts({
        category: search.category,
        color: search.color,
        size: search.size,
        brand: search.brand,
        minPrice: search.minPrice,
        maxPrice: search.maxPrice,
        minDiscount: search.minDiscount,
        sort: search.sort,
        PageNumber: search.page ?? 0,
      }),
  });

  const rawProducts = query.data?.content ?? [];
  const products = useMemo(() => {
    if (!search.minRating) return rawProducts;
    return rawProducts.filter((p) => averageRating(p.reviews ?? []) >= search.minRating!);
  }, [rawProducts, search.minRating]);

  const sellers = useMemo(() => {
    const names = new Set<string>();
    rawProducts.forEach((p) => {
      const name = p.seller?.businessDetails?.businessName ?? p.seller?.sellerName;
      if (name) names.add(name);
    });
    return Array.from(names);
  }, [rawProducts]);

  const totalPages = query.data?.totalPages ?? 0;
  const page = search.page ?? 0;

  const filters: ShopFilters = {
    category: search.category,
    color: search.color,
    size: search.size,
    brand: search.brand,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    minDiscount: search.minDiscount,
    minRating: search.minRating,
  };

  return (
    <ShopLayout>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6">
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {search.category ? (
                <BreadcrumbLink asChild>
                  <Link to="/products">Products</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>Products</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {search.category && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="capitalize">{search.category}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {search.category ? `${search.category} products` : "All products"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {query.isLoading
                ? "Loading…"
                : `${products.length} of ${query.data?.totalElements ?? 0} products`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-4">
                  <FilterPanel filters={filters} onChange={setSearch} sellers={sellers} />
                </div>
              </SheetContent>
            </Sheet>

            <Select
              value={search.sort ?? ""}
              onValueChange={(value) => setSearch({ sort: value || undefined })}
            >
              <SelectTrigger className="w-44 sm:w-52" aria-label="Sort products">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.filter((o) => o.value).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="hidden items-center gap-1 rounded-md border border-border p-1 sm:flex">
              <Button
                type="button"
                size="icon"
                variant={view === "grid" ? "default" : "ghost"}
                className="h-7 w-7"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant={view === "list" ? "default" : "ghost"}
                className="h-7 w-7"
                aria-label="List view"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden h-fit lg:block">
            <div className="card-surface sticky top-24 space-y-5 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </p>
              <FilterPanel filters={filters} onChange={setSearch} sellers={sellers} />
              <Button variant="ghost" className="w-full" onClick={clearAll}>
                Clear filters
              </Button>
            </div>
          </aside>

          <div className="min-w-0">
            <ActiveFilterChips filters={filters} onChange={setSearch} onClearAll={clearAll} />

            {query.isLoading ? (
              <ProductGridSkeleton />
            ) : query.error ? (
              <ErrorState message={toErrorMessage(query.error)} onRetry={() => query.refetch()} />
            ) : products.length === 0 ? (
              <EmptyState
                title="No products match these filters"
                description="Try widening your price range or clearing filters."
                action={
                  <Button variant="outline" onClick={clearAll}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <>
                <div
                  className={cn(
                    view === "grid"
                      ? "grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4"
                      : "flex flex-col gap-3",
                  )}
                >
                  {products.map((product) =>
                    view === "grid" ? (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onWishlist={(id) => wishlist.mutate(id)}
                      />
                    ) : (
                      <ProductListRow
                        key={product.id}
                        product={product}
                        onWishlist={(id) => wishlist.mutate(id)}
                      />
                    ),
                  )}
                </div>

                {totalPages > 1 && (
                  <nav
                    className="mt-8 flex items-center justify-center gap-2"
                    aria-label="Pagination"
                  >
                    <Button
                      variant="outline"
                      disabled={page <= 0}
                      onClick={() => setSearch({ page: page - 1 })}
                    >
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages })
                        .slice(0, 7)
                        .map((_, i) => (
                          <Button
                            key={i}
                            size="icon"
                            variant={i === page ? "default" : "ghost"}
                            className="h-9 w-9"
                            aria-current={i === page ? "page" : undefined}
                            onClick={() => setSearch({ page: i })}
                          >
                            {i + 1}
                          </Button>
                        ))}
                      {totalPages > 7 && (
                        <span className="px-2 text-sm text-muted-foreground">… {totalPages}</span>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      disabled={page + 1 >= totalPages}
                      onClick={() => setSearch({ page: page + 1 })}
                    >
                      Next
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </ShopLayout>
  );
}

function ProductListRow({
  product,
  onWishlist,
}: {
  product: Product;
  onWishlist: (id: number) => void;
}) {
  const rating = averageRating(product.reviews ?? []);
  return (
    <article className="card-surface flex gap-4 p-3 sm:p-4">
      <Link
        to="/products/$productId"
        params={{ productId: String(product.id) }}
        className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-surface sm:h-32 sm:w-32"
      >
        <img
          src={productImage(product.images)}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {product.seller?.businessDetails?.businessName ??
              product.category?.name ??
              "Marketplace"}
          </p>
          <Link
            to="/products/$productId"
            params={{ productId: String(product.id) }}
            className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base"
          >
            {product.title}
          </Link>
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-success">
            <Star className="h-3 w-3 fill-current" /> {rating || "New"}
          </span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-lg font-bold">{formatINR(product.sellingPrice)}</p>
            {product.mrpPrice > product.sellingPrice && (
              <p className="text-xs text-muted-foreground line-through">
                {formatINR(product.mrpPrice)}
              </p>
            )}
          </div>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="Toggle wishlist"
            onClick={() => onWishlist(product.id)}
            className="h-9 w-9 shrink-0 rounded-full"
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
