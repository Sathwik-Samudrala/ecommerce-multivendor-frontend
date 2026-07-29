import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  size = "sm",
  onChange,
}: {
  value: number;
  size?: "sm" | "md";
  onChange?: (value: number) => void;
}) {
  const dimension = size === "md" ? "h-6 w-6" : "h-4 w-4";
  return (
    <div
      className="flex items-center gap-0.5"
      role={onChange ? "radiogroup" : undefined}
      aria-label="Rating"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        const content = (
          <Star
            className={cn(
              dimension,
              filled ? "fill-warning text-warning" : "text-muted-foreground",
            )}
          />
        );
        return onChange ? (
          <button
            key={star}
            type="button"
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange(star)}
            className="rounded p-0.5"
          >
            {content}
          </button>
        ) : (
          <span key={star}>{content}</span>
        );
      })}
    </div>
  );
}
