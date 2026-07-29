import { type ReactNode, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

export interface DashboardNavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

function NavLinks({ items, onNavigate }: { items: DashboardNavItem[]; onNavigate?: () => void }) {
  return (
    <>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.to.split("/").length <= 2 }}
          activeProps={{ className: "bg-primary/10 text-primary shadow-sm" }}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function DashboardLayout({
  title,
  items,
  children,
}: {
  title: string;
  items: DashboardNavItem[];
  children: ReactNode;
}) {
  const { logout, user, seller } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSignOut = () => {
    logout();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="flex min-h-dvh bg-surface">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-background p-4 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-hero-gradient text-sm font-bold text-primary-foreground">
            AM
          </span>
          <span className="text-sm font-bold">{title}</span>
        </Link>
        <nav className="flex flex-1 flex-col gap-1" aria-label={title}>
          <NavLinks items={items} />
        </nav>
        <Button variant="ghost" className="justify-start" onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open navigation menu"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-base font-semibold">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {seller?.sellerName ?? user?.userName ?? ""}
            </span>
          </div>
        </header>

        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="flex w-72 flex-col p-4">
            <SheetHeader className="mb-4">
              <SheetTitle className="flex items-center gap-2 text-left">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-hero-gradient text-xs font-bold text-primary-foreground">
                  AM
                </span>
                {title}
              </SheetTitle>
            </SheetHeader>
            <nav className={cn("flex flex-1 flex-col gap-1")} aria-label={`${title} mobile`}>
              <NavLinks items={items} onNavigate={() => setMobileNavOpen(false)} />
            </nav>
            <Button variant="ghost" className="justify-start" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </Button>
          </SheetContent>
        </Sheet>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
