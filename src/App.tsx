import { Routes, Route } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { DashboardView } from "@/views/DashboardView"
import { ProductsView } from "@/views/ProductsView"
import { OrdersView } from "@/views/OrdersView"

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardView />} />
        <Route path="/products" element={<ProductsView />} />
        <Route path="/orders" element={<OrdersView />} />
        <Route path="/orders/:orderId" element={<OrdersView />} />
      </Routes>
    </AppShell>
  )
}

export default App
