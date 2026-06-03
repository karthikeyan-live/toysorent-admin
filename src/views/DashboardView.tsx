import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { BarChart3, PieChart, TrendingUp, ShoppingCart } from "lucide-react"

const placeholderCharts = [
  {
    id: "revenue-over-time",
    label: "Revenue Over Time",
    icon: TrendingUp,
  },
  {
    id: "orders-by-status",
    label: "Orders by Status",
    icon: PieChart,
  },
  {
    id: "popular-categories",
    label: "Popular Categories",
    icon: BarChart3,
  },
  {
    id: "rental-trends",
    label: "Rental Trends",
    icon: ShoppingCart,
  },
]

export function DashboardView() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {placeholderCharts.map((chart) => {
          const Icon = chart.icon
          return (
            <Card key={chart.id}>
              <CardHeader>
                <CardTitle>{chart.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex min-h-[200px] items-center justify-center rounded-md border border-dashed border-muted-foreground/30 bg-muted/20">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Icon className="h-10 w-10" />
                    <span className="text-sm">Chart coming soon</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
