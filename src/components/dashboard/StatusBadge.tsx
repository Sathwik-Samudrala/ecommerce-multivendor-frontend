import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AccountStatus, OrderStatus, PaymentStatus } from "@/types/api";

const TONE_CLASSES = {
  neutral: "border-transparent bg-secondary text-secondary-foreground",
  info: "border-transparent bg-primary/10 text-primary",
  success: "border-transparent bg-success/15 text-success",
  warning: "border-transparent bg-warning/20 text-warning-foreground",
  destructive: "border-transparent bg-destructive/10 text-destructive",
} as const;

type Tone = keyof typeof TONE_CLASSES;

const ORDER_STATUS_TONE: Record<OrderStatus, Tone> = {
  PENDING: "neutral",
  PLACED: "info",
  CONFIRMED: "info",
  SHIPPED: "warning",
  DELIVERED: "success",
  CANCELLED: "destructive",
};

const PAYMENT_STATUS_TONE: Record<PaymentStatus, Tone> = {
  PENDING: "neutral",
  PROCESSING: "warning",
  COMPLETED: "success",
  FAILED: "destructive",
};

const ACCOUNT_STATUS_TONE: Record<AccountStatus, Tone> = {
  PENDING_VERIFICATION: "warning",
  ACTIVE: "success",
  SUSPENDED: "warning",
  DEACTIVATED: "neutral",
  BANNED: "destructive",
  CLOSED: "destructive",
};

function StatusPill({ label, tone, className }: { label: string; tone: Tone; className?: string }) {
  return (
    <Badge className={cn(TONE_CLASSES[tone], "font-semibold capitalize", className)}>
      {label.replace(/_/g, " ").toLowerCase()}
    </Badge>
  );
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <StatusPill
      label={status}
      tone={ORDER_STATUS_TONE[status] ?? "neutral"}
      className={className}
    />
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <StatusPill
      label={status}
      tone={PAYMENT_STATUS_TONE[status] ?? "neutral"}
      className={className}
    />
  );
}

export function AccountStatusBadge({
  status,
  className,
}: {
  status: AccountStatus;
  className?: string;
}) {
  return (
    <StatusPill
      label={status}
      tone={ACCOUNT_STATUS_TONE[status] ?? "neutral"}
      className={className}
    />
  );
}
