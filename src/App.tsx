import { Routes, Route } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { DashboardView } from "@/views/DashboardView"
import { ProductsView } from "@/views/ProductsView"
import { OrdersView } from "@/views/OrdersView"
import { AssetsView } from "@/views/AssetsView"
import { FeedbackView } from "@/views/FeedbackView"
import { ChatView } from "@/views/ChatView"

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardView />} />
        <Route path="/products" element={<ProductsView />} />
        <Route path="/orders" element={<OrdersView />} />
        <Route path="/orders/:orderId" element={<OrdersView />} />
        <Route path="/assets" element={<AssetsView />} />
        <Route path="/assets/:assetId" element={<AssetsView />} />
        <Route path="/feedback" element={<FeedbackView />} />
        <Route path="/feedback/:feedbackId" element={<FeedbackView />} />
        <Route path="/chat" element={<ChatView />} />
        <Route path="/chat/:chatId" element={<ChatView />} />
      </Routes>
    </AppShell>
  )
}

export default App
