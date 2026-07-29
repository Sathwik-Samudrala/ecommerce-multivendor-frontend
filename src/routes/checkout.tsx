import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useState } from "react";
import { CreditCard, MapPin, Plus, ShieldCheck } from "lucide-react";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { EmptyState, ListSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckoutSteps, type CheckoutStep } from "@/components/checkout/CheckoutSteps";
import { useCart } from "@/hooks/useCommerce";
import { useAuth } from "@/context/AuthContext";
import { createOrder } from "@/services/api/order.service";
import { toErrorMessage } from "@/services/api/client";
import { formatINR, productImage } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { Address, PaymentMethod } from "@/types/api";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — ApnaMart" },
      {
        name: "description",
        content: "Confirm your shipping address and pay securely to place your ApnaMart order.",
      },
      { property: "og:title", content: "Checkout — ApnaMart" },
      { property: "og:description", content: "Secure checkout with Razorpay." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <CheckoutPage />
    </ProtectedRoute>
  ),
});

const addressSchema = z.object({
  name: z.string().min(2, "Enter the recipient name"),
  mobile: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  pinCode: z.string().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
  address: z.string().min(5, "Enter the street address"),
  locality: z.string().min(2, "Enter the locality"),
  city: z.string().min(2, "Enter the city"),
  state: z.string().min(2, "Enter the state"),
});
type AddressValues = z.infer<typeof addressSchema>;

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; description: string }[] = [
  { value: "RAZORPAY", label: "Razorpay", description: "UPI, cards, netbanking & wallets" },
  { value: "STRIPE", label: "Stripe", description: "International & domestic cards" },
];

