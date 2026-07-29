import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { AuthAside, OtpAuthForm } from "@/components/common/OtpAuthForm";
import { sendLoginSignupOtp, signing } from "@/services/api/auth.service";

export const Route = createFileRoute("/auth/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — ApnaMart" },
      {
        name: "description",
        content: "Sign in to ApnaMart with a one-time password sent to your email address.",
      },
      { property: "og:title", content: "Sign in — ApnaMart" },
      { property: "og:description", content: "Passwordless OTP sign-in for ApnaMart shoppers." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/auth/login" },
    ],
    links: [{ rel: "canonical", href: "/auth/login" }],
  }),
  component: LoginPage,
});

const ASIDE_POINTS = [
  "One-time passwords only — nothing to remember and nothing to breach.",
  "Track every order, return and refund from a single account.",
  "Save addresses and wishlists across all your devices.",
] as const;

function LoginPage() {
  const { redirect } = Route.useSearch();

  return (
    <ShopLayout>
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <AuthAside title="Welcome back to ApnaMart" points={ASIDE_POINTS} />

        <div className="card-surface p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            We'll email you a one-time password — no password to remember.
          </p>

          <div className="mt-6">
            <OtpAuthForm
              // backend expects the `signing_` prefix for an existing account
              onSendOtp={(value) => sendLoginSignupOtp(`signing_${value}`, "ROLE_CUSTOMER")}
              onVerify={signing}
              redirectTo={redirect || "/"}
              successMessage="Welcome back!"
              footer={
                <div className="space-y-2 border-t pt-5 text-sm text-muted-foreground">
                  <p>
                    New to ApnaMart?{" "}
                    <Link to="/auth/register" className="font-medium text-primary hover:underline">
                      Create an account
                    </Link>
                  </p>
                  <p>
                    Selling with us?{" "}
                    <Link to="/seller/login" className="font-medium text-primary hover:underline">
                      Seller sign in
                    </Link>
                  </p>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </ShopLayout>
  );
}
