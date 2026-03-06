"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Package, ShoppingCart, CheckCircle2 } from "lucide-react"

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  confirmedOrders: number
  totalRevenue: number
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    totalRevenue: 0,
  })

  useEffect(() => {
    // Calculate stats from localStorage
    const products = JSON.parse(localStorage.getItem("products") || "[]")
    const orders = JSON.parse(localStorage.getItem("orders") || "[]")

    const pendingCount = orders.filter((o: any) => o.status === "Pending").length
    const confirmedCount = orders.filter((o: any) => o.status === "Confirmed").length

    // Calculate revenue from confirmed orders
    let revenue = 0
    orders.forEach((order: any) => {
      if (order.status === "Confirmed") {
        const product = products.find((p: any) => p.id === order.productId)
        if (product) {
          const totalPrice = product.price * (1 + product.tax / 100) * order.quantity
          revenue += totalPrice
        }
      }
    })

    setStats({
      totalProducts: products.length,
      totalOrders: orders.length,
      pendingOrders: pendingCount,
      confirmedOrders: confirmedCount,
      totalRevenue: revenue,
    })

    // Listen for storage changes
    const handleStorageChange = () => {
      const updatedProducts = JSON.parse(localStorage.getItem("products") || "[]")
      const updatedOrders = JSON.parse(localStorage.getItem("orders") || "[]")

      const newPendingCount = updatedOrders.filter((o: any) => o.status === "Pending").length
      const newConfirmedCount = updatedOrders.filter((o: any) => o.status === "Confirmed").length

      let newRevenue = 0
      updatedOrders.forEach((order: any) => {
        if (order.status === "Confirmed") {
          const product = updatedProducts.find((p: any) => p.id === order.productId)
          if (product) {
            const totalPrice = product.price * (1 + product.tax / 100) * order.quantity
            newRevenue += totalPrice
          }
        }
      })

      setStats({
        totalProducts: updatedProducts.length,
        totalOrders: updatedOrders.length,
        pendingOrders: newPendingCount,
        confirmedOrders: newConfirmedCount,
        totalRevenue: newRevenue,
      })
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      bgColor: "bg-purple-50 dark:bg-purple-950/30",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      icon: TrendingUp,
      bgColor: "bg-orange-50 dark:bg-orange-950/30",
      iconColor: "text-orange-600 dark:text-orange-400",
    },
    {
      title: "Confirmed Orders",
      value: stats.confirmedOrders,
      icon: CheckCircle2,
      bgColor: "bg-green-50 dark:bg-green-950/30",
      iconColor: "text-green-600 dark:text-green-400",
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-serif font-semibold text-foreground mb-1">Dashboard Overview</h2>
        <p className="text-xs sm:text-sm text-muted-foreground">Track your store performance at a glance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-border">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.title}</p>
                    <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1 sm:mt-2">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-2 sm:p-3 rounded-lg`}>
                    <Icon className={`${stat.iconColor} w-5 h-5 sm:w-6 sm:h-6`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Revenue Card */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <TrendingUp size={18} className="sm:w-5 sm:h-5" />
            Revenue from Confirmed Orders
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-baseline gap-1 sm:gap-2">
            <span className="text-3xl sm:text-4xl font-bold text-foreground">₹{stats.totalRevenue.toFixed(2)}</span>
            <span className="text-xs sm:text-sm text-muted-foreground">
              from {stats.confirmedOrders} confirmed order{stats.confirmedOrders !== 1 ? "s" : ""}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
