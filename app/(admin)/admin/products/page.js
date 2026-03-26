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
import { Textarea } from "@/components/ui/textarea"
import { inputFields } from "@/config/data"

const arrayFields = new Set(["images", "features"])
const jsonFields = new Set(["prices", "details"])
const allowedImageTypes = new Set(["image/jpeg"])

function toNumberOrString(value) {
  const trimmed = value.trim()
  if (trimmed === "") return ""
  if (trimmed === "true") return true
  if (trimmed === "false") return false
  const asNumber = Number(trimmed)
  return Number.isNaN(asNumber) ? trimmed : asNumber
}

function buildStringArray(values) {
  return values.map((v) => v.trim()).filter(Boolean)
}

function buildKeyValueObject(rows) {
  const obj = {}
  rows.forEach((row) => {
    const key = row.key.trim()
    if (!key) return
    const parsed = toNumberOrString(row.value)
    if (parsed === "") return
    obj[key] = parsed
  })
  return Object.keys(obj).length ? obj : null
}

function buildPriceObjects(rows) {
  const items = rows
    .map((row) => ({
      price: toNumberOrString(row.price),
      pcs: toNumberOrString(row.pcs),
    }))
    .filter((row) => row.price !== "" || row.pcs !== "")
  if (!items.length) return null
  return items.length === 1 ? items[0] : items
}

function isValidJpeg(file) {
  if (!file) return false
  if (allowedImageTypes.has(file.type)) return true
  const name = file.name.toLowerCase()
  return name.endsWith(".jpg") || name.endsWith(".jpeg")
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error("Failed to read image file."))
    reader.readAsDataURL(file)
  })
}

