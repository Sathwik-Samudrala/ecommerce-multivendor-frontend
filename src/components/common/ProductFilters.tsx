import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rating } from "@/components/common/Rating";
import { TOP_CATEGORIES } from "@/constants";
import { cn } from "@/lib/utils";

export interface ShopFilters {
  category?: string;
  color?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  brand?: string;
  minRating?: number;
}

const DISCOUNTS = [10, 20, 30, 50];
const RATINGS = [4, 3, 2, 1];

export function FilterPanel({
  filters,
  onChange,
  sellers,
}: {
  filters: ShopFilters;
  onChange: (patch: Partial<ShopFilters>) => void;
  sellers: string[];
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {TOP_CATEGORIES.map((category) => (
            <Button
              key={category}
              type="button"
              size="sm"
              variant={filters.category === category ? "default" : "outline"}
              onClick={() =>
                onChange({ category: filters.category === category ? undefined : category })
              }
              className="capitalize"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Price range</Label>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="minPrice" className="text-xs text-muted-foreground">
              Min ₹
            </Label>
            <Input
              id="minPrice"
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={filters.minPrice ?? ""}
              onBlur={(e) =>
                onChange({ minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="maxPrice" className="text-xs text-muted-foreground">
              Max ₹
            </Label>
            <Input
              id="maxPrice"
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={filters.maxPrice ?? ""}
              onBlur={(e) =>
                onChange({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="color">Colour</Label>
        <Input
          id="color"
          defaultValue={filters.color ?? ""}
          placeholder="e.g. black"
          onBlur={(e) => onChange({ color: e.target.value || undefined })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="size">Size</Label>
        <Input
          id="size"
          defaultValue={filters.size ?? ""}
          placeholder="e.g. M, 42"
          onBlur={(e) => onChange({ size: e.target.value || undefined })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="brand">Seller / brand</Label>
        <Input
          id="brand"
          defaultValue={filters.brand ?? ""}
          placeholder="Search seller name"
          onBlur={(e) => onChange({ brand: e.target.value || undefined })}
        />
        {sellers.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {sellers.slice(0, 6).map((seller) => (
              <button
                key={seller}
                type="button"
                onClick={() => onChange({ brand: filters.brand === seller ? undefined : seller })}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs transition-colors",
                  filters.brand === seller
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-primary hover:text-foreground",
                )}
              >
                {seller}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Minimum discount</Label>
        <div className="flex flex-wrap gap-2">
          {DISCOUNTS.map((discount) => (
            <Button
              key={discount}
              type="button"
              size="sm"
              variant={filters.minDiscount === discount ? "default" : "outline"}
              onClick={() =>
                onChange({ minDiscount: filters.minDiscount === discount ? undefined : discount })
              }
            >
              {discount}%+
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Customer rating</Label>
        <div className="space-y-1.5">
          {RATINGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChange({ minRating: filters.minRating === r ? undefined : r })}
              className={cn(
                "flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm transition-colors",
                filters.minRating === r
                  ? "border-primary bg-primary/5"
                  : "border-transparent hover:bg-surface",
              )}
              aria-pressed={filters.minRating === r}
            >
              <Rating value={r} />
              <span className="text-muted-foreground">&amp; up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function label(key: keyof ShopFilters, filters: ShopFilters) {
  switch (key) {
    case "category":
      return `Category: ${filters.category}`;
    case "color":
      return `Colour: ${filters.color}`;
    case "size":
      return `Size: ${filters.size}`;
    case "brand":
      return `Seller: ${filters.brand}`;
    case "minDiscount":
      return `${filters.minDiscount}%+ off`;
    case "minRating":
      return `${filters.minRating}★ & up`;
    case "minPrice":
    case "maxPrice":
      return null;
    default:
      return null;
  }
}

export function ActiveFilterChips({
  filters,
  onChange,
  onClearAll,
}: {
  filters: ShopFilters;
  onChange: (patch: Partial<ShopFilters>) => void;
  onClearAll: () => void;
}) {
  const chips: { key: keyof ShopFilters; text: string }[] = [];

  (Object.keys(filters) as (keyof ShopFilters)[]).forEach((key) => {
    if (filters[key] === undefined) return;
    if (key === "minPrice" || key === "maxPrice") return;
    const text = label(key, filters);
    if (text) chips.push({ key, text });
  });

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    chips.push({
      key: "minPrice",
      text: `₹${filters.minPrice ?? 0} – ${filters.maxPrice !== undefined ? `₹${filters.maxPrice}` : "any"}`,
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium"
        >
          {chip.text}
          <button
            type="button"
            aria-label={`Remove filter ${chip.text}`}
            className="rounded-full p-0.5 hover:bg-muted"
            onClick={() =>
              chip.key === "minPrice"
                ? onChange({ minPrice: undefined, maxPrice: undefined })
                : onChange({ [chip.key]: undefined })
            }
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-medium text-primary underline-offset-2 hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
