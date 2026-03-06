"use client"

import { useState } from "react"
import CustomerHeader from "./customer/customer-header"
import ProductCatalog from "./customer/product-catalog"
import CartView from "./customer/cart-view"

type ViewType = "catalog" | "cart"

export default function CustomerDashboard({
  userEmail,
  onLogout,
}: {
  userEmail: string
  onLogout: () => void
}) {
  const [activeView, setActiveView] = useState<ViewType>("catalog")

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader userEmail={userEmail} onLogout={onLogout} activeView={activeView} onViewChange={setActiveView} />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        {activeView === "catalog" && <ProductCatalog />}
        {activeView === "cart" && <CartView />}
      </div>
    </div>
  )
}
