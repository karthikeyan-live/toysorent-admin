import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Loader2, Clock, Package, Banknote, IndianRupee, Star } from "lucide-react"
import type { Order, OrderStatus, Asset } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import { formatPrice } from "@/utils/format-price"
import { groupOrdersByStatus } from "@/utils/group-orders"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// Display columns that merge multiple statuses
interface DisplayColumn {
  title: string
  statuses: OrderStatus[]
  bgColor: string
  headerColor: string
}

const DISPLAY_COLUMNS: DisplayColumn[] = [
  {
    title: "Order Placed",
    statuses: ["Order Placed"],
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    headerColor: "bg-blue-100 dark:bg-blue-900/50",
  },
  {
    title: "Purchasing / Asset Allocated",
    statuses: ["Purchasing", "Asset Allocated"],
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
    headerColor: "bg-amber-100 dark:bg-amber-900/50",
  },
  {
    title: "Shipped / With Customer",
    statuses: ["Shipped", "With Customer"],
    bgColor: "bg-purple-50 dark:bg-purple-950/30",
    headerColor: "bg-purple-100 dark:bg-purple-900/50",
  },
  {
    title: "Received from Customer",
    statuses: ["Received from Customer"],
    bgColor: "bg-green-50 dark:bg-green-950/30",
    headerColor: "bg-green-100 dark:bg-green-900/50",
  },
  {
    title: "Sanitize / Workshop",
    statuses: ["Sanitize", "Workshop"],
    bgColor: "bg-orange-50 dark:bg-orange-950/30",
    headerColor: "bg-orange-100 dark:bg-orange-900/50",
  },
  {
    title: "Closed",
    statuses: ["Closed"],
    bgColor: "bg-gray-50 dark:bg-gray-950/30",
    headerColor: "bg-gray-100 dark:bg-gray-900/50",
  },
]

// Card background colors per status (for differentiation within merged columns)
const CARD_BG_COLORS: Partial<Record<OrderStatus, string>> = {
  "Purchasing": "border-2 border-indigo-400 bg-indigo-100 dark:border-indigo-500 dark:bg-indigo-900/50",
  "With Customer": "border-2 border-violet-400 bg-violet-100 dark:border-violet-500 dark:bg-violet-900/50",
  "Workshop": "border-2 border-red-400 bg-red-100 dark:border-red-500 dark:bg-red-900/50",
}

const dataService = createDataService(firebaseApp)

