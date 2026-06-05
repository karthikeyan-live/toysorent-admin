import { useState, useRef } from "react"
import type { Asset, AssetInput, AssetStatus } from "@/services/data-service"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Loader2, Star } from "lucide-react"

const STATUS_OPTIONS: AssetStatus[] = [
  "Purchasing",
  "In Warehouse",
  "In Transit",
  "Allocated",
  "With Customer",
  "Need to Repair",
  "In Workshop",
  "Sanitizing",
  "Totaled",
]

interface AssetFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  asset?: Asset | null
  onSubmit: (asset: AssetInput) => Promise<void>
}

export function AssetFormDialog({
  open,
  onOpenChange,
  asset,
  onSubmit,
}: AssetFormDialogProps) {
  const [productId, setProductId] = useState("")
  const [status, setStatus] = useState<AssetStatus>("In Warehouse")
  const [conditionRating, setConditionRating] = useState(5)
  const [lastUsedOn, setLastUsedOn] = useState("")
  const [purchasedOn, setPurchasedOn] = useState("")
  const [timesRented, setTimesRented] = useState("0")
  const [weeksRented, setWeeksRented] = useState("0")
  const [warehouseId, setWarehouseId] = useState("")
  const [mrp, setMrp] = useState("")
  const [purchasedAmount, setPurchasedAmount] = useState("")
  const [currentWorthAmount, setCurrentWorthAmount] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = !!asset

  // Sync form state
  const prevKey = useRef<string | null>(null)
  const currentKey = open ? (asset?.id ?? "new") : null
  if (currentKey !== prevKey.current) {
    prevKey.current = currentKey
    if (asset) {
      setProductId(asset.productId)
      setStatus(asset.status)
      setConditionRating(asset.conditionRating)
      setLastUsedOn(asset.lastUsedOn)
      setPurchasedOn(asset.purchasedOn)
      setTimesRented(String(asset.timesRented))
      setWeeksRented(String(asset.weeksRented))
      setWarehouseId(asset.warehouseId || "")
      setMrp(String(asset.mrp || ""))
      setPurchasedAmount(String(asset.purchasedAmount || ""))
      setCurrentWorthAmount(String(asset.currentWorthAmount || ""))
      setNotes(asset.notes || "")
    } else {
      setProductId("")
      setStatus("In Warehouse")
      setConditionRating(5)
      setLastUsedOn("")
      setPurchasedOn("")
      setTimesRented("0")
      setWeeksRented("0")
      setWarehouseId("")
      setMrp("")
      setPurchasedAmount("")
      setCurrentWorthAmount("")
      setNotes("")
    }
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!productId.trim()) {
      setError("Product ID is required")
      return
    }
    if (!purchasedOn) {
      setError("Purchased On date is required")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        productId: productId.trim(),
        status,
        statusLastUpdatedOn: new Date().toISOString(),
        conditionRating,
        lastUsedOn,
        purchasedOn,
        timesRented: parseInt(timesRented, 10) || 0,
        weeksRented: parseInt(weeksRented, 10) || 0,
        warehouseId: warehouseId.trim(),
        mrp: parseFloat(mrp) || 0,
        purchasedAmount: parseFloat(purchasedAmount) || 0,
        currentWorthAmount: parseFloat(currentWorthAmount) || 0,
        notes,
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save asset")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Asset" : "Add Asset"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="asset-product-id">Product ID *</Label>
            <Input
              id="asset-product-id"
              value={productId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProductId(e.target.value)}
              placeholder="Enter product ID"
              disabled={isEditing}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-status">Status</Label>
            <Select
              id="asset-status"
              value={status}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value as AssetStatus)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Condition Rating</Label>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setConditionRating(i + 1)}
                  className="p-0.5"
                >
                  <Star
                    className={`size-6 ${i < conditionRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs text-muted-foreground">
                {conditionRating === 5 && "New"}
                {conditionRating === 4 && "Minor paint damage"}
                {conditionRating === 3 && "Used, scratches but usable"}
                {conditionRating === 2 && "Broken parts, heavy damage but usable"}
                {conditionRating === 1 && "Highly damaged, not usable"}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-purchased-on">Purchased On *</Label>
            <Input
              id="asset-purchased-on"
              type="date"
              value={purchasedOn}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPurchasedOn(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-last-used">Last Used On (optional)</Label>
            <Input
              id="asset-last-used"
              type="date"
              value={lastUsedOn}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastUsedOn(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="asset-times-rented">Times Rented</Label>
              <Input
                id="asset-times-rented"
                type="number"
                min="0"
                value={timesRented}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTimesRented(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="asset-weeks-rented">Weeks Rented</Label>
              <Input
                id="asset-weeks-rented"
                type="number"
                min="0"
                value={weeksRented}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWeeksRented(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-warehouse-id">Warehouse ID</Label>
            <Input
              id="asset-warehouse-id"
              value={warehouseId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWarehouseId(e.target.value)}
              placeholder="e.g. WH-001"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="asset-mrp">MRP (₹)</Label>
              <Input
                id="asset-mrp"
                type="number"
                min="0"
                value={mrp}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMrp(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="asset-purchased-amount">Purchased (₹)</Label>
              <Input
                id="asset-purchased-amount"
                type="number"
                min="0"
                value={purchasedAmount}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPurchasedAmount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="asset-current-worth">Current Worth (₹)</Label>
              <Input
                id="asset-current-worth"
                type="number"
                min="0"
                value={currentWorthAmount}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentWorthAmount(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-notes">Notes</Label>
            <textarea
              id="asset-notes"
              className="w-full min-h-[60px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 resize-y"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this asset..."
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