function CheckoutPage() {
  const { data: cart, isLoading } = useCart();
  const { user } = useAuth();
  const savedAddresses = user?.address ?? [];

  const [step, setStep] = useState<CheckoutStep>("address");
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    savedAddresses.length > 0 ? String(savedAddresses[0].id ?? 0) : "new",
  );
  const [method, setMethod] = useState<PaymentMethod>("RAZORPAY");

  const form = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: "",
      mobile: "",
      pinCode: "",
      address: "",
      locality: "",
      city: "",
      state: "",
    },
  });

  const usingNewAddress = selectedAddressId === "new";

  const placeOrder = useMutation({
    mutationFn: (values: AddressValues) => createOrder(values, method),
    onSuccess: (data) => {
      if (data?.payment_link_url) {
        toast.success("Redirecting to secure payment…");
        window.location.href = data.payment_link_url;
      } else {
        toast.error("Payment link unavailable. Please try again.");
      }
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  const items = cart?.cartItems ?? [];

  const resolveSelectedAddress = (): AddressValues | null => {
    if (usingNewAddress) return null;
    const found = savedAddresses.find((a) => String(a.id ?? 0) === selectedAddressId);
    if (!found) return null;
    const { id: _id, ...rest } = found;
    return rest;
  };

  const goToPayment = async () => {
    if (usingNewAddress) {
      const valid = await form.trigger();
      if (!valid) return;
    }
    setStep("payment");
  };

  const goToReview = () => setStep("review");

  const handleSubmit = () => {
    const selected = resolveSelectedAddress();
    const values = selected ?? form.getValues();
    placeOrder.mutate(values);
  };

  const reviewAddress: Address | AddressValues | null =
    resolveSelectedAddress() ?? (usingNewAddress ? form.getValues() : null);

  return (
    <ShopLayout>
      <PageShell title="Checkout" description="Delivery details and payment">
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing to check out"
            description="Add items to your cart first."
            action={
              <Button asChild>
                <Link to="/products">Shop products</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            <div className="space-y-6">
              <CheckoutSteps current={step} />

              {step === "address" && (
                <div className="card-surface space-y-5 p-6">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
                    <h2 className="text-lg font-semibold">Shipping address</h2>
                  </div>

                  <RadioGroup
                    value={selectedAddressId}
                    onValueChange={setSelectedAddressId}
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {savedAddresses.map((addr) => {
                      const id = String(addr.id ?? 0);
                      return (
                        <label
                          key={id}
                          htmlFor={`addr-${id}`}
                          className={cn(
                            "flex cursor-pointer gap-3 rounded-lg border p-4 text-sm transition-colors",
                            selectedAddressId === id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:bg-surface",
                          )}
                        >
                          <RadioGroupItem value={id} id={`addr-${id}`} className="mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-medium">{addr.name}</p>
                            <p className="mt-0.5 text-muted-foreground">
                              {addr.address}, {addr.locality}, {addr.city}, {addr.state} -{" "}
                              {addr.pinCode}
                            </p>
                            <p className="mt-0.5 text-muted-foreground">Mobile: {addr.mobile}</p>
                          </div>
                        </label>
                      );
                    })}
                    <label
                      htmlFor="addr-new"
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-4 text-sm transition-colors",
                        usingNewAddress
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-surface",
                      )}
                    >
                      <RadioGroupItem value="new" id="addr-new" />
                      <span className="flex items-center gap-1.5 font-medium">
                        <Plus className="h-4 w-4" /> Add a new address
                      </span>
                    </label>
                  </RadioGroup>

                  {usingNewAddress && (
                    <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                      {(
                        [
                          ["name", "Full name", "name"],
                          ["mobile", "Mobile number", "tel"],
                          ["pinCode", "PIN code", "postal-code"],
                          ["locality", "Locality", "address-level3"],
                          ["city", "City", "address-level2"],
                          ["state", "State", "address-level1"],
                        ] as const
                      ).map(([field, label, autoComplete]) => (
                        <div key={field} className="space-y-1.5">
                          <Label htmlFor={field}>{label}</Label>
                          <Input
                            id={field}
                            autoComplete={autoComplete}
                            aria-invalid={!!form.formState.errors[field]}
                            {...form.register(field)}
                          />
                          {form.formState.errors[field] && (
                            <p className="text-sm text-destructive" role="alert">
                              {form.formState.errors[field]?.message}
                            </p>
                          )}
                        </div>
                      ))}
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="address">Street address</Label>
                        <Input
                          id="address"
                          autoComplete="street-address"
                          aria-invalid={!!form.formState.errors.address}
                          {...form.register("address")}
                        />
                        {form.formState.errors.address && (
                          <p className="text-sm text-destructive" role="alert">
                            {form.formState.errors.address.message}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <Button type="button" size="lg" onClick={goToPayment}>
                    Continue to payment
                  </Button>
                </div>
              )}

              {step === "payment" && (
                <div className="card-surface space-y-5 p-6">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
                    <h2 className="text-lg font-semibold">Payment method</h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {PAYMENT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setMethod(option.value)}
                        aria-pressed={method === option.value}
                        className={cn(
                          "rounded-lg border p-4 text-left text-sm transition-colors",
                          method === option.value
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-surface",
                        )}
                      >
                        <p className="font-medium">{option.label}</p>
                        <p className="mt-0.5 text-muted-foreground">{option.description}</p>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setStep("address")}>
                      Back
                    </Button>
                    <Button type="button" size="lg" onClick={goToReview}>
                      Review order
                    </Button>
                  </div>
                </div>
              )}

              {step === "review" && (
                <div className="card-surface space-y-5 p-6">
                  <h2 className="text-lg font-semibold">Review your order</h2>

                  <div className="rounded-lg border border-border p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Deliver to</p>
                      <Button size="sm" variant="ghost" onClick={() => setStep("address")}>
                        Change
                      </Button>
                    </div>
                    {reviewAddress && (
                      <p className="mt-1 text-muted-foreground">
                        {reviewAddress.name} · {reviewAddress.mobile}
                        <br />
                        {reviewAddress.address}, {reviewAddress.locality}, {reviewAddress.city},{" "}
                        {reviewAddress.state} - {reviewAddress.pinCode}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-border p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Payment</p>
                      <Button size="sm" variant="ghost" onClick={() => setStep("payment")}>
                        Change
                      </Button>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {PAYMENT_OPTIONS.find((o) => o.value === method)?.label}
                    </p>
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    You'll be redirected to a secure payment page to complete your purchase.
                  </p>

                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    disabled={placeOrder.isPending}
                    onClick={handleSubmit}
                  >
                    {placeOrder.isPending ? "Placing order…" : "Place order & pay"}
                  </Button>
                </div>
              )}
            </div>

            <aside className="card-surface h-fit space-y-4 p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <img
                      src={productImage(item.product.images)}
                      alt={item.product.title}
                      loading="lazy"
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="line-clamp-1 font-medium">{item.product.title}</p>
                      <p className="text-muted-foreground">Qty {item.quantity}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold">
                      {formatINR(item.sellingPrice)}
                    </span>
                  </li>
                ))}
              </ul>
              <Separator />
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">MRP total</dt>
                  <dd>{formatINR(cart?.totalMrpPrice)}</dd>
                </div>
                {(cart?.discount ?? 0) > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd className="text-success">-{formatINR(cart?.discount)}</dd>
                  </div>
                )}
              </dl>
              <Separator />
              <div className="flex justify-between text-base font-bold" aria-live="polite">
                <span>Payable</span>
                <span>{formatINR(cart?.totalSellingPrice)}</span>
              </div>
            </aside>
          </div>
        )}
      </PageShell>
    </ShopLayout>
  );
}
