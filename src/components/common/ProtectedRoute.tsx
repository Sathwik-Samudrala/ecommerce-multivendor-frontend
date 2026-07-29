import { useEffect, useRef, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserRole } from "@/types/api";

/**
 * Client-side route guard. JWT lives in localStorage so the check runs after
 * hydration; SSR renders a skeleton instead of protected content.
 */
export function ProtectedRoute({
  children,
  roles,
  loginPath = "/auth/login",
}: {
  children: ReactNode;
  roles?: UserRole[];
  loginPath?: string;
}) {
  const { isAuthenticated, isLoading, role } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Remember where the user originally wanted to go, so a later re-render on
  // the login route doesn't overwrite the redirect target with the login path.
  const intendedPath = useRef(pathname);
  const redirected = useRef(false);

  const allowed = !roles || (role ? roles.includes(role) : false);

  useEffect(() => {
    if (isLoading || redirected.current) return;
    if (!isAuthenticated) {
      redirected.current = true;
      navigate({ to: loginPath, search: { redirect: intendedPath.current }, replace: true });
    } else if (!allowed) {
      redirected.current = true;
      navigate({ to: "/", replace: true });
    }
  }, [isAuthenticated, isLoading, allowed, navigate, loginPath]);
  if (isLoading || !isAuthenticated || !allowed) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 p-8">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
