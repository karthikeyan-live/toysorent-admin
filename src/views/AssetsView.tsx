import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { Loader2, AlertCircle, Plus, Star, Pencil, Trash2, Eye } from "lucide-react"
import type { Asset, AssetInput } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AssetFormDialog } from "@/components/assets/AssetFormDialog"

const dataService = createDataService(firebaseApp)

function renderStars(rating: number) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`}
        />
      ))}
    </div>
  )
}

const CONDITION_LABELS: Record<number, string> = {
  5: "New",
  4: "Minor paint damage",
  3: "Used, scratches but usable",
  2: "Broken parts, heavy damage but usable",
  1: "Highly damaged, not usable",
}

export function AssetsView() {
  const { assetId } = useParams<{ assetId?: string }>()
  const navigate = useNavigate()
  const [data, setData] = useState<Asset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null)
  const [viewingAsset, setViewingAsset] = useState<Asset | null>(null)
  const [deleteConfirmAsset, setDeleteConfirmAsset] = useState<Asset | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const hasFetched = useRef(false)

  const fetchAssets = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const assets = await dataService.getAssets()
      setData(assets)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch assets"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true
      fetchAssets()
    }
  }, [fetchAssets])

  // Auto-open view modal from URL
  useEffect(() => {
    if (assetId && data.length > 0) {
      const asset = data.find((a) => a.id === assetId)
      if (asset) {
        setViewingAsset(asset)
      }
    }
  }, [assetId, data])

  const handleCreate = useCallback(async (input: AssetInput) => {
    const newAsset = await dataService.createAsset(input)
    setData((prev) => [...prev, newAsset])
  }, [])

  const handleUpdate = useCallback(async (input: AssetInput) => {
    if (!editingAsset) return
    const updated = await dataService.updateAsset(editingAsset.productId, editingAsset.id, input)
    setData((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
  }, [editingAsset])

  const handleDelete = useCallback(async () => {
    if (!deleteConfirmAsset) return
    setIsDeleting(true)
    try {
      await dataService.deleteAsset(deleteConfirmAsset.productId, deleteConfirmAsset.id)
      setData((prev) => prev.filter((a) => a.id !== deleteConfirmAsset.id))
      setDeleteConfirmAsset(null)
    } finally {
      setIsDeleting(false)
    }
  }, [deleteConfirmAsset])

  function handleView(asset: Asset) {
    setViewingAsset(asset)
    navigate(`/assets/${asset.id}`, { replace: true })
  }

  function handleCloseView() {
    setViewingAsset(null)
    navigate("/assets", { replace: true })
  }

  function handleEdit(asset: Asset) {
    setEditingAsset(asset)
    setFormOpen(true)
  }

  function handleOpenCreate() {
    setEditingAsset(null)
    setFormOpen(true)
  }

  const columns: ColumnDef<Asset>[] = [
    {
      accessorKey: "id",
      header: "Asset ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.id}</span>
      ),
    },
    {
      accessorKey: "productId",
      header: "Product ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.productId}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status
        const colors: Record<string, string> = {
          "Purchasing": "text-indigo-600 dark:text-indigo-400",
          "In Warehouse": "text-green-600 dark:text-green-400",
          "In Transit": "text-blue-600 dark:text-blue-400",
          "Allocated": "text-amber-600 dark:text-amber-400",
          "With Customer": "text-purple-600 dark:text-purple-400",
          "Need to Repair": "text-red-600 dark:text-red-400",
          "In Workshop": "text-orange-600 dark:text-orange-400",
          "Sanitizing": "text-cyan-600 dark:text-cyan-400",
          "Totaled": "text-gray-600 dark:text-gray-400",
        }
        return <span className={colors[status] || ""}>{status}</span>
      },
    },
    {
      accessorKey: "conditionRating",
      header: "Condition",
      cell: ({ row }) => renderStars(row.original.conditionRating),
    },
    {
      accessorKey: "purchasedOn",
      header: "Purchased On",
    },
    {
      accessorKey: "timesRented",
      header: "Times Rented",
    },
    {
      accessorKey: "weeksRented",
      header: "Weeks Rented",
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const asset = row.original
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => handleView(asset)}
              aria-label="View asset"
            >
              <Eye className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => handleEdit(asset)}
              aria-label="Edit asset"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:text-destructive"
              onClick={() => setDeleteConfirmAsset(asset)}
              aria-label="Delete asset"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const pageCount = table.getPageCount()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Assets</h1>
        <Button onClick={handleOpenCreate} size="sm">
          <Plus className="mr-1 size-4" />
          Add Asset
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Loading assets...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertCircle className="size-4" />
                      <span>{error}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchAssets}>
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No assets available
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && data.length > 0 && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span>Rows per page:</span>
            <Select
              value={String(pageSize)}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm">Page {pageIndex + 1} of {pageCount}</span>
            <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create/Edit Form Dialog */}
      <AssetFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        asset={editingAsset}
        onSubmit={editingAsset ? handleUpdate : handleCreate}
      />

      {/* View Asset Modal */}
      <Dialog open={!!viewingAsset} onOpenChange={(open) => { if (!open) handleCloseView() }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Asset Details</DialogTitle>
          </DialogHeader>
          {viewingAsset && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Asset ID</p>
                  <p className="font-medium font-mono text-xs">{viewingAsset.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Product ID</p>
                  <p className="font-medium font-mono text-xs">{viewingAsset.productId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="font-medium">{viewingAsset.status}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Condition</p>
                  <div className="flex items-center gap-2">
                    {renderStars(viewingAsset.conditionRating)}
                    <span className="text-xs text-muted-foreground">
                      {CONDITION_LABELS[viewingAsset.conditionRating] || ""}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Purchased On</p>
                  <p className="font-medium">{viewingAsset.purchasedOn || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Used On</p>
                  <p className="font-medium">{viewingAsset.lastUsedOn || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Times Rented</p>
                  <p className="font-medium">{viewingAsset.timesRented}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Weeks Rented</p>
                  <p className="font-medium">{viewingAsset.weeksRented}</p>
                </div>
              </div>
              {viewingAsset.notes && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-1">Notes</p>
                  <p className="text-sm whitespace-pre-wrap rounded-lg border p-2">{viewingAsset.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteConfirmAsset} onOpenChange={(open) => { if (!open) setDeleteConfirmAsset(null) }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Asset</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete asset <span className="font-semibold font-mono">{deleteConfirmAsset?.id}</span>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteConfirmAsset(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
