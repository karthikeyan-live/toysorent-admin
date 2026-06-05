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
import { Loader2, AlertCircle, Eye, CheckCircle } from "lucide-react"
import type { Feedback } from "@/services/data-service"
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

const dataService = createDataService(firebaseApp)

function formatTimestamp(ts: number): string {
  if (!ts) return "—"
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function FeedbackView() {
  const { feedbackId } = useParams<{ feedbackId?: string }>()
  const navigate = useNavigate()
  const [data, setData] = useState<Feedback[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [viewingFeedback, setViewingFeedback] = useState<Feedback | null>(null)
  const hasFetched = useRef(false)

  const fetchFeedbacks = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const feedbacks = await dataService.getFeedbacks()
      setData(feedbacks)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch feedbacks"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true
      fetchFeedbacks()
    }
  }, [fetchFeedbacks])

  // Auto-open from URL
  useEffect(() => {
    if (feedbackId && data.length > 0) {
      const fb = data.find((f) => f.id === feedbackId)
      if (fb) setViewingFeedback(fb)
    }
  }, [feedbackId, data])

  function handleViewFeedback(feedback: Feedback) {
    setViewingFeedback(feedback)
    navigate(`/feedback/${feedback.id}`, { replace: true })
  }

  function handleCloseView() {
    setViewingFeedback(null)
    navigate("/feedback", { replace: true })
  }

  async function handleMarkAsRead(feedback: Feedback) {
    try {
      await dataService.markFeedbackAsRead(feedback.id)
      setData((prev) =>
        prev.map((f) => f.id === feedback.id ? { ...f, isRead: true } : f)
      )
      if (viewingFeedback?.id === feedback.id) {
        setViewingFeedback({ ...feedback, isRead: true })
      }
    } catch {
      // silently fail
    }
  }

  const columns: ColumnDef<Feedback>[] = [
    {
      accessorKey: "feedback",
      header: "Feedback",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">
          <span className={row.original.isRead ? "text-muted-foreground" : "font-medium"}>
            {row.original.feedback}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "timestamp",
      header: "Created On",
      cell: ({ row }) => formatTimestamp(row.original.timestamp),
    },
    {
      accessorKey: "userId",
      header: "User ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.userId}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={`text-xs ${row.original.isRead ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"}`}>
          {row.original.isRead ? "Read" : "Unread"}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const feedback = row.original
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => handleViewFeedback(feedback)}
              aria-label="View feedback"
            >
              <Eye className="size-3.5" />
            </Button>
            {!feedback.isRead && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-green-600 hover:text-green-700"
                onClick={() => handleMarkAsRead(feedback)}
                aria-label="Mark as read"
              >
                <CheckCircle className="size-3.5" />
              </Button>
            )}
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
      <h1 className="text-2xl font-bold">Feedback</h1>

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
                    <span>Loading feedback...</span>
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
                    <Button variant="outline" size="sm" onClick={fetchFeedbacks}>
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No feedback available
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className={row.original.isRead ? "opacity-60" : ""}>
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

      {/* View Feedback Modal */}
      <Dialog open={!!viewingFeedback} onOpenChange={(open) => { if (!open) handleCloseView() }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Feedback Details</DialogTitle>
          </DialogHeader>
          {viewingFeedback && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Feedback</p>
                <p className="text-sm whitespace-pre-wrap rounded-lg border p-3">{viewingFeedback.feedback}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">User ID</p>
                  <p className="font-mono text-xs font-medium">{viewingFeedback.userId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created On</p>
                  <p className="font-medium">{formatTimestamp(viewingFeedback.timestamp)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className={`font-medium ${viewingFeedback.isRead ? "text-green-600" : "text-amber-600"}`}>
                    {viewingFeedback.isRead ? "Read" : "Unread"}
                  </p>
                </div>
              </div>
              {!viewingFeedback.isRead && (
                <Button
                  className="w-full"
                  onClick={() => handleMarkAsRead(viewingFeedback)}
                >
                  <CheckCircle className="mr-2 size-4" />
                  Mark as Read
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
