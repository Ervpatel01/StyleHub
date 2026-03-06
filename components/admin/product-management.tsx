"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Edit2, Trash2 } from "lucide-react"

interface Product {
  id: string
  name: string
  price: number
  category: "men" | "women"
  description: string
  image: string
  tax: number
}

// Get data from localStorage or use sample data
const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Classic White T-Shirt",
    price: 29.99,
    category: "men",
    description: "Premium cotton basic tee",
    image: "/white-mens-tshirt.jpg",
    tax: 10,
  },
  {
    id: "2",
    name: "Blue Denim Jeans",
    price: 79.99,
    category: "men",
    description: "Comfortable fit classic blue jeans",
    image: "/blue-denim-jeans-mens.jpg",
    tax: 10,
  },
  {
    id: "3",
    name: "Summer Floral Dress",
    price: 59.99,
    category: "women",
    description: "Light and breezy floral print dress",
    image: "/floral-dress-womens-summer.jpg",
    tax: 10,
  },
  {
    id: "4",
    name: "Black Blazer",
    price: 99.99,
    category: "women",
    description: "Elegant black blazer for all occasions",
    image: "/black-blazer-womens.jpg",
    tax: 10,
  },
]

export default function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<{
    name: string
    price: string
    category: "men" | "women"
    description: string
    image: string
    tax: string
  }>({
    name: "",
    price: "",
    category: "men",
    description: "",
    image: "",
    tax: "",
  })

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("products")
    if (saved) {
      setProducts(JSON.parse(saved))
    } else {
      setProducts(SAMPLE_PRODUCTS)
      localStorage.setItem("products", JSON.stringify(SAMPLE_PRODUCTS))
    }
  }, [])

  // Save to localStorage whenever products change
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem("products", JSON.stringify(products))
    }
  }, [products])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId) {
      setProducts(
        products.map((p) =>
          p.id === editingId
            ? {
                ...p,
                name: formData.name,
                price: Number.parseFloat(formData.price),
                category: formData.category,
                description: formData.description,
                image: formData.image,
                tax: Number.parseFloat(formData.tax),
              }
            : p,
        ),
      )
      setEditingId(null)
    } else {
      const newProduct: Product = {
        id: Date.now().toString(),
        name: formData.name,
        price: Number.parseFloat(formData.price),
        category: formData.category,
        description: formData.description,
        image: formData.image,
        tax: Number.parseFloat(formData.tax),
      }
      setProducts([...products, newProduct])
    }
    setFormData({
      name: "",
      price: "",
      category: "men",
      description: "",
      image: "",
      tax: "",
    })
    setShowForm(false)
  }

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      category: product.category,
      description: product.description,
      image: product.image,
      tax: product.tax.toString(),
    })
    setEditingId(product.id)
    setShowForm(true)
  }

  const handleDelete = (id: string) => {
    setProducts(products.filter((p) => p.id !== id))
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl sm:text-2xl font-serif font-semibold text-foreground">Product Catalog</h2>
        <Button
          onClick={() => {
            setShowForm(!showForm)
            if (showForm) setEditingId(null)
            setFormData({
              name: "",
              price: "",
              category: "men",
              description: "",
              image: "",
              tax: "",
            })
          }}
          className="gap-2 w-full sm:w-auto"
        >
          <Plus size={16} />
          {showForm ? "Cancel" : "Add Product"}
        </Button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle>{editingId ? "Edit Product" : "Add New Product"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Product Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Price</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as "men" | "women",
                      })
                    }
                    className="w-full px-3 py-2 bg-card border border-border rounded-md text-foreground"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tax %</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.tax}
                    onChange={(e) => setFormData({ ...formData, tax: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Image URL</label>
                <Input
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="/placeholder.svg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-card border border-border rounded-md text-foreground min-h-24"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingId ? "Update Product" : "Add Product"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <Card key={product.id} className="border-border overflow-hidden hover:shadow-lg transition-shadow">
            <img src={product.image || "/placeholder.svg"} alt={product.name} className="w-full h-48 object-cover" />
            <CardContent className="pt-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-foreground truncate">{product.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      ₹{product.price.toFixed(2)} + {product.tax}% tax
                    </p>
                    <p className="font-semibold text-foreground">
                      ₹{(product.price * (1 + product.tax / 100)).toFixed(2)}
                    </p>
                  </div>
                  <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground capitalize">
                    {product.category}
                  </span>
                </div>
                <div className="flex gap-2 pt-3">
                  <Button onClick={() => handleEdit(product)} size="sm" variant="outline" className="flex-1 gap-1">
                    <Edit2 size={14} />
                    Edit
                  </Button>
                  <Button onClick={() => handleDelete(product.id)} size="sm" variant="outline" className="flex-1 gap-1">
                    <Trash2 size={14} />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
