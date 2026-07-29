import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { registerSeller, verifySellerEmail } from "@/services/api/admin.service";
import { toErrorMessage } from "@/services/api/client";

export const Route = createFileRoute("/seller/register")({
  head: () => ({
    meta: [
      { title: "Become a seller — ApnaMart" },
      {
        name: "description",
        content: "Register your business on ApnaMart and start selling to customers across India.",
      },
      { property: "og:title", content: "Become a seller — ApnaMart" },
      {
        property: "og:description",
        content: "Register your business and start selling across India.",
      },
    ],
  }),
  component: SellerRegisterPage,
});

const schema = z.object({
  sellerName: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  mobile: z.string().regex(/^\d{10}$/, "Enter a 10-digit mobile number"),
  password: z.string().min(6, "Minimum 6 characters"),
  GSTIN: z.string().min(5, "Enter your GSTIN"),
  businessName: z.string().min(2, "Enter your business name"),
  bankName: z.string().min(2, "Enter your bank name"),
  accountHolderName: z.string().min(2, "Enter the account holder name"),
  accountNumber: z.string().min(6, "Enter the account number"),
  ifscCode: z.string().min(4, "Enter the IFSC code"),
  name: z.string().min(2, "Enter the pickup contact name"),
  address: z.string().min(5, "Enter the pickup address"),
  locality: z.string().min(2, "Enter the locality"),
  city: z.string().min(2, "Enter the city"),
  state: z.string().min(2, "Enter the state"),
  pinCode: z.string().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
});
type Values = z.infer<typeof schema>;

const FIELDS: { section: string; fields: [keyof Values, string][] }[] = [
  {
    section: "Account",
    fields: [
      ["sellerName", "Your name"],
      ["email", "Business email"],
      ["mobile", "Mobile number"],
      ["password", "Password"],
      ["GSTIN", "GSTIN"],
      ["businessName", "Business name"],
    ],
  },
  {
    section: "Bank details",
    fields: [
      ["bankName", "Bank name"],
      ["accountHolderName", "Account holder name"],
      ["accountNumber", "Account number"],
      ["ifscCode", "IFSC code"],
    ],
  },
  {
    section: "Pickup address",
    fields: [
      ["name", "Contact name"],
      ["address", "Street address"],
      ["locality", "Locality"],
      ["city", "City"],
      ["state", "State"],
      ["pinCode", "PIN code"],
    ],
  },
];

function SellerRegisterPage() {
  const [registered, setRegistered] = useState(false);
  const [otp, setOtp] = useState("");

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(
      FIELDS.flatMap((group) => group.fields.map(([key]) => [key, ""])),
    ) as Values,
  });

  const register = useMutation({
    mutationFn: (values: Values) =>
      registerSeller({
        sellerName: values.sellerName,
        email: values.email,
        mobile: values.mobile,
        password: values.password,
        GSTIN: values.GSTIN,
        businessDetails: { businessName: values.businessName, businessEmail: values.email },
        bankDetails: {
          bankName: values.bankName,
          accountHolderName: values.accountHolderName,
          accountNumber: values.accountNumber,
          ifscCode: values.ifscCode,
        },
        pickupAddress: {
          name: values.name,
          address: values.address,
          locality: values.locality,
          city: values.city,
          state: values.state,
          pinCode: values.pinCode,
          mobile: values.mobile,
        },
      }),
    onSuccess: () => {
      setRegistered(true);
      toast.success("Account created — check your email for the verification OTP");
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  const verify = useMutation({
    mutationFn: () => verifySellerEmail(otp),
    onSuccess: () => toast.success("Email verified — you can sign in now"),
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  return (
    <ShopLayout>
      <PageShell
        title="Become a seller"
        description="Tell us about your business to start listing products on ApnaMart."
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <form
            className="card-surface space-y-8 p-6"
            onSubmit={form.handleSubmit((values) => register.mutate(values))}
          >
            {FIELDS.map((group) => (
              <section key={group.section}>
                <h2 className="text-lg font-semibold">{group.section}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {group.fields.map(([field, label]) => (
                    <div key={field} className="space-y-1.5">
                      <Label htmlFor={field}>{label}</Label>
                      <Input
                        id={field}
                        type={field === "password" ? "password" : "text"}
                        {...form.register(field)}
                      />
                      {form.formState.errors[field] && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors[field]?.message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
            <Separator />
            <Button type="submit" size="lg" disabled={register.isPending}>
              {register.isPending ? "Creating account…" : "Create seller account"}
            </Button>
          </form>

          <aside className="card-surface h-fit space-y-4 p-6">
            <h2 className="text-lg font-semibold">Verify your email</h2>
            <p className="text-sm text-muted-foreground">
              {registered
                ? "Enter the OTP we emailed you to activate your seller account."
                : "After registering, we'll email you a verification OTP."}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="seller-otp">Verification OTP</Label>
              <Input
                id="seller-otp"
                value={otp}
                inputMode="numeric"
                onChange={(event) => setOtp(event.target.value)}
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              disabled={!otp || verify.isPending}
              onClick={() => verify.mutate()}
            >
              {verify.isPending ? "Verifying…" : "Verify email"}
            </Button>
            <p className="text-sm text-muted-foreground">
              Already verified?{" "}
              <Link
                to="/seller/login"
                search={{ redirect: "/seller" }}
                className="font-medium text-primary hover:underline"
              >
                Seller sign in
              </Link>
            </p>
          </aside>
        </div>
      </PageShell>
    </ShopLayout>
  );
}
