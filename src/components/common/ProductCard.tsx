import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { averageRating, formatINR, productImage } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/api";

interface ProductCardProps {
  product: Product;
  onWishlist?: (id: number) => void;
  wishlisted?: boolean;
}

export function ProductCard({ product, onWishlist, wishlisted }: ProductCardProps) {
  const rating = averageRating(product.reviews ?? []);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="group card-surface relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift"
    >
      <Link
        to="/products/$productId"
        params={{ productId: String(product.id) }}
        className="relative block aspect-square overflow-hidden bg-surface"
        aria-label={product.title}
      >
        <img
          src={productImage(product.images)}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-accent-gradient px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            {product.discountPercent}% off
          </span>
        )}
      </Link>

      {onWishlist && (
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => onWishlist(product.id)}
          className="absolute right-3 top-3 h-9 w-9 rounded-full opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-destructive text-destructive")} />
        </Button>
      )}

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {product.seller?.businessDetails?.businessName ?? product.category?.name ?? "Marketplace"}
        </p>
        <Link
          to="/products/$productId"
          params={{ productId: String(product.id) }}
          className="line-clamp-2 text-sm font-semibold hover:text-primary"
        >
          {product.title}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-lg font-bold">{formatINR(product.sellingPrice)}</p>
            {product.mrpPrice > product.sellingPrice && (
              <p className="text-xs text-muted-foreground line-through">
                {formatINR(product.mrpPrice)}
              </p>
            )}
          </div>
          <span className="flex items-center gap-1 rounded-md bg-success/10 px-2 py-1 text-xs font-medium text-success">
            <Star className="h-3 w-3 fill-current" />
            {rating || "New"}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
