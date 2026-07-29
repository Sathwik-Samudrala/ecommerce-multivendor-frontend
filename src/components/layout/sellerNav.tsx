import { LayoutDashboard, ClipboardList, Package, PlusCircle } from "lucide-react";
import type { DashboardNavItem } from "@/components/layout/DashboardLayout";

export const SELLER_NAV: DashboardNavItem[] = [
  { to: "/seller", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: "/seller/products", label: "Products", icon: <Package className="h-4 w-4" /> },
  { to: "/seller/products/new", label: "Add product", icon: <PlusCircle className="h-4 w-4" /> },
  { to: "/seller/orders", label: "Orders", icon: <ClipboardList className="h-4 w-4" /> },
];
