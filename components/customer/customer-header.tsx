"use client"

import { Button } from "@/components/ui/button"
import { ShoppingCart, LogOut, User } from "lucide-react"
import { useState, useEffect } from "react"

interface CustomerHeaderProps {
  userEmail: string
  onLogout: () => void
  activeView: "catalog" | "cart"
  onViewChange: (view: "catalog" | "cart") => void
}

export default function CustomerHeader({ userEmail, onLogout, activeView, onViewChange }: CustomerHeaderProps) {
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    const updateCartCount = () => {
      const saved = localStorage.getItem("orders")
      if (saved) {
        const orders = JSON.parse(saved)
        const userOrders = orders.filter((o: any) => o.customerEmail === userEmail)
        setCartCount(userOrders.length)
      }
    }

    updateCartCount()
    const interval = setInterval(updateCartCount, 500)
    return () => clearInterval(interval)
  }, [userEmail])

  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="font-serif text-xl sm:text-2xl font-semibold text-foreground">StyleHub</div>
          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            <button
              onClick={() => onViewChange("catalog")}
              className={`text-xs sm:text-sm font-medium transition-colors ${
                activeView === "catalog" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="hidden sm:inline">Shop</span>
              <span className="sm:hidden">Shop</span>
            </button>
            <button
              onClick={() => onViewChange("cart")}
              className={`relative text-xs sm:text-sm font-medium transition-colors ${
                activeView === "cart" ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShoppingCart size={18} className="sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[10px] sm:text-xs">
                  {cartCount}
                </span>
              )}
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground border-l border-border pl-4">
              <User size={16} />
              <span className="truncate max-w-[120px]">{userEmail}</span>
            </div>
            <Button onClick={onLogout} variant="outline" size="sm" className="gap-1 sm:gap-2 bg-transparent text-xs sm:text-sm px-2 sm:px-3">
              <LogOut size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
        {/* Mobile email display */}
        <div className="md:hidden mt-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User size={14} />
            <span className="truncate">{userEmail}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
