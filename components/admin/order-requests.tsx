"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CheckCircle2, Clock, Search } from "lucide-react"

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
  createdAt?: number
}

export default function OrderRequests() {
  const [orders, setOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "Pending" | "Confirmed">("all")
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])

  useEffect(() => {
    const loadOrders = () => {
      const saved = localStorage.getItem("orders")
      if (saved) {
        const parsed = JSON.parse(saved)
        // Add timestamps if missing
        const withTimestamps = parsed.map((o: Order) => ({
          ...o,
          createdAt: o.createdAt || Date.now(),
        }))
        setOrders(withTimestamps)
      }
    }

    loadOrders()

    // Subscribe to order changes
    const handleStorageChange = () => {
      loadOrders()
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  // Filter and search orders
  useEffect(() => {
    let filtered = orders

    // Apply status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((o) => o.status === filterStatus)
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (o) =>
          o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.phone.includes(searchTerm),
      )
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

    setFilteredOrders(filtered)
  }, [orders, searchTerm, filterStatus])

  const handleConfirmOrder = (orderId: string) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: "Confirmed" as const } : o))
    setOrders(updated)
    localStorage.setItem("orders", JSON.stringify(updated))
  }

  const handleDeleteOrder = (orderId: string) => {
    const updated = orders.filter((o) => o.id !== orderId)
    setOrders(updated)
    localStorage.setItem("orders", JSON.stringify(updated))
  }

  const pendingCount = orders.filter((o) => o.status === "Pending").length
  const confirmedCount = orders.filter((o) => o.status === "Confirmed").length
  const totalOrders = orders.length

  const OrderCard = ({ order, isPending }: { order: Order; isPending: boolean }) => (
    <Card className="border-border hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4 sm:pt-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
          {/* Product Image */}
          <div className="md:col-span-2">
            <img
              src={order.productImage || "/placeholder.svg?height=100&width=100&query=product"}
              alt={order.productName}
              className="w-full h-32 sm:h-24 object-cover rounded"
            />
          </div>

          {/* Order Details */}
          <div className="md:col-span-5 space-y-2">
            <h3 className="font-semibold text-foreground text-base sm:text-lg">{order.productName}</h3>
            <div className="space-y-1 text-xs sm:text-sm">
              <p>
                <span className="text-muted-foreground">Customer:</span>{" "}
                <span className="text-foreground font-medium">{order.customerName}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Email:</span>{" "}
                <span className="text-foreground break-all">{order.customerEmail}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Phone:</span>{" "}
                <span className="text-foreground">{order.phone}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Quantity:</span>{" "}
                <span className="text-foreground font-medium">{order.quantity}x</span>
              </p>
            </div>
          </div>

          {/* Address */}
          <div className="md:col-span-3 space-y-2">
            <p className="text-xs text-muted-foreground font-semibold">DELIVERY ADDRESS</p>
            <p className="text-xs sm:text-sm text-foreground leading-relaxed">{order.address}</p>
          </div>

          {/* Status & Actions */}
          <div className="md:col-span-2 flex flex-row sm:flex-col items-start sm:items-end justify-between sm:justify-start gap-3">
            <span
              className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                order.status === "Confirmed"
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                  : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
              }`}
            >
              {order.status}
            </span>

            {isPending && (
              <div className="flex flex-row sm:flex-col gap-2">
                <Button onClick={() => handleConfirmOrder(order.id)} size="sm" className="h-7 text-xs px-3">
                  Confirm
                </Button>
                <Button onClick={() => handleDeleteOrder(order.id)} size="sm" variant="outline" className="h-7 text-xs px-3">
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-3xl font-bold text-foreground">{totalOrders}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock size={14} /> Pending
              </p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <CheckCircle2 size={14} /> Confirmed
              </p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{confirmedCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="space-y-3">
        <div className="flex gap-2 flex-col sm:flex-row">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              placeholder="Search by customer name, email, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 bg-card border border-border rounded-md text-foreground text-sm min-w-fit"
          >
            <option value="all">All Orders</option>
            <option value="Pending">Pending Only</option>
            <option value="Confirmed">Confirmed Only</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card className="border-border">
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center py-8">
                {orders.length === 0 ? "No orders yet" : "No matching orders found"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} isPending={order.status === "Pending"} />
          ))
        )}
      </div>
    </div>
  )
}
