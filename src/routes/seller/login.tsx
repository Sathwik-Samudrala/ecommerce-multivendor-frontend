import { createFileRoute, Link } from "@tanstack/react-router";
import { ShopLayout } from "@/components/layout/ShopLayout";
import { AuthAside, OtpAuthForm } from "@/components/common/OtpAuthForm";
import { sellerLogin, sendLoginSignupOtp } from "@/services/api/auth.service";

export const Route = createFileRoute("/seller/login")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Seller sign in — ApnaMart" },
      {
        name: "description",
        content: "Sign in to the ApnaMart seller dashboard to manage products, orders and payouts.",
      },
      { property: "og:title", content: "Seller sign in — ApnaMart" },
      { property: "og:description", content: "Manage products, orders and payouts." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/seller/login" },
    ],
    links: [{ rel: "canonical", href: "/seller/login" }],
  }),
  component: SellerLoginPage,
});

const ASIDE_POINTS = [
  "Live revenue, order and payout insight the moment you sign in.",
  "Publish products in minutes with bulk-friendly forms.",
  "Fulfilment updates sync straight to your buyers.",
] as const;

function SellerLoginPage() {
  const { redirect } = Route.useSearch();

  return (
    <ShopLayout>
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
        <AuthAside title="Run your storefront with confidence" points={ASIDE_POINTS} />

        <div className="card-surface p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Seller sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Access your storefront dashboard with an email OTP.
          </p>

          <div className="mt-6">
            <OtpAuthForm
              onSendOtp={(value) => sendLoginSignupOtp(value, "ROLE_SELLER")}
              onVerify={sellerLogin}
              redirectTo={redirect || "/seller"}
              successMessage="Signed in"
              emailLabel="Business email"
              footer={
                <div className="space-y-2 border-t pt-5 text-sm text-muted-foreground">
                  <p>
                    Not selling yet?{" "}
                    <Link
                      to="/seller/register"
                      className="font-medium text-primary hover:underline"
                    >
                      Become a seller
                    </Link>
                  </p>
                  <p>
                    Shopping instead?{" "}
                    <Link to="/auth/login" className="font-medium text-primary hover:underline">
                      Customer sign in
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
