import { BadgePercent, Store } from "lucide-react";
import type { DashboardNavItem } from "@/components/layout/DashboardLayout";

export const ADMIN_NAV: DashboardNavItem[] = [
  { to: "/admin", label: "Sellers", icon: <Store className="h-4 w-4" /> },
  { to: "/admin/coupons", label: "Coupons", icon: <BadgePercent className="h-4 w-4" /> },
];
