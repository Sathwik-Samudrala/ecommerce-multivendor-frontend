import type { Order } from "@/types/api";
import type { RevenuePoint } from "@/components/dashboard/RevenueChart";

/** Buckets orders by day and sums revenue/orders for the last `days` days that have data. */
export function buildRevenueSeries(orders: Order[], days = 14): RevenuePoint[] {
  const byDay = new Map<string, { revenue: number; orders: number; ts: number }>();

  for (const order of orders) {
    if (!order.orderDate) continue;
    const date = new Date(order.orderDate);
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 10);
    const existing = byDay.get(key) ?? { revenue: 0, orders: 0, ts: date.getTime() };
    existing.revenue += order.totalSellingPrice ?? 0;
    existing.orders += 1;
    byDay.set(key, existing);
  }

  return Array.from(byDay.entries())
    .sort((a, b) => a[1].ts - b[1].ts)
    .slice(-days)
    .map(([key, value]) => ({
      label: new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(
        new Date(key),
      ),
      revenue: Math.round(value.revenue),
      orders: value.orders,
    }));
}

export const LOW_STOCK_THRESHOLD = 5;
