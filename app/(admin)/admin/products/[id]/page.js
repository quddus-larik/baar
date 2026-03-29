"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { Field, FieldGroup } from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { inputFields } from "@/config/data"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import MultipleSelector from "@/components/ui/multi-select"
import { Plus } from "lucide-react"
import {
  arrayFields,
  jsonFields,
  detailsKeys,
  slugify,
  buildPriceObjects,
  buildDetailsObject,
  buildStringArray,
  isValidJpeg,
  readFileAsDataUrl,
  normalizePricesToRows,
  normalizeDetails,
  normalizeFeatures,
} from "../_product-utils"

const ImageSection = ({ previews }) => {
  const main = previews[0]
  const thumbs = previews.slice(1)

  return (
    <div className="flex flex-col items-center p-5 max-w-md mx-auto">
      <div className="w-full h-auto rounded-sm overflow-hidden mb-6">
        <div className="w-full h-96 bg-muted flex items-center justify-center text-6xl font-black text-muted-foreground/70 tracking-wider">
          {main ? (
            <img
              src={main}
              alt="Main preview"
              className="h-full w-full object-cover"
            />
          ) : (
            "Image 1"
          )}
        </div>
      </div>

      <div className="w-full max-w-md">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent snap-x snap-mandatory">
          {thumbs.map((src, index) => (
            <div
              key={`preview-${index}`}
              className="flex-none w-20 h-20 bg-muted rounded-sm flex items-center justify-center snap-center transition-transform overflow-hidden"
            >
              <img
                src={src}
                alt={`Preview ${index + 2}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
          <div className="flex-none w-20 h-20 bg-muted rounded-sm flex items-center justify-center text-muted-foreground transition-all snap-center">
            <Plus />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Page({ params }) {
  const productId = params?.id
  const router = useRouter()
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [existingImages, setExistingImages] = useState([])

  const [form, setForm] = useState({
    name: "",
    images: [null],
    description_mdx: "",
    prices: [{ price: "", pcs: "" }],
    stocks: "",
    sold: "",
    details: detailsKeys.reduce((acc, key) => ({ ...acc, [key]: "" }), {}),
    features: [""],
    shipping_price: "",
    category_id: "",
    brand_ids: [],
  })
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newBrandName, setNewBrandName] = useState("")

  const imageFiles = useMemo(() => form.images.filter(Boolean), [form.images])
  const imageObjectUrls = useMemo(
    () => imageFiles.map((file) => URL.createObjectURL(file)),
    [imageFiles]
  )
  const imagePreviews = useMemo(
    () => [...existingImages, ...imageObjectUrls],
    [existingImages, imageObjectUrls]
  )

  useEffect(() => {
    return () => {
      imageObjectUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [imageObjectUrls])

  useEffect(() => {
    if (!productId) return

    const fetchAll = async () => {
      setLoading(true)
      setError(null)

      const [catRes, brandRes, productRes, brandMapRes] = await Promise.all([
        supabase.from("categories").select("id, name").order("name", { ascending: true }),
        supabase.from("brands").select("id, name").order("name", { ascending: true }),
        supabase
          .from("products")
          .select(
            "id, name, images, description_mdx, prices, stocks, sold, details, features, shipping_price, category_id"
          )
          .eq("id", productId)
          .single(),
        supabase
          .from("product_brands")
          .select("brand_id")
          .eq("product_id", productId),
      ])

      if (catRes.error || brandRes.error || productRes.error || brandMapRes.error) {
        setError(
          catRes.error?.message ||
            brandRes.error?.message ||
            productRes.error?.message ||
            brandMapRes.error?.message ||
            "Failed to load product."
        )
        setLoading(false)
        return
      }

      setCategories(catRes.data || [])
      setBrands(brandRes.data || [])

      const data = productRes.data
      setExistingImages(Array.isArray(data.images) ? data.images : [])
      setForm({
        name: data.name || "",
        images: [null],
        description_mdx: data.description_mdx || "",
        prices: normalizePricesToRows(data.prices),
        stocks: data.stocks ?? "",
        sold: data.sold ?? "",
        details: normalizeDetails(data.details),
        features: normalizeFeatures(data.features),
        shipping_price: data.shipping_price ?? "",
        category_id: data.category_id || "",
        brand_ids: (brandMapRes.data || []).map((row) => row.brand_id),
      })

      setLoading(false)
    }

    fetchAll()
  }, [productId])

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

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleJsonRowChange = (name, index, key) => (e) => {
    setForm((prev) => {
      const next = [...prev[name]]
      next[index] = { ...next[index], [key]: e.target.value }
      return { ...prev, [name]: next }
    })
  }

  const handleDetailChange = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      details: { ...prev.details, [key]: e.target.value },
    }))
  }

  const addJsonRow = (name) => {
    const emptyRow = name === "prices" ? { price: "", pcs: "" } : {}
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
        [name]: next.length ? next : [{ price: "", pcs: "" }],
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

    let selectedBrandIds = form.brand_ids || []
    if (newBrandName.trim()) {
      const brandName = newBrandName.trim()
      const { data: createdBrand, error: brandError } = await supabase
        .from("brands")
        .insert({
          name: brandName,
          slug: slugify(brandName) || null,
        })
        .select("id, name")
        .single()

      if (brandError) {
        setError(brandError.message)
        setLoading(false)
        return
      }

      selectedBrandIds = [...selectedBrandIds, createdBrand.id]
      setNewBrandName("")
      setBrands((prev) => [createdBrand, ...prev])
    }

    const imageFiles = form.images.filter(Boolean)
    const invalidImage = imageFiles.find((file) => !isValidJpeg(file))
    if (invalidImage) {
      setError("Only JPG/JPEG images are allowed.")
      setLoading(false)
      return
    }

    let newImageDataUrls = []
    try {
      newImageDataUrls = await Promise.all(
        imageFiles.map((file) => readFileAsDataUrl(file))
      )
    } catch (err) {
      setError(err?.message || "Failed to read image files.")
      setLoading(false)
      return
    }

    const payload = {
      name: form.name,
      images: [...existingImages, ...newImageDataUrls],
      description_mdx: form.description_mdx,
      prices: buildPriceObjects(form.prices),
      stocks: form.stocks === "" ? 0 : Number(form.stocks),
      sold: form.sold === "" ? 0 : Number(form.sold),
      details: buildDetailsObject(form.details),
      features: buildStringArray(form.features),
      shipping_price:
        form.shipping_price === "" ? 0 : Number(form.shipping_price),
      category_id: form.category_id || null,
      updated_at: new Date().toISOString(),
    }

    const { error: updateError } = await supabase
      .from("products")
      .update(payload)
      .eq("id", productId)

    if (updateError) {
      setLoading(false)
      setError(updateError.message)
      return
    }

    const { error: clearError } = await supabase
      .from("product_brands")
      .delete()
      .eq("product_id", productId)

    if (clearError) {
      setLoading(false)
      setError(clearError.message)
      return
    }

    if (selectedBrandIds.length) {
      const { error: mappingError } = await supabase
        .from("product_brands")
        .insert(
          selectedBrandIds.map((brandId) => ({
            product_id: productId,
            brand_id: brandId,
          }))
        )
      if (mappingError) {
        setLoading(false)
        setError(mappingError.message)
        return
      }
    }

    setLoading(false)
    router.push("/admin/products")
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Edit Product</h1>
          <p className="text-sm text-muted-foreground">Update product details.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/products">Back to products</Link>
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FieldGroup>
          {inputFields
            .filter(
              (field) => !arrayFields.has(field.name) && !jsonFields.has(field.name)
            )
            .map((field) => (
              <Field key={field.name}>
                <Label htmlFor={`edit-${field.name}`}>{field.label}</Label>
                {field.name === "description_mdx" ? (
                  <Textarea
                    id={`edit-${field.name}`}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange(field.name)}
                    placeholder={field.placeholder}
                    rows={4}
                  />
                ) : (
                  <Input
                    id={`edit-${field.name}`}
                    name={field.name}
                    type={field.type}
                    min={field.min}
                    step={field.step}
                    value={form[field.name]}
                    onChange={handleChange(field.name)}
                    placeholder={field.placeholder}
                  />
                )}
              </Field>
            ))}

          <Field>
            <Label>Category</Label>
            <Select
              value={form.category_id || ""}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, category_id: value }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name || category.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="mt-2 flex gap-2">
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Add new category"
              />
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  if (!newCategoryName.trim()) return
                  const name = newCategoryName.trim()
                  const { data: createdCategory, error: categoryError } =
                    await supabase
                      .from("categories")
                      .insert({
                        name,
                        slug: slugify(name) || null,
                      })
                      .select("id, name")
                      .single()

                  if (categoryError) {
                    setError(categoryError.message)
                    return
                  }

                  setNewCategoryName("")
                  setCategories((prev) => [createdCategory, ...prev])
                  setForm((prev) => ({
                    ...prev,
                    category_id: createdCategory.id,
                  }))
                }}
              >
                Add
              </Button>
            </div>
          </Field>

          <Field>
            <Label>Brands</Label>
            <MultipleSelector
              value={(form.brand_ids || []).map((id) => {
                const brand = brands.find((item) => item.id === id)
                return { value: id, label: brand?.name || id }
              })}
              options={brands.map((brand) => ({
                value: brand.id,
                label: brand.name || brand.id,
              }))}
              placeholder="Select brands"
              onChange={(selected) =>
                setForm((prev) => ({
                  ...prev,
                  brand_ids: selected.map((item) => item.value),
                }))
              }
            />
            <div className="mt-2 flex gap-2">
              <Input
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Add new brand"
              />
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  if (!newBrandName.trim()) return
                  const name = newBrandName.trim()
                  const { data: createdBrand, error: brandError } =
                    await supabase
                      .from("brands")
                      .insert({
                        name,
                        slug: slugify(name) || null,
                      })
                      .select("id, name")
                      .single()

                  if (brandError) {
                    setError(brandError.message)
                    return
                  }

                  setNewBrandName("")
                  setBrands((prev) => [createdBrand, ...prev])
                  setForm((prev) => ({
                    ...prev,
                    brand_ids: [...(prev.brand_ids || []), createdBrand.id],
                  }))
                }}
              >
                Add
              </Button>
            </div>
          </Field>

          <Field>
            <Label>Existing Images</Label>
            <div className="space-y-2">
              {existingImages.length === 0 && (
                <p className="text-xs text-muted-foreground">No images yet.</p>
              )}
              {existingImages.map((src, index) => (
                <div key={`existing-${index}`} className="flex items-center gap-2">
                  <span className="text-xs truncate">{`Image ${index + 1}`}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeExistingImage(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </Field>

          <Field>
            <Label>Add New Images (text[])</Label>
            <div className="space-y-2">
              {form.images.map((item, index) => (
                <div key={`edit-images-${index}`} className="flex gap-2">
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
              <Button type="button" variant="outline" onClick={addImageItem}>
                Add image
              </Button>
            </div>
          </Field>

          <Field>
            <Label>Features (text[])</Label>
            <div className="space-y-2">
              {form.features.map((item, index) => (
                <div key={`edit-features-${index}`} className="flex gap-2">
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
          </Field>

          <Field>
            <Label>Prices (jsonb)</Label>
            <div className="space-y-2">
              {form.prices.map((row, index) => (
                <div key={`edit-prices-${index}`} className="flex gap-2">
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
          </Field>

          <Field>
            <Label>Details (jsonb)</Label>
            <div className="space-y-3 rounded-xs border p-3">
              {detailsKeys.map((key) => (
                <Field key={`edit-details-${key}`}>
                  <Label className="capitalize">{key}</Label>
                  <Input
                    value={form.details[key] || ""}
                    onChange={handleDetailChange(key)}
                    placeholder={`${key} (e.g. ${key === "color" ? "red" : "value"})`}
                  />
                </Field>
              ))}
            </div>
          </Field>
        </FieldGroup>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Update product"}
            </Button>
            <Button asChild type="button" variant="outline">
              <Link href="/admin/products">Cancel</Link>
            </Button>
          </div>
        </form>
        <ImageSection previews={imagePreviews} />
      </div>
    </div>
  )
}
