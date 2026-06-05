import { useState, useEffect, useCallback, useRef } from "react"
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Star,
} from "lucide-react"
import type { Product, ProductInput } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import { formatPrice } from "@/utils/format-price"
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
import { ProductFormDialog } from "@/components/products/ProductFormDialog"
import { DeleteProductDialog } from "@/components/products/DeleteProductDialog"

const dataService = createDataService(firebaseApp)

export function ProductsView() {
  const [data, setData] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const hasFetched = useRef(false)

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)

  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const products = await dataService.getProducts()
      setData(products)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch products"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true
      fetchProducts()
    }
  }, [fetchProducts])

  const handleCreate = useCallback(async (input: ProductInput, imageFiles?: File[]) => {
    const newProduct = await dataService.createProduct(input, imageFiles)
    setData((prev) => [...prev, newProduct])
  }, [])

  const handleUpdate = useCallback(
    async (input: ProductInput, imageFiles?: File[]) => {
      if (!editingProduct) return
      const updated = await dataService.updateProduct(editingProduct.id, input, imageFiles)
      setData((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      )
    },
    [editingProduct]
  )

  const handleDelete = useCallback(async (id: string) => {
    await dataService.deleteProduct(id)
    setData((prev) => prev.filter((p) => p.id !== id))
  }, [])

  function openCreateForm() {
    setEditingProduct(null)
    setFormOpen(true)
  }

  function openEditForm(product: Product) {
    setEditingProduct(product)
    setFormOpen(true)
  }

  function openDeleteDialog(product: Product) {
    setDeletingProduct(product)
    setDeleteOpen(true)
  }

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "id",
      header: "Product ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.id}</span>
      ),
    },
    {
      accessorKey: "name",
      maxSize: 20,
      header: ({ column }) => {
        const sorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8"
            onClick={() => column.toggleSorting(undefined, false)}
          >
            Name
            {sorted === "asc" ? (
              <ArrowUp className="ml-1 size-3.5" />
            ) : sorted === "desc" ? (
              <ArrowDown className="ml-1 size-3.5" />
            ) : (
              <ArrowUpDown className="ml-1 size-3.5" />
            )}
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="truncate">
          <div className="font-medium truncate">{row.original.name}</div>
          {row.original.brand && (
            <div className="text-xs text-muted-foreground truncate">{row.original.brand}</div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "categories",
      header: "Categories",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.categories.map((cat) => (
            <span
              key={cat}
              className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs"
            >
              {cat}
            </span>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "isAvailable",
      header: ({ column }) => {
        const sorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8"
            onClick={() => column.toggleSorting(undefined, false)}
          >
            Status
            {sorted === "asc" ? (
              <ArrowUp className="ml-1 size-3.5" />
            ) : sorted === "desc" ? (
              <ArrowDown className="ml-1 size-3.5" />
            ) : (
              <ArrowUpDown className="ml-1 size-3.5" />
            )}
          </Button>
        )
      },
      cell: ({ row }) => {
        const available = row.original.isAvailable
        return (
          <span
            className={
              available
                ? "text-green-600 dark:text-green-400"
                : "text-orange-600 dark:text-orange-400"
            }
          >
            {available ? "Available" : "Not Available"}
          </span>
        )
      },
    },
    {
      accessorKey: "weeklyRentalPrice",
      header: ({ column }) => {
        const sorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8"
            onClick={() => column.toggleSorting(undefined, false)}
          >
            Weekly Price
            {sorted === "asc" ? (
              <ArrowUp className="ml-1 size-3.5" />
            ) : sorted === "desc" ? (
              <ArrowDown className="ml-1 size-3.5" />
            ) : (
              <ArrowUpDown className="ml-1 size-3.5" />
            )}
          </Button>
        )
      },
      cell: ({ row }) => (
        <div>
          <div>{formatPrice(row.original.weeklyRentalPrice)}</div>
          <div className="text-xs text-muted-foreground">
            {row.original.minRentalWeeks}–{row.original.maxRentalWeeks} weeks
          </div>
        </div>
      ),
    },
    {
      accessorKey: "rating",
      header: ({ column }) => {
        const sorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 h-8"
            onClick={() => column.toggleSorting(undefined, false)}
          >
            Rating
            {sorted === "asc" ? (
              <ArrowUp className="ml-1 size-3.5" />
            ) : sorted === "desc" ? (
              <ArrowDown className="ml-1 size-3.5" />
            ) : (
              <ArrowUpDown className="ml-1 size-3.5" />
            )}
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
          <span>{row.original.rating.toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">
            ({row.original.totalRatings})
          </span>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => openEditForm(product)}
              aria-label={`Edit ${product.name}`}
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-destructive hover:text-destructive"
              onClick={() => openDeleteDialog(product)}
              aria-label={`Delete ${product.name}`}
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
    initialState: {
      pagination: { pageSize: 10 },
    },
    enableSortingRemoval: true,
  })

  const pageIndex = table.getState().pagination.pageIndex
  const pageSize = table.getState().pagination.pageSize
  const pageCount = table.getPageCount()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={openCreateForm} size="sm">
          <Plus className="mr-1 size-4" />
          Add Product
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table className="table-fixed w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={header.column.id === "name" ? { width: "20%", maxWidth: "20%" } : undefined}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Loading products...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertCircle className="size-4" />
                      <span>{error}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={fetchProducts}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No products available
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      style={cell.column.id === "name" ? { width: "20%", maxWidth: "20%" } : undefined}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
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
            <span className="text-sm">
              Page {pageIndex + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Product Form Dialog */}
      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
        onSubmit={editingProduct ? handleUpdate : handleCreate}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteProductDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        product={deletingProduct}
        onConfirm={handleDelete}
      />
    </div>
  )
}
