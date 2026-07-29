import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LifeBuoy } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQS } from "@/constants/content";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Orders, Delivery & Returns | ApnaMart" },
      {
        name: "description",
        content:
          "Answers to the most common ApnaMart questions: OTP sign-in, delivery times, returns and refunds, seller verification and payments.",
      },
      { property: "og:title", content: "ApnaMart FAQ — Orders, Delivery & Returns" },
      {
        property: "og:description",
        content: "Everything shoppers and sellers ask about ApnaMart, answered.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <ShopLayout>
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" /> Help centre
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Frequently asked questions</h1>
          <p className="mt-2 text-muted-foreground">
            Can't find what you need? Our team replies to every message within one business day.
          </p>
        </motion.header>

        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-left text-base font-semibold">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="card-surface mt-12 flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Still stuck?</h2>
            <p className="text-sm text-muted-foreground">
              Send us the order number and we'll take it from there.
            </p>
          </div>
          <Button asChild>
            <Link to="/contact">Contact support</Link>
          </Button>
        </div>
      </div>
    </ShopLayout>
  );
}
