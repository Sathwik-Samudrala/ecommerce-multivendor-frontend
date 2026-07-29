import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, Headphones, RefreshCcw, ShieldCheck, Truck, Zap } from "lucide-react";
import heroImage from "@/assets/hero-marketplace.jpg";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { ProductCard } from "@/components/common/ProductCard";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { NewsletterSignup } from "@/components/common/NewsletterSignup";
import { EmptyState, ErrorState, ProductGridSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/services/api/product.service";
import { getHomeCategories } from "@/services/api/admin.service";
import { QK, TOP_CATEGORIES } from "@/constants";
import { WHY_CHOOSE_US } from "@/constants/content";
import { toErrorMessage } from "@/services/api/client";
import { useWishlistToggle } from "@/hooks/useCommerce";
import type { Product } from "@/types/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ApnaMart — Shop Electronics, Fashion & More Online" },
      {
        name: "description",
        content:
          "ApnaMart is India's multi-vendor marketplace. Discover flash sales, trending products and new arrivals from verified sellers with fast delivery.",
      },
      { property: "og:title", content: "ApnaMart — Shop Electronics, Fashion & More Online" },
      {
        property: "og:description",
        content: "Flash sales, trending products and new arrivals from verified Indian sellers.",
      },
    ],
  }),
  component: HomePage,
});

