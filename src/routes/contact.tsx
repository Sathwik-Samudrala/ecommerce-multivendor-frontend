import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONTACT_DETAILS, SOCIAL_LINKS } from "@/constants/content";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact ApnaMart — Support for Shoppers & Sellers" },
      {
        name: "description",
        content:
          "Get in touch with the ApnaMart team. Order help, returns, seller onboarding and partnership enquiries — answered within one business day.",
      },
      { property: "og:title", content: "Contact ApnaMart — Support for Shoppers & Sellers" },
      {
        property: "og:description",
        content: "Order help, returns, seller onboarding and partnerships.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(255),
  topic: z.string().min(1, "Choose a topic"),
  orderId: z.string().trim().max(40, "Order reference is too long").optional(),
  message: z
    .string()
    .trim()
    .min(20, "Please give us at least 20 characters of detail")
    .max(1000, "Message must be under 1000 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

const TOPICS = [
  "Order or delivery",
  "Returns and refunds",
  "Seller onboarding",
  "Payments and payouts",
  "Partnerships and press",
  "Something else",
];

function ContactPage() {
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", topic: "", orderId: "", message: "" },
  });

  const { errors, isSubmitting } = form.formState;
  const message = form.watch("message") ?? "";
  const topic = form.watch("topic");

  const onSubmit = async (values: ContactValues) => {
    // No backend contact endpoint exists yet — hand off to the support inbox.
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Topic: ${values.topic}`,
      values.orderId ? `Order: ${values.orderId}` : null,
      "",
      values.message,
    ]
      .filter(Boolean)
      .join("\n");

    const href = `mailto:${CONTACT_DETAILS.supportEmail}?subject=${encodeURIComponent(
      `[${values.topic}] ApnaMart enquiry`,
    )}&body=${encodeURIComponent(body)}`;

    if (typeof window !== "undefined") window.location.href = href;
    toast.success("Opening your email app with the message ready to send.");
    form.reset();
  };

  return (
    <ShopLayout>
      <div className="mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> Contact
          </span>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">We're here to help</h1>
          <p className="mt-2 text-muted-foreground">
            Tell us what's going on and we'll get back to you within one business day. For order
            issues, include the order reference so we can jump straight in.
          </p>
        </motion.header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <form
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="card-surface space-y-5 p-6 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  {...form.register("name")}
                />
                {errors.name && (
                  <p id="name-error" className="text-sm text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...form.register("email")}
                />
                {errors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="topic">Topic</Label>
                <Select
                  value={topic}
                  onValueChange={(value) => form.setValue("topic", value, { shouldValidate: true })}
                >
                  <SelectTrigger id="topic" aria-invalid={!!errors.topic}>
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {TOPICS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.topic && <p className="text-sm text-destructive">{errors.topic.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="orderId">
                  Order reference <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input id="orderId" placeholder="e.g. 10248" {...form.register("orderId")} />
                {errors.orderId && (
                  <p className="text-sm text-destructive">{errors.orderId.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="message">How can we help?</Label>
              <Textarea
                id="message"
                rows={6}
                maxLength={1000}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "message-error" : "message-count"}
                {...form.register("message")}
              />
              <div className="flex items-center justify-between gap-3">
                {errors.message ? (
                  <p id="message-error" className="text-sm text-destructive">
                    {errors.message.message}
                  </p>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Please include as much detail as you can.
                  </span>
                )}
                <span id="message-count" className="shrink-0 text-xs text-muted-foreground">
                  {message.length}/1000
                </span>
              </div>
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? "Sending…" : "Send message"}
            </Button>
            <p className="text-xs text-muted-foreground">
              By sending this message you agree to our{" "}
              <Link to="/privacy" className="text-primary hover:underline">
                privacy policy
              </Link>
              .
            </p>
          </form>

          <aside className="space-y-4">
            <div className="card-surface space-y-4 p-6">
              <h2 className="text-lg font-semibold">Reach us directly</h2>
              <ul className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Shopper support</p>
                    <a
                      href={`mailto:${CONTACT_DETAILS.supportEmail}`}
                      className="break-all text-muted-foreground hover:text-primary"
                    >
                      {CONTACT_DETAILS.supportEmail}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Seller support</p>
                    <a
                      href={`mailto:${CONTACT_DETAILS.sellerEmail}`}
                      className="break-all text-muted-foreground hover:text-primary"
                    >
                      {CONTACT_DETAILS.sellerEmail}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Phone</p>
                    <a
                      href={`tel:${CONTACT_DETAILS.phone.replace(/\s/g, "")}`}
                      className="text-muted-foreground hover:text-primary"
                    >
                      {CONTACT_DETAILS.phone}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Hours</p>
                    <p className="text-muted-foreground">{CONTACT_DETAILS.hours}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium">Registered office</p>
                    <p className="text-muted-foreground">{CONTACT_DETAILS.address}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="card-surface p-6">
              <h2 className="text-lg font-semibold">Follow along</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-block rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-surface p-6">
              <h2 className="text-lg font-semibold">Quick answers</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Most questions about delivery, returns and OTP sign-in are already answered.
              </p>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link to="/faq">Visit the FAQ</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </ShopLayout>
  );
}
