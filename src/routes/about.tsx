import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Compass, HeartHandshake, Sparkles, Store, Target, Users } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { APP_NAME } from "@/config/env";
import { COMPANY_VALUES, FAQS, SOCIAL_LINKS, WHY_CHOOSE_US } from "@/constants/content";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ApnaMart — Our Story, Mission & Values" },
      {
        name: "description",
        content:
          "ApnaMart connects thousands of verified Indian sellers with millions of shoppers. Read our story, mission, vision and the values behind the marketplace.",
      },
      { property: "og:title", content: "About ApnaMart — Our Story, Mission & Values" },
      {
        property: "og:description",
        content: "The team, mission and values behind India's multi-vendor marketplace.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "ApnaMart",
          description:
            "India's multi-vendor marketplace connecting verified sellers with shoppers.",
          sameAs: SOCIAL_LINKS.map((s) => s.href),
        }),
      },
    ],
  }),
  component: AboutPage,
});

const STATS = [
  { value: "12,000+", label: "Verified sellers" },
  { value: "1.8M", label: "Products listed" },
  { value: "26", label: "States served" },
  { value: "4.6/5", label: "Average rating" },
];

const fade = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

function AboutPage() {
  return (
    <ShopLayout>
      {/* Hero */}
      <section className="bg-hero-gradient">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-20 sm:px-6 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> About {APP_NAME}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-primary-foreground sm:text-5xl">
              A marketplace built for the sellers everyone else overlooked.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-primary-foreground/85">
              {APP_NAME} gives independent Indian businesses the storefront, logistics and analytics
              that used to belong only to the largest retailers — and gives shoppers one trusted
              place to buy from all of them.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/products">Start shopping</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/seller/register">
                  Become a seller <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Marketplace at a glance" className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl font-bold sm:text-3xl">{stat.value}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <motion.section {...fade} className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Our story</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                {APP_NAME} started in a Bengaluru garage in 2021, after our founders spent a weekend
                helping a family friend list her handloom saree business online. Three platforms,
                four onboarding forms and a 22% commission later, she gave up.
              </p>
              <p>
                We thought that was a solvable problem. So we built the opposite: a single
                onboarding flow, transparent fees, weekly payouts, and a seller dashboard that shows
                revenue, inventory and low-stock alerts at a glance.
              </p>
              <p>
                Today thousands of sellers run their entire business on {APP_NAME}, and millions of
                shoppers buy from all of them through one cart and one checkout.
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card-surface p-6">
              <Target className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">Mission</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Give every independent business in India the tools, reach and trust of a national
                retailer — without the gatekeeping.
              </p>
            </div>
            <div className="card-surface p-6">
              <Compass className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">Vision</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                A marketplace where the best product wins on merit, not on advertising budget, and
                where buyers always know exactly who they are buying from.
              </p>
            </div>
            <div className="card-surface p-6">
              <Users className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">Who we serve</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Artisans, D2C brands, wholesalers and neighbourhood shops — plus the shoppers who
                want to buy from them directly.
              </p>
            </div>
            <div className="card-surface p-6">
              <HeartHandshake className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">How we earn</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                A flat, published commission per sale. No paid placement, no pay-to-rank, no hidden
                listing fees.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Values */}
      <motion.section {...fade} className="bg-surface">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">What we value</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Four principles we use to settle every product argument.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPANY_VALUES.map((value, i) => (
              <li key={value.title} className="card-surface p-6">
                <span className="text-xs font-bold text-accent">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{value.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </motion.section>

      {/* Why choose us */}
      <motion.section {...fade} className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">Why shoppers choose {APP_NAME}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <li key={item.title} className="card-surface flex gap-4 p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </motion.section>

      {/* FAQ preview */}
      <motion.section {...fade} className="bg-surface">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">Common questions</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQS.slice(0, 5).map((item) => (
              <AccordionItem key={item.q} value={item.q}>
                <AccordionTrigger className="text-left font-semibold">{item.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <Button asChild variant="ghost" className="mt-4">
            <Link to="/faq">
              See all questions <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </motion.section>

      {/* CTA + social */}
      <motion.section {...fade} className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6">
        <div className="card-surface flex flex-col items-start gap-6 overflow-hidden p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Let's build something together</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Whether you're opening your first storefront or looking for your next favourite brand,
              we'd love to hear from you.
            </p>
            <ul className="mt-5 flex flex-wrap gap-3">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/contact">Contact us</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/seller/register">Start selling</Link>
            </Button>
          </div>
        </div>
      </motion.section>
    </ShopLayout>
  );
}