function Section({
  title,
  subtitle,
  children,
  href,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  href?: { category?: string; minDiscount?: number; sort?: string };
}) {
  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {href && (
          <Button variant="ghost" asChild>
            <Link to="/products" search={href}>
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}

function ProductRail({
  products,
  isLoading,
  error,
  emptyLabel,
}: {
  products: Product[];
  isLoading: boolean;
  error: unknown;
  emptyLabel: string;
}) {
  const wishlist = useWishlistToggle();
  if (isLoading) return <ProductGridSkeleton count={5} />;
  if (error) return <ErrorState message={toErrorMessage(error)} />;
  if (!products.length)
    return (
      <EmptyState
        title={emptyLabel}
        description="Once sellers publish products they appear here."
      />
    );
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {products.slice(0, 10).map((product) => (
        <ProductCard key={product.id} product={product} onWishlist={(id) => wishlist.mutate(id)} />
      ))}
    </div>
  );
}

function HomePage() {
  const featured = useQuery({
    queryKey: QK.products({ page: 0 }),
    queryFn: () => getProducts({ PageNumber: 0 }),
  });
  const deals = useQuery({
    queryKey: QK.products({ minDiscount: 20 }),
    queryFn: () => getProducts({ minDiscount: 20, PageNumber: 0 }),
  });
  const affordable = useQuery({
    queryKey: QK.products({ sort: "price_low" }),
    queryFn: () => getProducts({ sort: "price_low", PageNumber: 0 }),
  });
  const premium = useQuery({
    queryKey: QK.products({ sort: "price_high" }),
    queryFn: () => getProducts({ sort: "price_high", PageNumber: 0 }),
  });
  const homeCategories = useQuery({
    queryKey: QK.homeCategories,
    queryFn: getHomeCategories,
    retry: false,
  });

  const allProducts = featured.data?.content ?? [];
  const brands = Array.from(
    new Set(
      allProducts
        .map((p) => p.seller?.businessDetails?.businessName)
        .filter((name): name is string => !!name),
    ),
  ).slice(0, 8);

  return (
    <ShopLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-gradient">
        <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-primary-foreground"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <Zap className="h-3.5 w-3.5" /> Multi-vendor marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl xl:text-6xl">
              Everything you love, from sellers you trust.
            </h1>
            <p className="mt-4 max-w-lg text-base opacity-90">
              Electronics, fashion, home, beauty and daily essentials — curated from thousands of
              verified Indian sellers, delivered with one secure checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/products">Start shopping</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/seller/login">Sell on ApnaMart</Link>
              </Button>
            </div>
          </motion.div>
          <motion.img
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            src={heroImage}
            alt="Popular marketplace products floating on a gradient backdrop"
            width={1600}
            height={1200}
            className="w-full rounded-3xl shadow-lift"
          />
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-4 py-6 sm:px-6 md:grid-cols-4">
          {[
            { icon: Truck, title: "Fast delivery", copy: "Pan-India shipping" },
            { icon: ShieldCheck, title: "Secure payments", copy: "Razorpay protected" },
            { icon: RefreshCcw, title: "Easy returns", copy: "Cancel before dispatch" },
            { icon: Headphones, title: "Real support", copy: "We reply within a day" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <Section title="Shop by category" subtitle="Jump straight to what you need">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {(homeCategories.data?.length
            ? homeCategories.data.map((c) => ({ name: c.name, id: c.categoryId, image: c.image }))
            : TOP_CATEGORIES.map((c) => ({ name: c, id: c, image: undefined }))
          ).map((category) => (
            <Link
              key={category.id ?? category.name}
              to="/products"
              search={{ category: category.name }}
              className="card-surface group flex flex-col items-center gap-2 p-4 text-center transition-shadow hover:shadow-lift"
            >
              <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-surface">
                {category.image ? (
                  <img
                    src={category.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CategoryIcon name={category.name} />
                )}
              </span>

              <span className="text-sm font-medium capitalize">{category.name}</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section
        title="Featured products"
        subtitle="Handpicked from across the marketplace"
        href={{}}
      >
        <ProductRail
          products={allProducts}
          isLoading={featured.isLoading}
          error={featured.error}
          emptyLabel="No products published yet"
        />
      </Section>

      {/* Flash sale */}
      <section className="mx-auto w-full max-w-[1600px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-accent-gradient px-6 py-8 text-accent-foreground">
          <div>
            <h2 className="text-2xl font-bold">Flash sale — up to 20%+ off</h2>
            <p className="text-sm opacity-90">Limited-time discounts across the marketplace.</p>
          </div>
          <Button variant="secondary" asChild>
            <Link to="/products" search={{ minDiscount: 20 }}>
              Grab the deals
            </Link>
          </Button>
        </div>
      </section>

      <Section
        title="Deals of the day"
        subtitle="Biggest discounts right now"
        href={{ minDiscount: 20 }}
      >
        <ProductRail
          products={deals.data?.content ?? []}
          isLoading={deals.isLoading}
          error={deals.error}
          emptyLabel="No discounted products yet"
        />
      </Section>

      <Section
        title="Trending under budget"
        subtitle="Great value picks"
        href={{ sort: "price_low" }}
      >
        <ProductRail
          products={affordable.data?.content ?? []}
          isLoading={affordable.isLoading}
          error={affordable.error}
          emptyLabel="Nothing to show yet"
        />
      </Section>

      <Section
        title="Premium picks"
        subtitle="Top-end products from trusted sellers"
        href={{ sort: "price_high" }}
      >
        <ProductRail
          products={premium.data?.content ?? []}
          isLoading={premium.isLoading}
          error={premium.error}
          emptyLabel="Nothing to show yet"
        />
      </Section>

      {/* Brands */}
      {brands.length > 0 && (
        <Section title="Popular sellers" subtitle="Verified businesses on ApnaMart">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {brands.map((brand) => (
              <div
                key={brand}
                className="card-surface grid place-items-center px-3 py-6 text-center text-sm font-semibold"
              >
                {brand}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Testimonials */}
      <Section title="What shoppers say">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              name: "Ananya R., Bengaluru",
              quote:
                "Ordered a phone case and a kurta from two different sellers — one checkout, both arrived in 3 days.",
            },
            {
              name: "Rohit M., Pune",
              quote:
                "The order tracking is clear and cancelling before dispatch actually worked without a support call.",
            },
            {
              name: "Farah S., Hyderabad",
              quote:
                "Great prices during flash sales, and the reviews from real buyers helped me choose.",
            },
          ].map((t) => (
            <figure key={t.name} className="card-surface p-6">
              <blockquote className="text-sm leading-relaxed">"{t.quote}"</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">
                {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      {/* Why choose us */}
      <Section title="Why shop on ApnaMart" subtitle="Built around trust, not gimmicks">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <li key={item.title} className="card-surface flex gap-4 p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <Button variant="ghost" asChild>
            <Link to="/about">
              Read our story <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Section>

      {/* Newsletter */}
      <section className="mx-auto w-full max-w-[1600px] px-4 pb-4 sm:px-6">
        <NewsletterSignup />
      </section>
    </ShopLayout>
  );
}
