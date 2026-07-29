import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShopLayout, PageShell } from "@/components/layout/ShopLayout";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { ErrorState, ListSkeleton } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getUserProfile } from "@/services/api/auth.service";
import { toErrorMessage } from "@/services/api/client";
import { QK } from "@/constants";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Your account — ApnaMart" },
      {
        name: "description",
        content: "Manage your ApnaMart profile, saved addresses and account preferences.",
      },
      { property: "og:title", content: "Your account — ApnaMart" },
      { property: "og:description", content: "Profile, saved addresses and preferences." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <AccountPage />
    </ProtectedRoute>
  ),
});

function AccountPage() {
  const { logout } = useAuth();
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: QK.userProfile,
    queryFn: getUserProfile,
  });

  return (
    <ShopLayout>
      <PageShell title="Your account" description="Profile and saved addresses">
        {isLoading ? (
          <ListSkeleton rows={2} />
        ) : error || !user ? (
          <ErrorState message={toErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold">Profile</h2>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ["Name", user.userName],
                  ["Email", user.email],
                  ["Mobile", user.mobile || "—"],
                  ["Role", user.role?.replace("ROLE_", "") ?? "CUSTOMER"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <Separator className="my-5" />
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <Link to="/orders">My orders</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/wishlist">My wishlist</Link>
                </Button>
                <Button variant="ghost" className="text-destructive" onClick={logout}>
                  Sign out
                </Button>
              </div>
            </section>

            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold">Saved addresses</h2>
              {user.address?.length ? (
                <ul className="mt-4 space-y-3">
                  {user.address.map((address, index) => (
                    <li
                      key={address.id ?? index}
                      className="rounded-xl border border-border p-4 text-sm"
                    >
                      <p className="font-medium">{address.name}</p>
                      <p className="mt-1 text-muted-foreground">
                        {address.address}, {address.locality}, {address.city}, {address.state} —{" "}
                        {address.pinCode}
                      </p>
                      <p className="text-muted-foreground">{address.mobile}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  No saved addresses yet — you'll add one at checkout.
                </p>
              )}
            </section>
          </div>
        )}
      </PageShell>
    </ShopLayout>
  );
}
