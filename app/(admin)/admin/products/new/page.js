"use client"

import { useEffect, useMemo, useRef, useState } from "react"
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
} from "../_product-utils"

const ImageSection = ({
  previews,
  images,
  onAddImage,
  onPickImage,
  onRemoveImage,
  onImageChange,
  fileInputRefs,
}) => {
  const main = previews[0]

  return (
    <div className="flex flex-col items-center p-5 max-w-md mx-auto">
      <div className="w-full h-auto rounded-sm overflow-hidden mb-6">
        <div className="relative w-full h-96">
          <button
            type="button"
            onClick={() => onPickImage(0)}
            className="w-full h-full bg-muted flex items-center justify-center text-6xl font-black text-muted-foreground/70 tracking-wider"
          >
            {main ? (
              <img
                src={main}
                alt="Main preview"
                className="h-full w-full object-cover"
              />
            ) : (
              "Image 1"
            )}
          </button>
          {images[0] && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="absolute right-3 top-3"
              onClick={() => onRemoveImage(0)}
            >
              Delete
            </Button>
          )}
        </div>
      </div>


      <div className="sr-only">
        {images.map((_, index) => (

          <input
            key={`image-input-${index}`}
            type="file"
            accept="image/jpeg,image/jpg"
            ref={(el) => {
              fileInputRefs.current[index] = el
            }}
            onChange={onImageChange(index)}
          />
        ))}


      </div>

      <div className="w-full max-w-md mt-6">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent snap-x snap-mandatory">
          {previews.map((src, index) => {
            if (!src || index === 0) return null
            return (
              <div
                key={`preview-${index}`}
                className="relative flex-none w-20 h-20 snap-center"
              >
                <button
                  type="button"
                  onClick={() => onPickImage(index)}
                  className="w-20 h-20 bg-muted rounded-sm flex items-center justify-center transition-transform overflow-hidden"
                >
                  <img
                    src={src}
                    alt={`Preview ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  aria-label={`Delete image ${index + 1}`}
                  className="cursor-pointer absolute -right-2 -top-2 h-6 w-6 rounded-full bg-background border text-xs font-semibold shadow-sm"
                  onClick={() => onRemoveImage(index)}
                >
                  ×
                </button>
              </div>
            )
          })}
          <Button
          type="button"
          variant="outline"
          className="gap-2 p-10 cursor-pointer"
          onClick={onAddImage}
          size="icon"
        >
          <Plus className="h-4 w-4" />
        </Button>
        </div>
{/*         
        <p className="text-xs text-muted-foreground mt-2">
          Upload JPG/JPEG files only.
        </p> */}
      </div>
    </div>
  )
}

export default function Page() {
  const router = useRouter()
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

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
    discount: "",
    category_id: "",
    brand_ids: [],
    created_at: "",
    updated_at: "",
  })

  const [newCategoryName, setNewCategoryName] = useState("")
  const [newBrandName, setNewBrandName] = useState("")

  const imageFiles = useMemo(() => form.images.filter(Boolean), [form.images])
  const imagePreviews = useMemo(
    () =>
      form.images.map((file) =>
        file ? URL.createObjectURL(file) : null
      ),
    [form.images]
  )
  const fileInputRefs = useRef([])
  const [pendingPickIndex, setPendingPickIndex] = useState(null)

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => {
        if (url) URL.revokeObjectURL(url)
      })
    }
  }, [imagePreviews])

  useEffect(() => {
    if (pendingPickIndex === null) return
    const input = fileInputRefs.current[pendingPickIndex]
    if (input) {
      input.click()
      setPendingPickIndex(null)
    }
  }, [pendingPickIndex, form.images.length])

  useEffect(() => {
    const loadMeta = async () => {
      const [catRes, brandRes] = await Promise.all([
        supabase.from("categories").select("id, name").order("name", { ascending: true }),
        supabase.from("brands").select("id, name").order("name", { ascending: true }),
      ])

      if (!catRes.error) setCategories(catRes.data || [])
      if (!brandRes.error) setBrands(brandRes.data || [])
    }

    loadMeta()
  }, [])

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
    e.target.value = ""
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

  const handleAddImageClick = () => {
    const emptyIndex = form.images.findIndex((item) => !item)
    if (emptyIndex !== -1) {
      setPendingPickIndex(emptyIndex)
      return
    }
    const nextIndex = form.images.length
    addImageItem()
    setPendingPickIndex(nextIndex)
  }

  const handlePickImage = (index) => {
    const input = fileInputRefs.current[index]
    if (input) {
      input.click()
      return
    }
    setPendingPickIndex(index)
  }

  const handleRemoveImage = (index) => {
    setForm((prev) => {
      const next = [...prev.images]
      next[index] = null
      const hasAny = next.some(Boolean)
      return { ...prev, images: hasAny ? next : [null] }
    })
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
    const emptyRow =
      name === "prices"
        ? { price: "", pcs: "" }
        : detailsKeys.reduce((acc, key) => ({ ...acc, [key]: "" }), {})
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
              : [detailsKeys.reduce((acc, key) => ({ ...acc, [key]: "" }), {})],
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
      details: buildDetailsObject(form.details),
      features: buildStringArray(form.features),
      shipping_price:
        form.shipping_price === "" ? 0 : Number(form.shipping_price),
      discount: form.discount || null,
      category_id: form.category_id || null,
      created_at: form.created_at || null,
      updated_at: form.updated_at || null,
    }

    const { error: insertError } = await supabase
      .from("products")
      .insert(payload)
      .select("id")

    if (insertError) {
      setLoading(false)
      setError(insertError.message)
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
          <h1 className="text-2xl font-semibold">New Product</h1>
          <p className="text-sm text-muted-foreground">Create a new product.</p>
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
              <div className="space-y-3 rounded-xs border p-3">
                {detailsKeys.map((key) => (
                  <Field key={`details-${key}`}>
                    <Label className="capitalize">{key}</Label>
                    <Input
                      value={form.details[key] || ""}
                      onChange={handleDetailChange(key)}
                      placeholder={`${key} (e.g. ${key === "color" ? "red" : "value"})`}
                    />
                  </Field>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Saves a single JSON object with fixed keys (color, material, size, type, design, warranty, customization, protection).
              </p>
            </Field>
          </FieldGroup>
          -
          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save product"}
            </Button>
            <Button asChild type="button" variant="outline">
              <Link href="/admin/products">Cancel</Link>
            </Button>
          </div>
        </form>
        <ImageSection
          previews={imagePreviews}
          images={form.images}
          onAddImage={handleAddImageClick}
          onPickImage={handlePickImage}
          onRemoveImage={handleRemoveImage}
          onImageChange={handleImageChange}
          fileInputRefs={fileInputRefs}
        />
      </div>
    </div>
  )
}
