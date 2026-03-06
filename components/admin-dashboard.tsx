"use client"

import { useState } from "react"
import AdminHeader from "./admin/admin-header"
import ProductManagement from "./admin/product-management"
import OrderRequests from "./admin/order-requests"
import DashboardOverview from "./admin/dashboard-overview"

interface AdminDashboardProps {
  userEmail: string
  onLogout: () => void
}

interface Product {
  id: string
  name: string
  price: number
  category: "men" | "women"
  description: string
  image: string
  tax: number
}

interface Order {
  id: string
  customerName: string
  customerEmail: string
  productId: string
  productName: string
  productImage: string
  quantity: number
  phone: string
  address: string
  status: "Pending" | "Confirmed"
}

export default function AdminDashboard({ userEmail, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders">("overview")

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader userEmail={userEmail} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">
        {/* Tab Navigation */}
        <div className="flex gap-2 sm:gap-4 mb-4 sm:mb-6 border-b border-border overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-2 sm:pb-3 px-2 sm:px-3 text-sm sm:text-base font-medium transition-colors whitespace-nowrap ${
              activeTab === "overview"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`pb-2 sm:pb-3 px-2 sm:px-3 text-sm sm:text-base font-medium transition-colors whitespace-nowrap ${
              activeTab === "products"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Products
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`pb-2 sm:pb-3 px-2 sm:px-3 text-sm sm:text-base font-medium transition-colors whitespace-nowrap ${
              activeTab === "orders"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Order Requests
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && <DashboardOverview />}
        {activeTab === "products" && <ProductManagement />}
        {activeTab === "orders" && <OrderRequests />}
      </div>
    </div>
  )
}