function ProductInsertionDialog({ onInserted }) {
  // single state object keyed by field name
  const [form, setForm] = useState({
    name: "",
    images: [null],
    description_mdx: "",
    prices: [{ price: "", pcs: "" }],
    stocks: "",
    sold: "",
    details: [{ key: "", value: "" }],
    features: [""],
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

  const handleArrayChange = (name, index) => (e) => {
    setForm((prev) => {
      const next = [...prev[name]]
      next[index] = e.target.value
      return { ...prev, [name]: next }
    })
  }

  const handleImageChange = (index) => (e) => {
    const file = e.target.files?.[0] || null
    setForm((prev) => {
      const next = [...prev.images]
      next[index] = file
      return { ...prev, images: next }
    })
  }

  const addArrayItem = (name) => {
    setForm((prev) => ({ ...prev, [name]: [...prev[name], ""] }))
  }

  const removeArrayItem = (name, index) => {
    setForm((prev) => {
      const next = prev[name].filter((_, i) => i !== index)
      return { ...prev, [name]: next.length ? next : [""] }
    })
  }

  const addImageItem = () => {
    setForm((prev) => ({ ...prev, images: [...prev.images, null] }))
  }

  const removeImageItem = (index) => {
    setForm((prev) => {
      const next = prev.images.filter((_, i) => i !== index)
      return { ...prev, images: next.length ? next : [null] }
    })
  }

  const handleJsonRowChange = (name, index, key) => (e) => {
    setForm((prev) => {
      const next = [...prev[name]]
      next[index] = { ...next[index], [key]: e.target.value }
      return { ...prev, [name]: next }
    })
  }

  const addJsonRow = (name) => {
    const emptyRow =
      name === "prices" ? { price: "", pcs: "" } : { key: "", value: "" }
    setForm((prev) => ({
      ...prev,
      [name]: [...prev[name], emptyRow],
    }))
  }

  const removeJsonRow = (name, index) => {
    setForm((prev) => {
      const next = prev[name].filter((_, i) => i !== index)
      return {
        ...prev,
        [name]:
          next.length
            ? next
            : name === "prices"
            ? [{ price: "", pcs: "" }]
            : [{ key: "", value: "" }],
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.name.trim()) {
      setError("Name is required")
      return
    }

    setLoading(true)

    const imageFiles = form.images.filter(Boolean)
    const invalidImage = imageFiles.find((file) => !isValidJpeg(file))
    if (invalidImage) {
      setError("Only JPG/JPEG images are allowed.")
      setLoading(false)
      return
    }

    const productId = crypto.randomUUID()
    let imageDataUrls = []

    try {
      imageDataUrls = await Promise.all(
        imageFiles.map((file) => readFileAsDataUrl(file))
      )
    } catch (err) {
      setError(err?.message || "Failed to read image files.")
      setLoading(false)
      return
    }

    const payload = {
      id: productId,
      name: form.name,
      images: imageDataUrls,
      description_mdx: form.description_mdx,
      prices: buildPriceObjects(form.prices),
      stocks: form.stocks === "" ? 0 : Number(form.stocks),
      sold: form.sold === "" ? 0 : Number(form.sold),
      details: buildKeyValueObject(form.details),
      features: buildStringArray(form.features),
      shipping_price:
        form.shipping_price === "" ? 0 : Number(form.shipping_price),
      category_id: form.category_id || null,
      created_at: form.created_at || null,
      updated_at: form.updated_at || null,
    }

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
      images: [null],
      description_mdx: "",
      prices: [{ price: "", pcs: "" }],
      stocks: "",
      sold: "",
      details: [{ key: "", value: "" }],
      features: [""],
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
            {inputFields
              .filter(
                (field) => !arrayFields.has(field.name) && !jsonFields.has(field.name)
              )
              .map((field) => (
                <Field key={field.name}>
                  <Label htmlFor={field.name}>{field.label}</Label>
                  {field.name === "description_mdx" ? (
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange(field.name)}
                      placeholder={field.placeholder}
                      rows={4}
                    />
                  ) : (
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
                  )}
                  {field.help && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {field.help}
                    </p>
                  )}
                </Field>
              ))}

            <Field>
              <Label>Images (text[])</Label>
              <div className="space-y-2">
                {form.images.map((item, index) => (
                  <div key={`images-${index}`} className="flex gap-2">
                    <Input
                      type="file"
                      accept="image/jpeg,image/jpg"
                      onChange={handleImageChange(index)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeImageItem(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addImageItem}
                >
                  Add image
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Upload JPG/JPEG files only.
              </p>
            </Field>

            <Field>
              <Label>Features (text[])</Label>
              <div className="space-y-2">
                {form.features.map((item, index) => (
                  <div key={`features-${index}`} className="flex gap-2">
                    <Input
                      value={item}
                      onChange={handleArrayChange("features", index)}
                      placeholder="Fast charging"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeArrayItem("features", index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addArrayItem("features")}
                >
                  Add feature
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Add features one at a time.
              </p>
            </Field>

            <Field>
              <Label>Prices (jsonb)</Label>
              <div className="space-y-2">
                {form.prices.map((row, index) => (
                  <div key={`prices-${index}`} className="flex gap-2">
                    <Input
                      value={row.price}
                      onChange={handleJsonRowChange("prices", index, "price")}
                      placeholder="Price (e.g. 1999)"
                    />
                    <Input
                      value={row.pcs}
                      onChange={handleJsonRowChange("prices", index, "pcs")}
                      placeholder="Pcs (e.g. 1/box)"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeJsonRow("prices", index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addJsonRow("prices")}
                >
                  Add price pair
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Adds {`{ "price": value, "pcs": value }`}. Multiple rows become an array.
              </p>
            </Field>

            <Field>
              <Label>Details (jsonb)</Label>
              <div className="space-y-2">
                {form.details.map((row, index) => (
                  <div key={`details-${index}`} className="flex gap-2">
                    <Input
                      value={row.key}
                      onChange={handleJsonRowChange("details", index, "key")}
                      placeholder="Key (e.g. color)"
                    />
                    <Input
                      value={row.value}
                      onChange={handleJsonRowChange("details", index, "value")}
                      placeholder="Value (e.g. red)"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeJsonRow("details", index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addJsonRow("details")}
                >
                  Add detail field
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Add key/value pairs like color, size, etc.
              </p>
            </Field>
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
