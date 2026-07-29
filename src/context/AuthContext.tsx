import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { clearToken, getToken, setToken } from "@/services/api/client";
import { getSellerProfile, getUserProfile } from "@/services/api/auth.service";
import { ROLE_STORAGE_KEY } from "@/config/env";
import { QK } from "@/constants";
import type { Seller, User, UserRole } from "@/types/api";

interface AuthContextValue {
  token: string | null;
  role: UserRole | null;
  user: User | null;
  seller: Seller | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (jwt: string, role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTokenState(getToken());
    const stored = window.localStorage.getItem(ROLE_STORAGE_KEY) as UserRole | null;
    setRole(stored);
    setHydrated(true);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setRole(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    const handler = () => {
      setTokenState(null);
      setRole(null);
    };
    window.addEventListener("apnamart:unauthorized", handler);
    return () => window.removeEventListener("apnamart:unauthorized", handler);
  }, []);

  const login = useCallback(
    (jwt: string, nextRole: UserRole) => {
      setToken(jwt, nextRole);
      setTokenState(jwt);
      setRole(nextRole);
      queryClient.invalidateQueries();
    },
    [queryClient],
  );

  const isSeller = role === "ROLE_SELLER";

  const userQuery = useQuery({
    queryKey: QK.userProfile,
    queryFn: getUserProfile,
    enabled: hydrated && !!token && !isSeller,
    retry: false,
  });

  const sellerQuery = useQuery({
    queryKey: QK.sellerProfile,
    queryFn: getSellerProfile,
    enabled: hydrated && !!token && isSeller,
    retry: false,
  });

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      role,
      user: userQuery.data ?? null,
      seller: sellerQuery.data ?? null,
      isAuthenticated: !!token,
      isLoading: !hydrated || userQuery.isLoading || sellerQuery.isLoading,
      login,
      logout,
    }),
    [
      token,
      role,
      userQuery.data,
      userQuery.isLoading,
      sellerQuery.data,
      sellerQuery.isLoading,
      hydrated,
      login,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
