import {
  BadgePercent,
  Baby,
  BookOpen,
  Dumbbell,
  Laptop,
  Shirt,
  Sofa,
  Sparkles,
  ShoppingBasket,
} from "lucide-react";

const ICONS: Record<string, typeof BadgePercent> = {
  electronics: Laptop,
  fashion: Shirt,
  clothing: Shirt,
  home: Sofa,
  furniture: Sofa,
  grocery: ShoppingBasket,
  beauty: Sparkles,
  sports: Dumbbell,
  fitness: Dumbbell,
  books: BookOpen,
  toys: Baby,
  kids: Baby,
};

/** Picks a recognisable icon for a category name, with a neutral fallback. */
export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const key = name.trim().toLowerCase();
  const Icon =
    ICONS[key] ?? ICONS[Object.keys(ICONS).find((k) => key.includes(k)) ?? ""] ?? BadgePercent;
  return <Icon className={className ?? "h-6 w-6 text-primary"} aria-hidden="true" />;
}
