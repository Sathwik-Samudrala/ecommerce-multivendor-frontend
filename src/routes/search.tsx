import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProductCard } from "@/components/common/ProductCard";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@/components/common/States";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchProducts } from "@/services/api/product.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { useWishlistToggle } from "@/hooks/useCommerce";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({ q: (search.q as string) || "" }),
  head: () => ({
    meta: [
      { title: "Search products — ApnaMart" },
      {
        name: "description",
        content: "Search thousands of products across every ApnaMart category.",
      },
      { property: "og:title", content: "Search products — ApnaMart" },
      { property: "og:description", content: "Find exactly what you need across every category." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const wishlist = useWishlistToggle();

  const query = useQuery({
    queryKey: QK.search(q),
    queryFn: () => searchProducts(q),
    enabled: q.trim().length > 0,
  });

  const results = query.data ?? [];

  return (
    <ShopLayout>
      <PageShell
        title={q ? `Results for “${q}”` : "Search"}
        description={q ? `${results.length} product(s) found` : "Type a keyword to start searching"}
      >
        <form
          className="mb-8 flex max-w-xl gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("q");
            navigate({ to: ".", search: { q: String(value ?? "") } });
          }}
        >
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search products, brands and more"
            aria-label="Search products"
          />
          <Button type="submit">
            <Search className="mr-2 h-4 w-4" /> Search
          </Button>
        </form>

        {!q ? (
          <EmptyState
            title="Start typing"
            description="Search by product name, brand or category."
          />
        ) : query.isLoading ? (
          <ProductGridSkeleton count={5} />
        ) : query.error ? (
          <ErrorState message={toErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : results.length === 0 ? (
          <EmptyState
            title="No matches"
            description="Try a different keyword or browse all products."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onWishlist={(id) => wishlist.mutate(id)}
              />
            ))}
          </div>
        )}
      </PageShell>
    </ShopLayout>
  );
}
