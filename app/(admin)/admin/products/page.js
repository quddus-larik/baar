"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function Page() {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [productBrandMap, setProductBrandMap] = useState({})
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [brandFilter, setBrandFilter] = useState("all")

  const fetchMeta = async () => {
    const [catRes, brandRes] = await Promise.all([
      supabase.from("categories").select("id, name").order("name", { ascending: true }),
      supabase.from("brands").select("id, name").order("name", { ascending: true }),
    ])

    if (!catRes.error) setCategories(catRes.data || [])
    if (!brandRes.error) setBrands(brandRes.data || [])
  }

  const fetchProductBrands = async () => {
    const { data, error: mappingError } = await supabase
      .from("product_brands")
      .select("product_id, brand_id")

    if (mappingError) return

    const map = (data || []).reduce((acc, row) => {
      if (!acc[row.product_id]) acc[row.product_id] = []
      acc[row.product_id].push(row.brand_id)
      return acc
    }, {})
    setProductBrandMap(map)
  }

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from("products")
      .select("id, name, sold, stocks, images, category_id, shipping_price, discount, categories(name)")

    if (fetchError) {
      setError(fetchError.message)
      console.error("Fetch error:", fetchError)
      setLoading(false)
      return
    }

    setProducts(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchProducts()
    fetchMeta()
    fetchProductBrands()
  }, [])

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?")
    if (!confirmed) return

    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    fetchProducts()
    fetchProductBrands()
  }

  const brandNameById = brands.reduce((acc, brand) => {
    acc[brand.id] = brand.name || brand.id
    return acc
  }, {})

  const brandNamesByProductId = Object.entries(productBrandMap).reduce(
    (acc, [productId, brandIds]) => {
      acc[productId] = (brandIds || []).map((id) => brandNameById[id] || id)
      return acc
    },
    {}
  )

  const filteredProducts = products.filter((product) => {
    const nameMatch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase())
    const categoryMatch =
      categoryFilter === "all" || product.category_id === categoryFilter
    const brandMatch =
      brandFilter === "all" ||
      (productBrandMap[product.id] || []).includes(brandFilter)
    return nameMatch && categoryMatch && brandMatch
  })

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">Product Management</h1>
            <p className="text-sm text-muted-foreground">
              Create, update, and organize your product catalog.
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/products/new">Add product</Link>
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto]">
          <Input
            placeholder="Search products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name || category.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={brandFilter} onValueChange={setBrandFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All brands</SelectItem>
              {brands.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>
                  {brand.name || brand.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
              setSearch("")
              setCategoryFilter("all")
              setBrandFilter("all")
            }}
          >
            Reset
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span>{filteredProducts.length} products</span>
          {categoryFilter !== "all" && (
            <Badge variant="outline">
              Category:{" "}
              {categories.find((item) => item.id === categoryFilter)?.name ||
                categoryFilter}
            </Badge>
          )}
          {brandFilter !== "all" && (
            <Badge variant="outline">
              Brand: {brandNameById[brandFilter] || brandFilter}
            </Badge>
          )}
          {search && (
            <Badge variant="outline">Search: {search}</Badge>
          )}
        </div>
      </div>

      {error && (
        <div className="text-red-500 bg-red-50 p-4 rounded mb-4">
          Error: {error}
        </div>
      )}

      {loading && (
        <p className="text-muted-foreground mb-4">Loading products...</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProducts.map((itm) => (
          <Card key={itm.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="h-44 w-full bg-muted flex items-center justify-center">
                {Array.isArray(itm.images) && itm.images[0] ? (
                  <img
                    src={itm.images[0]}
                    alt={itm.name || "Product"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-xs text-muted-foreground">No image</div>
                )}
              </div>
              <div className="p-4 space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold line-clamp-2">
                    {itm.name}
                  </h2>
                  <p className="text-xs text-muted-foreground truncate">
                    Category: {itm.categories?.name || "Unassigned"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(brandNamesByProductId[itm.id] || []).map((brand) => (
                    <Badge key={`${itm.id}-${brand}`} variant="secondary">
                      {brand}
                    </Badge>
                  ))}
                  {!(brandNamesByProductId[itm.id] || []).length && (
                    <Badge variant="outline">No brand</Badge>
                  )}
                  <Badge variant={itm.stocks > 0 ? "secondary" : "destructive"}>
                    {itm.stocks > 0 ? "In stock" : "Out of stock"}
                  </Badge>
                  {itm.discount ? (
                    <Badge variant="outline">Discount: {itm.discount}</Badge>
                  ) : null}
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground">
                  <div className="rounded-md border px-3 py-2">
                    <span className="block text-[10px] uppercase tracking-wide text-muted-foreground/70">
                      Stocks
                    </span>
                    <span className="text-sm text-foreground">
                      {itm.stocks ?? 0}
                    </span>
                  </div>
                  <div className="rounded-md border px-3 py-2">
                    <span className="block text-[10px] uppercase tracking-wide text-muted-foreground/70">
                      Sold
                    </span>
                    <span className="text-sm text-foreground">
                      {itm.sold ?? 0}
                    </span>
                  </div>
                  <div className="rounded-md border px-3 py-2">
                    <span className="block text-[10px] uppercase tracking-wide text-muted-foreground/70">
                      Shipping
                    </span>
                    <span className="text-sm text-foreground">
                      {itm.shipping_price ?? 0}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/products/${itm.id}`}>Edit</Link>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(itm.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && filteredProducts.length === 0 && !error && (
          <p className="col-span-full text-center text-muted-foreground py-8">
            No products match the current filters.
          </p>
        )}
      </div>
    </div>
  )
}
