"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, ShoppingCart } from "lucide-react"
import ProductModal from "./product-modal"

interface Product {
  id: string
  name: string
  price: number
  category: "men" | "women"
  description: string
  image: string
  tax: number
}

export default function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [category, setCategory] = useState<"all" | "men" | "women">("all")
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<"name" | "price-low" | "price-high">("name")
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("products")
    if (saved) {
      setProducts(JSON.parse(saved))
    }

    // Listen for product updates from admin
    const handleStorageChange = () => {
      const updated = localStorage.getItem("products")
      if (updated) {
        setProducts(JSON.parse(updated))
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  useEffect(() => {
    let filtered = products

    // Apply category filter
    if (category !== "all") {
      filtered = filtered.filter((p) => p.category === category)
    }

    // Apply search filter
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase()),
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low": {
          const priceA = a.price * (1 + a.tax / 100)
          const priceB = b.price * (1 + b.tax / 100)
          return priceA - priceB
        }
        case "price-high": {
          const priceA = a.price * (1 + a.tax / 100)
          const priceB = b.price * (1 + b.tax / 100)
          return priceB - priceA
        }
        case "name":
        default:
          return a.name.localeCompare(b.name)
      }
    })

    setFilteredProducts(filtered)
  }, [products, category, search, sortBy])

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 flex-wrap">
          {(["all", "men", "women"] as const).map((cat) => (
            <Button
              key={cat}
              onClick={() => setCategory(cat)}
              variant={category === cat ? "default" : "outline"}
              className="capitalize text-xs sm:text-sm px-3 py-1.5 sm:py-2"
            >
              {cat === "all" ? "All Products" : cat}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="flex-1 sm:flex-none px-3 py-2 bg-card border border-border rounded-md text-foreground text-xs sm:text-sm"
          >
            <option value="name">Sort by Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-sm text-muted-foreground">
        Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
      </p>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className="border-border overflow-hidden hover:shadow-lg transition-all hover:scale-105 cursor-pointer group"
            >
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img
                  src={product.image || "/placeholder.svg?height=300&width=300&query=product"}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 bg-card/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-medium text-foreground capitalize">
                  {product.category}
                </div>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 h-8">{product.description}</p>

                  <div className="flex justify-between items-center pt-2">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground line-through">₹{product.price.toFixed(2)}</p>
                      <p className="font-semibold text-foreground text-sm">
                        ₹{(product.price * (1 + product.tax / 100)).toFixed(2)}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">+{product.tax}%</span>
                  </div>
                </div>

                <Button onClick={() => setSelectedProduct(product)} className="w-full gap-2 text-sm h-8 mt-3">
                  <ShoppingCart size={14} />
                  Buy
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground font-medium">No products found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search</p>
        </div>
      )}

      {/* Product Modal */}
      {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  )
}
