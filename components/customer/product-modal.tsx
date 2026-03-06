"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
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

interface ProductModalProps {
  product: Product
  onClose: () => void
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { userEmail } = useAuth()
  const [quantity, setQuantity] = useState("1")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const quantityNum = Number.parseInt(quantity)
    if (!phone || !address || !quantityNum || quantityNum < 1) {
      alert("Please fill in all fields")
      return
    }

    if (!userEmail) {
      alert("User email not found. Please log in again.")
      return
    }

    // Get customer name from email or use generic name
    const customerName = userEmail.split("@")[0] || "Customer"

    // Create order object
    const order = {
      id: Date.now().toString(),
      customerName,
      customerEmail: userEmail,
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      quantity: quantityNum,
      phone,
      address,
      status: "Pending" as const,
      createdAt: Date.now(),
    }

    // Save to localStorage
    const saved = localStorage.getItem("orders")
    const orders = saved ? JSON.parse(saved) : []
    orders.push(order)
    localStorage.setItem("orders", JSON.stringify(orders))

    setSubmitted(true)
    setTimeout(() => {
      onClose()
    }, 2000)
  }

  const finalPrice = product.price * (1 + product.tax / 100) * (Number.parseInt(quantity) || 1)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-card rounded-lg max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border border-border">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-foreground">
            {submitted ? "Order Placed!" : "Buy Product"}
          </h2>
          {!submitted && (
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                <svg
                  className="w-8 h-8 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground">Order Requested Successfully!</h3>
              <p className="text-sm text-muted-foreground">
                Your order has been submitted. You will see it in your cart as &quot;Requested&quot; and it will change
                to &quot;Order Confirmed&quot; once approved by admin.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-4">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded"
                />
                <div>
                  <h3 className="font-semibold text-foreground">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">₹{product.price.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">+{product.tax}% tax</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Quantity</label>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Phone Number</label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Delivery Address</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Your delivery address"
                  className="w-full px-3 py-2 bg-background border border-border rounded-md text-foreground min-h-24"
                />
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="text-foreground">₹{(product.price * (Number.parseInt(quantity) || 1)).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax ({product.tax}%):</span>
                  <span className="text-foreground">
                    ₹{(product.price * (Number.parseInt(quantity) || 1) * (product.tax / 100)).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-foreground border-t border-border pt-2">
                  <span>Total:</span>
                  <span>₹{finalPrice.toFixed(2)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full mt-4">
                Place Order
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
