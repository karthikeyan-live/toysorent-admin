import { useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sidebar } from "@/components/layout/Sidebar"

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="relative min-h-screen">
      {/* Mobile top bar */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center border-b border-border bg-background px-4 md:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
        <span className="ml-3 text-sm font-semibold">Toysorent Admin</span>
      </header>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-[250px] border-r border-sidebar-border bg-sidebar transition-transform duration-200 ease-in-out",
          // Desktop: always visible
          "md:translate-x-0",
          // Mobile: hidden by default, slide in when open
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <span className="text-sm font-semibold text-sidebar-foreground">
            Toysorent Admin
          </span>
        </div>
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </aside>

      {/* Main content area */}
      <main
        className={cn(
          "min-h-screen transition-[margin] duration-200 ease-in-out",
          // Desktop: offset by sidebar width
          "md:ml-[250px]",
          // Mobile: add top padding for the mobile header
          "pt-14 md:pt-0"
        )}
      >
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  )
}