export function OrdersView() {
  const { orderId } = useParams<{ orderId?: string }>()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [availableAssets, setAvailableAssets] = useState<Asset[]>([])
  const [selectedAssetId, setSelectedAssetId] = useState("")
  const [allocatedAsset, setAllocatedAsset] = useState<Asset | null>(null)
  const [isAllocating, setIsAllocating] = useState(false)
  const [isLoadingAssets, setIsLoadingAssets] = useState(false)
  const [orderNotes, setOrderNotes] = useState("")
  const [isSavingNotes, setIsSavingNotes] = useState(false)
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
        setOrderNotes(order.notes || "")
      }
    }
  }, [orderId, orders])

  function handleCardClick(order: Order) {
    setSelectedOrder(order)
    setOrderNotes(order.notes || "")
    navigate(`/orders/${order.id}`, { replace: true })
  }

  function handleCloseModal() {
    setSelectedOrder(null)
    setAvailableAssets([])
    setSelectedAssetId("")
    setAllocatedAsset(null)
    navigate("/orders", { replace: true })
  }

  // Load assets when order is selected
  useEffect(() => {
    if (selectedOrder && selectedOrder.productId) {
      setIsLoadingAssets(true)
      setSelectedAssetId("")
      setAllocatedAsset(null)

      dataService.getAssetsByProductId(selectedOrder.productId).then((assets) => {
        // If order already has an allocated asset, find it
        if (selectedOrder.assetId) {
          const allocated = assets.find((a) => a.id === selectedOrder.assetId)
          if (allocated) setAllocatedAsset(allocated)
        }

        if (selectedOrder.status === "Order Placed" || selectedOrder.status === "Purchasing" || selectedOrder.status === "Asset Allocated") {
          // Show assets available for (re-)allocation - include In Warehouse and Purchasing statuses
          setAvailableAssets(assets.filter((a) => a.status === "In Warehouse" || a.status === "Purchasing" || a.id === selectedOrder.assetId))
        } else {
          setAvailableAssets([])
        }
        setIsLoadingAssets(false)
      }).catch(() => {
        setAvailableAssets([])
        setIsLoadingAssets(false)
      })
    } else {
      setAvailableAssets([])
      setSelectedAssetId("")
      setAllocatedAsset(null)
    }
  }, [selectedOrder])

  async function handleAllocateAsset() {
    if (!selectedOrder || !selectedAssetId) return
    setIsAllocating(true)
    try {
      const asset = availableAssets.find((a) => a.id === selectedAssetId)
      const targetStatus: OrderStatus = asset?.status === "Purchasing" ? "Purchasing" : "Asset Allocated"

      await dataService.allocateAssetToOrder(selectedOrder.id, selectedOrder.productId, selectedAssetId, targetStatus)
      // Update local state
      const updatedOrder = { ...selectedOrder, status: targetStatus, assetId: selectedAssetId }
      setOrders((prev) =>
        prev.map((o) => o.id === selectedOrder.id ? updatedOrder : o)
      )
      setSelectedOrder(updatedOrder)
      // Set allocated asset
      if (asset) setAllocatedAsset({ ...asset, status: "Allocated" })
      setSelectedAssetId("")
    } finally {
      setIsAllocating(false)
    }
  }

  async function handleSaveOrderNotes() {
    if (!selectedOrder) return
    setIsSavingNotes(true)
    try {
      await dataService.updateOrderNotes(selectedOrder.id, orderNotes)
      setOrders((prev) =>
        prev.map((o) => o.id === selectedOrder.id ? { ...o, notes: orderNotes } : o)
      )
      setSelectedOrder({ ...selectedOrder, notes: orderNotes })
    } finally {
      setIsSavingNotes(false)
    }
  }

  const [isMovingStatus, setIsMovingStatus] = useState(false)

  async function handleMoveOrderStatus(newStatus: OrderStatus) {
    if (!selectedOrder) return
    setIsMovingStatus(true)
    try {
      await dataService.updateOrderStatus(selectedOrder.id, newStatus)
      const updatedOrder = { ...selectedOrder, status: newStatus, statusLastUpdatedOn: new Date().toISOString() }
      setOrders((prev) =>
        prev.map((o) => o.id === selectedOrder.id ? updatedOrder : o)
      )
      setSelectedOrder(updatedOrder)
    } finally {
      setIsMovingStatus(false)
    }
  }

  async function handleCloseOrder(assetStatus: "In Warehouse" | "Totaled") {
    if (!selectedOrder) return
    setIsMovingStatus(true)
    try {
      await dataService.closeOrder(selectedOrder.id, selectedOrder.productId, selectedOrder.assetId, assetStatus)
      const updatedOrder = { ...selectedOrder, status: "Closed" as OrderStatus, statusLastUpdatedOn: new Date().toISOString() }
      setOrders((prev) =>
        prev.map((o) => o.id === selectedOrder.id ? updatedOrder : o)
      )
      setSelectedOrder(updatedOrder)
    } finally {
      setIsMovingStatus(false)
    }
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
          {DISPLAY_COLUMNS.map((column) => {
            const columnOrders = column.statuses.flatMap((s) => grouped[s] || [])
            return (
              <div
                key={column.title}
                className={`flex w-[280px] shrink-0 flex-col rounded-lg p-3 ${column.bgColor}`}
              >
                <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-2 ${column.headerColor}`}>
                  <h2 className="text-sm font-semibold">{column.title}</h2>
                  <span className="rounded-full bg-background/70 px-2 py-0.5 text-xs font-medium">
                    {columnOrders.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {columnOrders.map((order) => (
                    <Card
                      key={order.id}
                      size="sm"
                      className={`cursor-pointer transition-shadow hover:shadow-md ${CARD_BG_COLORS[order.status] || ""}`}
                      onClick={() => handleCardClick(order)}
                    >
                      <CardHeader>
                        <CardTitle className="text-xs font-mono">{order.orderId || order.id}</CardTitle>
                        {column.statuses.length > 1 && (
                          <span className="text-[10px] text-muted-foreground">{order.status}</span>
                        )}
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
            )
          })}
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

              {/* Notes */}
              <div>
                <h3 className="mb-2 text-sm font-semibold">Notes</h3>
                <textarea
                  className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-y"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Add notes about this order..."
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={handleSaveOrderNotes}
                  disabled={isSavingNotes || orderNotes === (selectedOrder.notes || "")}
                >
                  {isSavingNotes && <Loader2 className="mr-2 size-3 animate-spin" />}
                  Save Notes
                </Button>
              </div>

              {/* Asset Allocation - show for "Order Placed", "Purchasing" and "Asset Allocated" */}
              {(selectedOrder.status === "Order Placed" || selectedOrder.status === "Purchasing" || selectedOrder.status === "Asset Allocated") && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">
                    {selectedOrder.status === "Asset Allocated" ? "Allocated Asset" : "Allocate Asset"}
                  </h3>

                  {/* Show currently allocated asset */}
                  {allocatedAsset && (
                    <div className="mb-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm space-y-1 dark:border-green-800 dark:bg-green-950/30">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-green-700 dark:text-green-400">Currently Allocated</span>
                        <span className="font-mono text-xs">{allocatedAsset.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Condition:</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star key={i} className={`size-3 ${i < allocatedAsset.conditionRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                          ))}
                        </div>
                      </div>
                      <p><span className="text-xs text-muted-foreground">Times Rented:</span> {allocatedAsset.timesRented}</p>
                      <p><span className="text-xs text-muted-foreground">Weeks Rented:</span> {allocatedAsset.weeksRented}</p>
                      <p><span className="text-xs text-muted-foreground">Last Used:</span> {allocatedAsset.lastUsedOn || "Never"}</p>
                    </div>
                  )}

                  {isLoadingAssets ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="size-3 animate-spin" />
                      <span>Loading available assets...</span>
                    </div>
                  ) : availableAssets.filter((a) => a.id !== selectedOrder.assetId).length === 0 && !allocatedAsset ? (
                    <p className="text-sm text-muted-foreground">No assets available in warehouse for this product.</p>
                  ) : (
                    <div className="space-y-3">
                      {availableAssets.filter((a) => a.id !== selectedOrder.assetId).length > 0 && (
                        <>
                          <div className="space-y-1.5">
                            <Label htmlFor="asset-select">
                              {selectedOrder.status === "Asset Allocated" ? "Change Asset" : "Select Asset"}
                            </Label>
                            <Select
                              id="asset-select"
                              value={selectedAssetId}
                              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedAssetId(e.target.value)}
                            >
                              <option value="">— Select an asset —</option>
                              {availableAssets.filter((a) => a.id !== selectedOrder.assetId).map((asset) => (
                                <option key={asset.id} value={asset.id}>
                                  {"★".repeat(asset.conditionRating)}{"☆".repeat(5 - asset.conditionRating)} | Rented {asset.timesRented}x | {asset.weeksRented} wks | Last: {asset.lastUsedOn || "Never"}
                                </option>
                              ))}
                            </Select>
                          </div>
                          {selectedAssetId && (
                            <div className="rounded-lg border p-3 text-sm space-y-1">
                              {(() => {
                                const asset = availableAssets.find((a) => a.id === selectedAssetId)
                                if (!asset) return null
                                return (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-muted-foreground">Condition:</span>
                                      <div className="flex gap-0.5">
                                        {Array.from({ length: 5 }, (_, i) => (
                                          <Star key={i} className={`size-3.5 ${i < asset.conditionRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                                        ))}
                                      </div>
                                    </div>
                                    <p><span className="text-xs text-muted-foreground">Times Rented:</span> {asset.timesRented}</p>
                                    <p><span className="text-xs text-muted-foreground">Weeks Rented:</span> {asset.weeksRented}</p>
                                    <p><span className="text-xs text-muted-foreground">Last Used:</span> {asset.lastUsedOn || "Never"}</p>
                                  </>
                                )
                              })()}
                            </div>
                          )}
                          <Button
                            onClick={handleAllocateAsset}
                            disabled={!selectedAssetId || isAllocating}
                            className="w-full"
                          >
                            {isAllocating && <Loader2 className="mr-2 size-4 animate-spin" />}
                            {selectedOrder.status === "Asset Allocated" ? "Change Allocated Asset" : "Allocate Asset"}
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Status transition buttons */}
              {selectedOrder.status === "Purchasing" && (
                <Button
                  className="w-full"
                  onClick={() => handleMoveOrderStatus("Asset Allocated")}
                  disabled={isMovingStatus}
                >
                  {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Move to Asset Allocated
                </Button>
              )}
              {selectedOrder.status === "Asset Allocated" && (
                <Button
                  className="w-full"
                  onClick={() => handleMoveOrderStatus("Shipped")}
                  disabled={isMovingStatus}
                >
                  {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Shipped
                </Button>
              )}
              {selectedOrder.status === "Shipped" && (
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleMoveOrderStatus("With Customer")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    With Customer
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={() => handleMoveOrderStatus("Received from Customer")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Received from Customer
                  </Button>
                </div>
              )}
              {selectedOrder.status === "With Customer" && (
                <Button
                  className="w-full"
                  onClick={() => handleMoveOrderStatus("Received from Customer")}
                  disabled={isMovingStatus}
                >
                  {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Received from Customer
                </Button>
              )}
              {selectedOrder.status === "Received from Customer" && (
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleMoveOrderStatus("Sanitize")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Sanitize
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={() => handleMoveOrderStatus("Workshop")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Workshop
                  </Button>
                </div>
              )}
              {selectedOrder.status === "Sanitize" && (
                <Button
                  className="w-full"
                  onClick={() => handleCloseOrder("In Warehouse")}
                  disabled={isMovingStatus}
                >
                  {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Closed
                </Button>
              )}
              {selectedOrder.status === "Workshop" && (
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleMoveOrderStatus("Sanitize")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Sanitize
                  </Button>
                  <Button
                    className="flex-1"
                    variant="destructive"
                    onClick={() => handleCloseOrder("Totaled")}
                    disabled={isMovingStatus}
                  >
                    {isMovingStatus && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Totaled
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
