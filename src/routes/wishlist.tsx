import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ProductCard } from "@/components/common/ProductCard";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useWishlist, useWishlistToggle } from "@/hooks/useCommerce";
import { toErrorMessage } from "@/services/api/client";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your wishlist — ApnaMart" },
      { name: "description", content: "Saved products you love, ready whenever you are." },
      { property: "og:title", content: "Your wishlist — ApnaMart" },
      { property: "og:description", content: "Saved products you love, ready whenever you are." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <WishlistPage />
    </ProtectedRoute>
  ),
});

function WishlistPage() {
  const { data, isLoading, error, refetch } = useWishlist();
  const toggle = useWishlistToggle();
  const products = data?.products ?? [];

  return (
    <ShopLayout>
      <PageShell
        title="Your wishlist"
        description={`${products.length} saved product(s), ready whenever you are`}
      >
        {isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
        ) : products.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            icon={<Heart className="h-7 w-7" />}
            description="Tap the heart on any product to save it here."
            action={
              <Button asChild>
                <Link to="/products">Browse products</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlisted
                onWishlist={(id) => toggle.mutate(id)}
              />
            ))}
          </div>
        )}
      </PageShell>
    </ShopLayout>
  );
}
