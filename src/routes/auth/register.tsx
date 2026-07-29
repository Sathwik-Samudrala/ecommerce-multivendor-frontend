import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { AuthAside } from "@/components/common/OtpAuthForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { sendLoginSignupOtp, signup } from "@/services/api/auth.service";
import { toErrorMessage } from "@/services/api/client";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Create your account — ApnaMart" },
      {
        name: "description",
        content: "Create a free ApnaMart account with email OTP verification and start shopping.",
      },
      { property: "og:title", content: "Create your account — ApnaMart" },
      { property: "og:description", content: "Free account, OTP verified, ready in seconds." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/auth/register" },
    ],
    links: [{ rel: "canonical", href: "/auth/register" }],
  }),
  component: RegisterPage,
});

const RESEND_SECONDS = 45;

const detailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(80, "Name must be under 80 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address")
    .max(255, "Email address is too long"),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Please accept the terms to continue" }),
  }),
});

const ASIDE_POINTS = [
  "No passwords — we verify you with a one-time code each time.",
  "Wishlist, addresses and order history stay in sync everywhere.",
  "Buy from multiple sellers in a single checkout.",
] as const;

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [details, setDetails] = useState({ fullName: "", email: "" });
  const [step, setStep] = useState<"details" | "otp">("details");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const detailsForm = useForm({
    resolver: zodResolver(detailsSchema),
    defaultValues: { fullName: "", email: "", acceptTerms: false as true },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const sendOtp = useMutation({
    mutationFn: (email: string) => sendLoginSignupOtp(email, "ROLE_CUSTOMER"),
    onSuccess: () => {
      setStep("otp");
      setCooldown(RESEND_SECONDS);
      toast.success("Verification OTP sent");
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  const register = useMutation({
    mutationFn: (code: string) => signup({ ...details, otp: code }),
    onSuccess: (data) => {
      login(data.jwt, data.role);
      toast.success("Account created");
      navigate({ to: "/", replace: true });
    },
    onError: (error) => {
      setOtpError(toErrorMessage(error));
      setOtp("");
    },
  });

  const submitOtp = (code: string) => {
    if (code.length < 6) {
      setOtpError("Enter the 6-digit code from your email");
      return;
    }
    setOtpError(null);
    register.mutate(code);
  };

  const errors = detailsForm.formState.errors;

  return (
    <ShopLayout>
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <AuthAside title="Join ApnaMart in under a minute" points={ASIDE_POINTS} />

        <div className="card-surface p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Verify your email with a one-time password to get started.
          </p>

          {step === "details" ? (
            <form
              noValidate
              className="mt-6 space-y-4"
              onSubmit={detailsForm.handleSubmit((values) => {
                setDetails({ fullName: values.fullName, email: values.email });
                sendOtp.mutate(values.email);
              })}
            >
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  autoComplete="name"
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? "fullName-error" : undefined}
                  {...detailsForm.register("fullName")}
                />
                {errors.fullName && (
                  <p id="fullName-error" className="text-sm text-destructive">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...detailsForm.register("email")}
                />
                {errors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="acceptTerms"
                    checked={detailsForm.watch("acceptTerms")}
                    onCheckedChange={(checked) =>
                      detailsForm.setValue("acceptTerms", (checked === true) as true, {
                        shouldValidate: true,
                      })
                    }
                    aria-describedby={errors.acceptTerms ? "terms-error" : undefined}
                  />
                  <Label
                    htmlFor="acceptTerms"
                    className="text-sm font-normal leading-snug text-muted-foreground"
                  >
                    I agree to the{" "}
                    <Link to="/terms" className="text-primary hover:underline">
                      terms of service
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-primary hover:underline">
                      privacy policy
                    </Link>
                    .
                  </Label>
                </div>
                {errors.acceptTerms && (
                  <p id="terms-error" className="text-sm text-destructive">
                    {errors.acceptTerms.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={sendOtp.isPending}>
                {sendOtp.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Sending
                    OTP…
                  </>
                ) : (
                  "Send verification OTP"
                )}
              </Button>
            </form>
          ) : (
            <form
              noValidate
              className="mt-6 space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                submitOtp(otp);
              }}
            >
              <div className="rounded-lg bg-surface px-3 py-2 text-sm text-muted-foreground">
                Code sent to <span className="font-medium text-foreground">{details.email}</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otp-input">One-time password</Label>
                <InputOTP
                  id="otp-input"
                  maxLength={6}
                  value={otp}
                  onChange={(value) => {
                    setOtp(value);
                    if (otpError) setOtpError(null);
                  }}
                  onComplete={submitOtp}
                  aria-describedby={otpError ? "otp-error" : undefined}
                >
                  <InputOTPGroup className="w-full justify-between gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="h-12 w-full rounded-lg border text-lg"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                <p id="otp-error" aria-live="polite" className="min-h-5 text-sm text-destructive">
                  {otpError}
                </p>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={register.isPending}>
                {register.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Creating
                    account…
                  </>
                ) : (
                  "Verify & create account"
                )}
              </Button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setStep("details");
                    setOtp("");
                    setOtpError(null);
                  }}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Edit details
                </button>
                <button
                  type="button"
                  className="text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
                  onClick={() => sendOtp.mutate(details.email)}
                  disabled={sendOtp.isPending || cooldown > 0}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 border-t pt-5 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/auth/login"
              search={{ redirect: "/" }}
              className="font-medium text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </ShopLayout>
  );
}
