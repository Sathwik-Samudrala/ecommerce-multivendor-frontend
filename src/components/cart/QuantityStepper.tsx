import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (next: number) => void;
  label?: string;
  className?: string;
}

export function QuantityStepper({
  quantity,
  min = 1,
  max = 99,
  disabled,
  onChange,
  label = "Quantity",
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn("inline-flex items-center rounded-lg border border-input", className)}
      role="group"
      aria-label={label}
    >
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-8 w-8 rounded-r-none"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= min}
        onClick={() => onChange(quantity - 1)}
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <span className="w-9 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-8 w-8 rounded-l-none"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
