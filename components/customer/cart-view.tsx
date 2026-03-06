"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Trash2, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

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
  createdAt?: number
}

export default function CartView() {
  const { userEmail } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    const updateOrders = () => {
      const savedOrders = localStorage.getItem("orders")
      const savedProducts = localStorage.getItem("products")

      if (savedOrders) {
        const allOrders = JSON.parse(savedOrders)
        const userOrders = allOrders
          .filter((o: Order) => o.customerEmail === userEmail)
          .sort((a: Order, b: Order) => (b.createdAt || 0) - (a.createdAt || 0))
        setOrders(userOrders)
      }

      if (savedProducts) {
        setProducts(JSON.parse(savedProducts))
      }
    }

    updateOrders()

    // Listen for real-time updates
    const interval = setInterval(updateOrders, 500)
    window.addEventListener("storage", updateOrders)

    return () => {
      clearInterval(interval)
      window.removeEventListener("storage", updateOrders)
    }
  }, [userEmail])

  const handleRemoveOrder = (orderId: string) => {
    const saved = localStorage.getItem("orders")
    if (saved) {
      const allOrders = JSON.parse(saved)
      const filtered = allOrders.filter((o: Order) => o.id !== orderId)
      localStorage.setItem("orders", JSON.stringify(filtered))
      setOrders(orders.filter((o) => o.id !== orderId))
    }
  }

  const getProductPrice = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return 0
    return product.price * (1 + product.tax / 100)
  }

  const pendingOrders = orders.filter((o) => o.status === "Pending")
  const confirmedOrders = orders.filter((o) => o.status === "Confirmed")

  const calculateTotal = (orderList: Order[]) => {
    return orderList.reduce((total, order) => {
      const unitPrice = getProductPrice(order.productId)
      return total + unitPrice * order.quantity
    }, 0)
  }

  const pendingTotal = calculateTotal(pendingOrders)
  const confirmedTotal = calculateTotal(confirmedOrders)
  const grandTotal = pendingTotal + confirmedTotal

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <ShoppingCart size={56} className="text-muted-foreground mb-4 opacity-40" />
        <p className="text-muted-foreground text-lg font-medium">Your cart is empty</p>
        <p className="text-sm text-muted-foreground mt-1">Start shopping to add items to your order</p>
      </div>
    )
  }

  const OrderItem = ({ order, isConfirmed }: { order: Order; isConfirmed: boolean }) => {
    const unitPrice = getProductPrice(order.productId)
    const itemTotal = unitPrice * order.quantity

    return (
      <Card className="border-border hover:shadow-md transition-shadow">
        <CardContent className="p-3 sm:p-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
            {/* Product Image */}
            <div className="md:col-span-2">
              <img
                src={order.productImage || "/placeholder.svg?height=100&width=100&query=product"}
                alt={order.productName}
                className="w-full h-32 sm:h-24 object-cover rounded"
              />
            </div>

            {/* Order Info */}
            <div className="md:col-span-4 space-y-2">
              <h3 className="font-semibold text-foreground text-sm sm:text-base">{order.productName}</h3>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>
                  Quantity: <span className="text-foreground font-medium">{order.quantity}x</span>
                </p>
                <p>
                  Unit Price: <span className="text-foreground">₹{unitPrice.toFixed(2)}</span>
                </p>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="md:col-span-3 space-y-2">
              <p className="text-xs text-muted-foreground font-semibold">DELIVERY TO</p>
              <div className="text-xs text-foreground space-y-1">
                <p className="font-medium">{order.customerName}</p>
                <p>{order.phone}</p>
                <p className="line-clamp-2">{order.address}</p>
              </div>
            </div>

            {/* Status & Total */}
            <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col justify-between items-start sm:items-end md:items-end gap-3">
              <div className="flex-1 sm:flex-none text-left sm:text-right space-y-2">
                <span
                  className={`inline-block px-2 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1 w-fit ${
                    isConfirmed
                      ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                      : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
                  }`}
                >
                  {isConfirmed ? <CheckCircle2 size={12} className="sm:w-3.5 sm:h-3.5" /> : <Clock size={12} className="sm:w-3.5 sm:h-3.5" />}
                  {order.status}
                </span>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-muted-foreground">Item Total</p>
                  <p className="text-base sm:text-lg font-bold text-foreground">₹{itemTotal.toFixed(2)}</p>
                </div>
              </div>

              {!isConfirmed && (
                <Button
                  onClick={() => handleRemoveOrder(order.id)}
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1 w-full sm:w-auto"
                >
                  <Trash2 size={12} />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock size={16} className="text-yellow-600" />
                Pending Orders
              </p>
              <p className="text-2xl font-bold text-foreground">{pendingOrders.length}</p>
              <p className="text-sm text-foreground font-semibold">₹{pendingTotal.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-600" />
                Confirmed Orders
              </p>
              <p className="text-2xl font-bold text-foreground">{confirmedOrders.length}</p>
              <p className="text-sm text-green-600 dark:text-green-400 font-semibold">₹{confirmedTotal.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-primary/5 dark:bg-primary/10">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground font-semibold">Total Value</p>
              <p className="text-3xl font-bold text-primary">₹{grandTotal.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">
                {orders.length} order{orders.length !== 1 ? "s" : ""}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Orders Section */}
      {pendingOrders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock size={20} className="text-yellow-600" />
            Pending Orders ({pendingOrders.length})
          </h3>
          <div className="space-y-3">
            {pendingOrders.map((order) => (
              <OrderItem key={order.id} order={order} isConfirmed={false} />
            ))}
          </div>
          <Card className="border-dashed border-border mt-3 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="pt-4 pb-4">
              <div className="flex gap-2 items-start">
                <AlertCircle size={16} className="text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Your orders are waiting for admin approval. They will appear in your Confirmed Orders once approved.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Confirmed Orders Section */}
      {confirmedOrders.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-green-600" />
            Confirmed Orders ({confirmedOrders.length})
          </h3>
          <div className="space-y-3">
            {confirmedOrders.map((order) => (
              <OrderItem key={order.id} order={order} isConfirmed={true} />
            ))}
          </div>
          <Card className="border-dashed border-border mt-3 bg-green-50 dark:bg-green-950/20">
            <CardContent className="pt-4 pb-4">
              <div className="flex gap-2 items-start">
                <CheckCircle2 size={16} className="text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-green-700 dark:text-green-300">
                  Your orders have been confirmed by admin and are ready for processing and delivery.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
