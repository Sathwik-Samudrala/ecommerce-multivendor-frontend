import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, Lock, MailCheck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toErrorMessage } from "@/services/api/client";
import { useAuth } from "@/context/AuthContext";
import type { AuthResponse } from "@/types/api";

const REMEMBER_KEY = "apnamart.remember-email";
const RESEND_SECONDS = 45;

const emailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address")
    .max(255, "Email address is too long"),
});

export interface OtpAuthFormProps {
  /** Sends the OTP for the entered address. */
  onSendOtp: (email: string) => Promise<unknown>;
  /** Verifies the OTP and returns the JWT payload. */
  onVerify: (input: { email: string; otp: string }) => Promise<AuthResponse>;
  /** Where to go after a successful sign-in. */
  redirectTo: string;
  successMessage: string;
  emailLabel?: string;
  /** Optional slot rendered under the form (links to the other account type). */
  footer?: React.ReactNode;
}

/**
 * Shared two-step OTP sign-in form used by both customer and seller login.
 *
 * The backend is OTP-only today; the password tab stays visible but disabled so
 * the UI is ready the moment a password endpoint ships (see FINAL REPORT).
 */
export function OtpAuthForm({
  onSendOtp,
  onVerify,
  redirectTo,
  successMessage,
  emailLabel = "Email address",
  footer,
}: OtpAuthFormProps) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const hydratedRef = useRef(false);

  const form = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: "" } });

  // Restore the remembered address after hydration to avoid SSR mismatches.
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const stored = window.localStorage.getItem(REMEMBER_KEY);
    if (stored) {
      form.setValue("email", stored);
      setRemember(true);
    }
  }, [form]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const sendOtp = useMutation({
    mutationFn: (value: string) => onSendOtp(value),
    onSuccess: () => {
      setStep("otp");
      setCooldown(RESEND_SECONDS);
      toast.success("OTP sent — check your inbox");
    },
    onError: (error) => toast.error(toErrorMessage(error)),
  });

  const verify = useMutation({
    mutationFn: (code: string) => onVerify({ email, otp: code }),
    onSuccess: (data) => {
      if (remember) window.localStorage.setItem(REMEMBER_KEY, email);
      else window.localStorage.removeItem(REMEMBER_KEY);
      login(data.jwt, data.role);
      toast.success(successMessage);
      navigate({ to: redirectTo, replace: true });
    },
    onError: (error) => {
      setOtpError(toErrorMessage(error));
      setOtp("");
    },
  });

  const submitOtp = useCallback(
    (code: string) => {
      if (code.length < 6) {
        setOtpError("Enter the 6-digit code from your email");
        return;
      }
      setOtpError(null);
      verify.mutate(code);
    },
    [verify],
  );

  return (
    <div className="space-y-6">
      <Tabs value="otp">
        <TabsList className="w-full">
          <TabsTrigger value="otp" className="flex-1">
            <MailCheck className="mr-1.5 h-4 w-4" aria-hidden="true" /> OTP
          </TabsTrigger>
          <TabsTrigger
            value="password"
            disabled
            className="flex-1"
            title="Password sign-in is not available on this account yet"
          >
            <Lock className="mr-1.5 h-4 w-4" aria-hidden="true" /> Password
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted-foreground">
        Password sign-in isn't enabled for this marketplace yet, so we've kept you on secure
        one-time-password login. Nothing to remember, nothing to leak.
      </p>

      {step === "email" ? (
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => {
            setEmail(values.email);
            sendOtp.mutate(values.email);
          })}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">{emailLabel}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!form.formState.errors.email}
              aria-describedby={form.formState.errors.email ? "email-error" : undefined}
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p id="email-error" className="text-sm text-destructive">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="remember"
              checked={remember}
              onCheckedChange={(checked) => setRemember(checked === true)}
            />
            <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground">
              Remember my email on this device
            </Label>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={sendOtp.isPending}>
            {sendOtp.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Sending OTP…
              </>
            ) : (
              "Send one-time password"
            )}
          </Button>
        </form>
      ) : (
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            submitOtp(otp);
          }}
        >
          <div className="rounded-lg bg-surface px-3 py-2 text-sm text-muted-foreground">
            Code sent to <span className="font-medium text-foreground">{email}</span>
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
              containerClassName="justify-between"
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

          <Button type="submit" size="lg" className="w-full" disabled={verify.isPending}>
            {verify.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Verifying…
              </>
            ) : (
              "Verify & continue"
            )}
          </Button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              onClick={() => {
                setStep("email");
                setOtp("");
                setOtpError(null);
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Change email
            </button>
            <button
              type="button"
              className="text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
              onClick={() => sendOtp.mutate(email)}
              disabled={sendOtp.isPending || cooldown > 0}
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>
        </form>
      )}

      {footer}
    </div>
  );
}

/** Marketing panel shown beside the auth form on large screens. */
export function AuthAside({ title, points }: { title: string; points: readonly string[] }) {
  return (
    <aside className="hidden rounded-3xl bg-hero-gradient p-10 lg:flex lg:flex-col lg:justify-between">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-background/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground backdrop-blur">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Secure sign-in
        </span>
        <h2 className="mt-6 text-3xl font-bold leading-tight text-primary-foreground">{title}</h2>
      </div>
      <ul className="mt-10 space-y-4">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-sm text-primary-foreground/85">
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
            {point}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export { REMEMBER_KEY };
