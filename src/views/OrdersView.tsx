import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Loader2, Clock, Package, Banknote, IndianRupee } from "lucide-react"
import type { Order, OrderStatus } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import { formatPrice } from "@/utils/format-price"
import { groupOrdersByStatus } from "@/utils/group-orders"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const COLUMN_ORDER: OrderStatus[] = [
  "Order Placed",
  "Order Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
]

const COLUMN_COLORS: Record<OrderStatus, string> = {
  "Order Placed": "bg-blue-50 dark:bg-blue-950/30",
  "Order Confirmed": "bg-amber-50 dark:bg-amber-950/30",
  "Shipped": "bg-purple-50 dark:bg-purple-950/30",
  "Delivered": "bg-green-50 dark:bg-green-950/30",
  "Cancelled": "bg-red-50 dark:bg-red-950/30",
}

const COLUMN_HEADER_COLORS: Record<OrderStatus, string> = {
  "Order Placed": "bg-blue-100 dark:bg-blue-900/50",
  "Order Confirmed": "bg-amber-100 dark:bg-amber-900/50",
  "Shipped": "bg-purple-100 dark:bg-purple-900/50",
  "Delivered": "bg-green-100 dark:bg-green-900/50",
  "Cancelled": "bg-red-100 dark:bg-red-900/50",
}

const dataService = createDataService(firebaseApp)

export function OrdersView() {
  const { orderId } = useParams<{ orderId?: string }>()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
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

  // Auto-open modal when orderId is in the URL
  useEffect(() => {
    if (orderId && orders.length > 0) {
      const order = orders.find(
        (o) => o.id === orderId || o.orderId === orderId
      )
      if (order) {
        setSelectedOrder(order)
      }
    }
  }, [orderId, orders])

  function handleCardClick(order: Order) {
    setSelectedOrder(order)
    navigate(`/orders/${order.id}`, { replace: true })
  }

  function handleCloseModal() {
    setSelectedOrder(null)
    navigate("/orders", { replace: true })
  }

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
            <div
              key={status}
              className={`flex w-[280px] shrink-0 flex-col rounded-lg p-3 ${COLUMN_COLORS[status]}`}
            >
              <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-2 ${COLUMN_HEADER_COLORS[status]}`}>
                <h2 className="text-sm font-semibold">{status}</h2>
                <span className="rounded-full bg-background/70 px-2 py-0.5 text-xs font-medium">
                  {grouped[status].length}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {grouped[status].map((order) => (
                  <Card
                    key={order.id}
                    size="sm"
                    className="cursor-pointer transition-shadow hover:shadow-md"
                    onClick={() => handleCardClick(order)}
                  >
                    <CardHeader>
                      <CardTitle className="text-xs font-mono">{order.orderId || order.id}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-sm font-medium truncate">{order.productName || "—"}</p>
                      <div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="size-3" />
                          <span>{order.rentWeeks} weeks</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="size-3" />
                          <span>Qty: {order.quantity}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Banknote className="size-3" />
                          <span>Dep: {formatPrice(order.depositFrozen)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <IndianRupee className="size-3" />
                          <span>{formatPrice(order.rentAmount)}/wk</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Detail Modal */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => { if (!open) handleCloseModal() }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-5">
              {/* Product Info */}
              <div className="flex gap-3">
                {selectedOrder.productImage && (
                  <img
                    src={selectedOrder.productImage}
                    alt={selectedOrder.productName}
                    className="size-16 rounded-md border object-cover"
                  />
                )}
                <div>
                  <p className="font-medium">{selectedOrder.productName || "—"}</p>
                  <p className="text-xs text-muted-foreground">Product ID: {selectedOrder.productId}</p>
                </div>
              </div>

              {/* Order Info */}
              <div>
                <h3 className="mb-2 text-sm font-semibold">Order Info</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Order ID</p>
                    <p className="font-medium font-mono text-xs">{selectedOrder.orderId || selectedOrder.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="font-medium">{selectedOrder.status}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Order Placed On</p>
                    <p className="font-medium">{selectedOrder.orderPlacedOn || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expected Delivery</p>
                    <p className="font-medium">{selectedOrder.expectedDeliveryDate || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">User ID</p>
                    <p className="font-medium font-mono text-xs">{selectedOrder.userId || "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Quantity</p>
                    <p className="font-medium">{selectedOrder.quantity}</p>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div>
                <h3 className="mb-2 text-sm font-semibold">Payment Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Rent Weeks</p>
                    <p className="font-medium">{selectedOrder.rentWeeks}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Rent Amount (per week)</p>
                    <p className="font-medium">{formatPrice(selectedOrder.rentAmount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Discount</p>
                    <p className="font-medium">{formatPrice(selectedOrder.discount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Delivery Charges</p>
                    <p className="font-medium">{formatPrice(selectedOrder.deliveryCharges)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Deposit Frozen</p>
                    <p className="font-medium">{formatPrice(selectedOrder.depositFrozen)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Deposit Shortfall</p>
                    <p className="font-medium">{formatPrice(selectedOrder.depositShortFall)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">Total Paid Amount</p>
                    <p className="text-base font-semibold">{formatPrice(selectedOrder.totalPaidAmount)}</p>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div>
                <h3 className="mb-2 text-sm font-semibold">Delivery Address</h3>
                <div className="rounded-lg border p-3 text-sm space-y-1">
                  {selectedOrder.deliveryAddress.contactName && (
                    <p className="font-medium">{selectedOrder.deliveryAddress.contactName}</p>
                  )}
                  {selectedOrder.deliveryAddress.phoneNumber && (
                    <p className="text-xs text-muted-foreground">{selectedOrder.deliveryAddress.phoneNumber}</p>
                  )}
                  {selectedOrder.deliveryAddress.addressLine1 && (
                    <p>{selectedOrder.deliveryAddress.addressLine1}</p>
                  )}
                  {selectedOrder.deliveryAddress.addressLine2 && (
                    <p>{selectedOrder.deliveryAddress.addressLine2}</p>
                  )}
                  {selectedOrder.deliveryAddress.landmark && (
                    <p className="text-muted-foreground">Landmark: {selectedOrder.deliveryAddress.landmark}</p>
                  )}
                  <p>
                    {[
                      selectedOrder.deliveryAddress.city,
                      selectedOrder.deliveryAddress.state,
                      selectedOrder.deliveryAddress.pincode,
                    ].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
