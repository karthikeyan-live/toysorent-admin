import type { Order, OrderStatus } from "@/services/data-service"

/**
 * All possible order statuses in their display order.
 */
const ORDER_STATUSES: OrderStatus[] = [
  "Order Placed",
  "Purchasing",
  "Asset Allocated",
  "Shipped",
  "With Customer",
  "Received from Customer",
  "Sanitize",
  "Workshop",
  "Closed",
]

/**
 * Groups an array of orders by their status into a record keyed by OrderStatus.
 * Each status is always present as a key, even if no orders have that status.
 * Each order appears in exactly one group matching its status.
 */
export function groupOrdersByStatus(
  orders: Order[]
): Record<OrderStatus, Order[]> {
  const grouped = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, [] as Order[]])
  ) as Record<OrderStatus, Order[]>

  for (const order of orders) {
    if (grouped[order.status]) {
      grouped[order.status].push(order)
    }
  }

  return grouped
}
