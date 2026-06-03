import { useState, useEffect, useCallback, useRef } from "react"
import { Loader2 } from "lucide-react"
import type { Order, OrderStatus } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import { formatDate } from "@/utils/format-date"
import { groupOrdersByStatus } from "@/utils/group-orders"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const COLUMN_ORDER: OrderStatus[] = [
  "Order Placed",
  "Order Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
]

const dataService = createDataService(firebaseApp)

export function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasFetched = useRef(false)

  const fetchOrders = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await dataService.getOrders()
      setOrders(data)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch orders"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true
      fetchOrders()
    }
  }, [fetchOrders])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex items-center justify-center gap-2 py-12">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading orders...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" onClick={fetchOrders}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="py-12 text-center text-muted-foreground">
          No orders available
        </div>
      </div>
    )
  }

  const grouped = groupOrdersByStatus(orders)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Orders</h1>

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {COLUMN_ORDER.map((status) => (
            <div key={status} className="flex w-[250px] shrink-0 flex-col">
              <div className="mb-3 flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <h2 className="text-sm font-semibold">{status}</h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                  {grouped[status].length}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {grouped[status].map((order) => (
                  <Card key={order.id} size="sm">
                    <CardHeader>
                      <CardTitle>{order.id}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.orderDate)}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
