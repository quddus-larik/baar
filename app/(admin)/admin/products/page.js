"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { inputFields } from "@/config/data"

function parseCommaSeparated(value) {
  if (!value.trim()) return []
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseJsonOrNull(value) {
  if (!value.trim()) return null
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

function ProductInsertionDialog({ onInserted }) {
  // single state object keyed by field name
  const [form, setForm] = useState({
    name: "",
    images: "",
    description_mdx: "",
    prices: "",
    stocks: "",
    sold: "",
    details: "",
    features: "",
    shipping_price: "",
    category_id: "",
    created_at: "",
    updated_at: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (name) => (e) => {
    setForm((prev) => ({
      ...prev,
      [name]: e.target.value,
    }))
  }

  

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.name.trim()) {
      setError("Name is required")
      return
    }

    const payload = {
      id: crypto.randomUUID(),
      name: form.name,
      images: parseCommaSeparated(form.images),
      description_mdx: form.description_mdx,
      prices: parseJsonOrNull(form.prices),
      stocks: form.stocks === "" ? 0 : Number(form.stocks),
      sold: form.sold === "" ? 0 : Number(form.sold),
      details: parseJsonOrNull(form.details),
      features: parseCommaSeparated(form.features),
      shipping_price:
        form.shipping_price === "" ? 0 : Number(form.shipping_price),
      category_id: form.category_id || null,
      created_at: form.created_at || null,
      updated_at: form.updated_at || null,
    }

    setLoading(true)

    const { data, error: insertError } = await supabase
      .from("products")
      .insert(payload)
      .select("id")

    setLoading(false)

    if (insertError) {
      console.error("Insert error:", insertError)
      setError(insertError.message)
      return
    }

    // reset
    setForm({
      name: "",
      images: "",
      description_mdx: "",
      prices: "",
      stocks: "",
      sold: "",
      details: "",
      features: "",
      shipping_price: "",
      category_id: "",
      created_at: "",
      updated_at: "",
    })

    onInserted && onInserted()
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Insert Product</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Insert Product</DialogTitle>
            <DialogDescription>
              Fill product fields defined in the products table.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            {inputFields.map((field) => (
              <Field key={field.name}>
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  min={field.min}
                  step={field.step}
                  value={form[field.name]}
                  onChange={handleChange(field.name)}
                  placeholder={field.placeholder}
                />
                {field.help && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {field.help}
                  </p>
                )}
              </Field>
            ))}
          </FieldGroup>

          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loading}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Page() {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState([])

  const fetchProducts = async () => {
    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from("products")
      .select("id, name, sold, stocks")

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
  }, [])

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">Product Management</h1>
        <p className="text-muted-foreground text-base">
          Manage products which are available on sale
        </p>
        <div className="w-full flex justify-between p-2">
          <span>{products.length} products</span>
          <ProductInsertionDialog onInserted={fetchProducts} />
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((itm) => (
          <Card key={itm.id}>
            <CardContent className="p-6 flex flex-col gap-3 pt-6">
              <h2 className="text-lg font-semibold">{itm.name}</h2>
              <p className="text-sm text-muted-foreground">
                Sold: {itm.sold ?? 0} / Stocks: {itm.stocks ?? 0}
              </p>
            </CardContent>
          </Card>
        ))}
        {!loading && products.length === 0 && !error && (
          <p className="col-span-full text-center text-muted-foreground py-8">
            No products yet.
          </p>
        )}
      </div>
    </div>
  )
}
