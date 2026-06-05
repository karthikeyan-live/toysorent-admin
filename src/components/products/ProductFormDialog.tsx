import { useState, useRef } from "react"
import type { Product, ProductInput } from "@/services/data-service"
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
import { MultiSelect } from "@/components/ui/multi-select"
import { Loader2, Upload, X } from "lucide-react"

const CATEGORY_OPTIONS = [
  "Games and Puzzles",
  "Toddlers Toys",
  "Wooden Toys",
  "Vehicles",
  "Dolls",
  "Building Blocks",
  "Action Figures",
  "STEM Kits",
  "Outdoor Play",
  "Arts and Crafts",
  "Pretend Play",
]

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  onSubmit: (product: ProductInput, imageFiles?: File[]) => Promise<void>
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSubmit,
}: ProductFormDialogProps) {
  const [name, setName] = useState("")
  const [brand, setBrand] = useState("")
  const [description, setDescription] = useState("")
  const [categories, setCategories] = useState<string[]>([])
  const [fromAge, setFromAge] = useState("0")
  const [toAge, setToAge] = useState("0")
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [newImageFiles, setNewImageFiles] = useState<File[]>([])
  const [isAvailable, setIsAvailable] = useState("true")
  const [weeklyRentalPrice, setWeeklyRentalPrice] = useState("")
  const [discountedWeeklyPrice, setDiscountedWeeklyPrice] = useState("")
  const [minRentalWeeks, setMinRentalWeeks] = useState("1")
  const [maxRentalWeeks, setMaxRentalWeeks] = useState("4")
  const [weight, setWeight] = useState("")
  const [dimensions, setDimensions] = useState("")
  const [minReqDeposit, setMinReqDeposit] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const isEditing = !!product

  // Sync form state when product/open changes
  const prevKey = useRef<string | null>(null)
  const currentKey = open ? (product?.id ?? "new") : null
  if (currentKey !== prevKey.current) {
    prevKey.current = currentKey
    if (product) {
      setName(product.name)
      setBrand(product.brand)
      setDescription(product.description)
      setCategories(product.categories)
      setFromAge(String(product.fromAge))
      setToAge(String(product.toAge))
      setExistingImages(product.images)
      setNewImageFiles([])
      setIsAvailable(String(product.isAvailable))
      setWeeklyRentalPrice(String(product.weeklyRentalPrice))
      setDiscountedWeeklyPrice(String(product.discountedWeeklyPrice))
      setMinRentalWeeks(String(product.minRentalWeeks))
      setMaxRentalWeeks(String(product.maxRentalWeeks))
      setWeight(product.weight)
      setDimensions(product.dimensions)
      setMinReqDeposit(String(product.minReqDeposit))
    } else {
      setName("")
      setBrand("")
      setDescription("")
      setCategories([])
      setFromAge("0")
      setToAge("0")
      setExistingImages([])
      setNewImageFiles([])
      setIsAvailable("true")
      setWeeklyRentalPrice("")
      setDiscountedWeeklyPrice("")
      setMinRentalWeeks("1")
      setMaxRentalWeeks("4")
      setWeight("")
      setDimensions("")
      setMinReqDeposit("")
    }
    setError(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (files) {
      setNewImageFiles((prev) => [...prev, ...Array.from(files)])
    }
    e.target.value = ""
  }

  function removeExistingImage(url: string) {
    setExistingImages((prev) => prev.filter((img) => img !== url))
  }

  function removeNewImage(index: number) {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Product name is required")
      return
    }

    const price = parseFloat(weeklyRentalPrice)
    if (isNaN(price) || price < 0) {
      setError("Please enter a valid weekly rental price")
      return
    }

    const minWeeks = parseInt(minRentalWeeks, 10)
    const maxWeeks = parseInt(maxRentalWeeks, 10)
    if (isNaN(minWeeks) || minWeeks < 1) {
      setError("Minimum rental weeks must be at least 1")
      return
    }
    if (isNaN(maxWeeks) || maxWeeks < minWeeks) {
      setError("Maximum rental weeks must be greater than or equal to minimum")
      return
    }

    if (parseInt(fromAge, 10) > parseInt(toAge, 10)) {
      setError("From Age cannot be greater than To Age")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(
        {
          name: name.trim(),
          brand: brand.trim(),
          description: description.trim(),
          categories,
          fromAge: parseInt(fromAge, 10),
          toAge: parseInt(toAge, 10),
          images: existingImages,
          isAvailable: isAvailable === "true",
          weeklyRentalPrice: price,
          discountedWeeklyPrice: parseFloat(discountedWeeklyPrice) || 0,
          minRentalWeeks: minWeeks,
          maxRentalWeeks: maxWeeks,
          rating: product?.rating ?? 0,
          totalRatings: product?.totalRatings ?? 0,
          weight: weight.trim(),
          dimensions: dimensions.trim(),
          minReqDeposit: parseInt(minReqDeposit, 10) || 0,
        },
        newImageFiles.length > 0 ? newImageFiles : undefined
      )
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Product" : "Add Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="product-name">Product Name *</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              placeholder="e.g. LEGO City Space Station"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-brand">Brand</Label>
            <Input
              id="product-brand"
              value={brand}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBrand(e.target.value)}
              placeholder="e.g. LEGO"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-description">Description</Label>
            <Input
              id="product-description"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)}
              placeholder="Brief description"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-categories">Categories</Label>
            <MultiSelect
              id="product-categories"
              options={CATEGORY_OPTIONS}
              selected={categories}
              onChange={setCategories}
              placeholder="Select categories..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-from-age">From Age</Label>
              <Select
                id="product-from-age"
                value={fromAge}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  const val = e.target.value
                  setFromAge(val)
                  if (parseInt(val, 10) > parseInt(toAge, 10)) {
                    setToAge(val)
                  }
                }}
              >
                {Array.from({ length: 21 }, (_, i) => (
                  <option key={i} value={String(i)}>{i}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-to-age">To Age</Label>
              <Select
                id="product-to-age"
                value={toAge}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setToAge(e.target.value)}
              >
                {Array.from({ length: 21 }, (_, i) => (
                  <option key={i} value={String(i)} disabled={i < parseInt(fromAge, 10)}>{i}</option>
                ))}
              </Select>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-1.5">
            <Label>Product Images</Label>
            {existingImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {existingImages.map((url) => (
                  <div key={url} className="relative size-16 rounded-md border overflow-hidden group">
                    <img src={url} alt="Product" className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(url)}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="size-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {newImageFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {newImageFiles.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="relative size-16 rounded-md border overflow-hidden group">
                    <img src={URL.createObjectURL(file)} alt={file.name} className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="size-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Upload className="mr-2 size-4" />
              Upload Images
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-status">Availability</Label>
            <Select
              id="product-status"
              value={isAvailable}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setIsAvailable(e.target.value)
              }
            >
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-price">Weekly Price (₹) *</Label>
              <Input
                id="product-price"
                type="number"
                step="1"
                min="0"
                value={weeklyRentalPrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWeeklyRentalPrice(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-discounted-price">Discounted Price (₹)</Label>
              <Input
                id="product-discounted-price"
                type="number"
                step="1"
                min="0"
                value={discountedWeeklyPrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDiscountedWeeklyPrice(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-min-weeks">Min Weeks</Label>
              <Input
                id="product-min-weeks"
                type="number"
                min="1"
                value={minRentalWeeks}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinRentalWeeks(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-max-weeks">Max Weeks</Label>
              <Input
                id="product-max-weeks"
                type="number"
                min="1"
                value={maxRentalWeeks}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMaxRentalWeeks(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-weight">Weight</Label>
              <Input
                id="product-weight"
                value={weight}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWeight(e.target.value)}
                placeholder="e.g. 3kg"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-dimensions">Dimensions</Label>
              <Input
                id="product-dimensions"
                value={dimensions}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDimensions(e.target.value)}
                placeholder="e.g. 30x20x10 cm"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="product-deposit">Min Required Deposit (₹)</Label>
            <Input
              id="product-deposit"
              type="number"
              step="1"
              min="0"
              value={minReqDeposit}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinReqDeposit(e.target.value)}
              placeholder="0"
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
