"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

function EntityDialog({ title, trigger, fields, initialValues, onSubmit }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(initialValues)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (open) {
      setForm(initialValues)
      setError(null)
    }
  }, [open, initialValues])

  const handleChange = (name) => (e) => {
    setForm((prev) => ({ ...prev, [name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await onSubmit(form)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setLoading(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={field.name}
                    value={form[field.name] || ""}
                    onChange={handleChange(field.name)}
                    placeholder={field.placeholder}
                    rows={4}
                  />
                ) : (
                  <Input
                    id={field.name}
                    type={field.type || "text"}
                    value={form[field.name] || ""}
                    onChange={handleChange(field.name)}
                    placeholder={field.placeholder}
                  />
                )}
              </div>
            ))}
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loading}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function Page() {
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [shippingCountries, setShippingCountries] = useState([])
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])

  const fetchAll = async () => {
    const [catRes, brandRes, shipRes, prodRes, reviewRes] = await Promise.all([
      supabase.from("categories").select("id, name, slug, description, created_at").order("created_at", { ascending: false }),
      supabase.from("brands").select("id, name, slug, logo_url, created_at").order("created_at", { ascending: false }),
      supabase.from("shipping_countries").select("id, name, code, created_at").order("created_at", { ascending: false }),
      supabase.from("products").select("id, name, category_id, stocks, sold, created_at").order("created_at", { ascending: false }),
      supabase.from("reviews").select("id, product_id, title, stars, created_at").order("created_at", { ascending: false }),
    ])

    if (!catRes.error) setCategories(catRes.data || [])
    if (!brandRes.error) setBrands(brandRes.data || [])
    if (!shipRes.error) setShippingCountries(shipRes.data || [])
    if (!prodRes.error) setProducts(prodRes.data || [])
    if (!reviewRes.error) setReviews(reviewRes.data || [])
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const handleDelete = async (table, id) => {
    const confirmed = window.confirm("Are you sure you want to delete this item?")
    if (!confirmed) return

    const { error } = await supabase.from(table).delete().eq("id", id)
    if (!error) fetchAll()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Admin Control Center</h1>
        <p className="text-sm text-muted-foreground">
          Manage categories, brands, shipping countries, products, and reviews.
        </p>
      </div>

      <Separator />

      <Tabs defaultValue="categories" className="space-y-6">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="brands">Brands</TabsTrigger>
          <TabsTrigger value="shipping">Shipping Countries</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>Categories</CardTitle>
              <EntityDialog
                title="Add Category"
                trigger={<Button>Add category</Button>}
                fields={[
                  { name: "name", label: "Name" },
                  { name: "slug", label: "Slug" },
                  { name: "description", label: "Description", type: "textarea" },
                ]}
                initialValues={{ name: "", slug: "", description: "" }}
                onSubmit={async (form) => {
                  const { error } = await supabase.from("categories").insert({
                    name: form.name,
                    slug: form.slug || null,
                    description: form.description || null,
                  })
                  if (!error) fetchAll()
                  return { error: error?.message }
                }}
              />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.name}</TableCell>
                      <TableCell>{category.slug || "-"}</TableCell>
                      <TableCell className="max-w-[320px] truncate">{category.description || "-"}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <EntityDialog
                          title="Edit Category"
                          trigger={<Button variant="outline" size="sm">Edit</Button>}
                          fields={[
                            { name: "name", label: "Name" },
                            { name: "slug", label: "Slug" },
                            { name: "description", label: "Description", type: "textarea" },
                          ]}
                          initialValues={{
                            name: category.name || "",
                            slug: category.slug || "",
                            description: category.description || "",
                          }}
                          onSubmit={async (form) => {
                            const { error } = await supabase
                              .from("categories")
                              .update({
                                name: form.name,
                                slug: form.slug || null,
                                description: form.description || null,
                              })
                              .eq("id", category.id)
                            if (!error) fetchAll()
                            return { error: error?.message }
                          }}
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("categories", category.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {categories.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No categories found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brands" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>Brands</CardTitle>
              <EntityDialog
                title="Add Brand"
                trigger={<Button>Add brand</Button>}
                fields={[
                  { name: "name", label: "Name" },
                  { name: "slug", label: "Slug" },
                  { name: "logo_url", label: "Logo URL" },
                ]}
                initialValues={{ name: "", slug: "", logo_url: "" }}
                onSubmit={async (form) => {
                  const { error } = await supabase.from("brands").insert({
                    name: form.name,
                    slug: form.slug || null,
                    logo_url: form.logo_url || null,
                  })
                  if (!error) fetchAll()
                  return { error: error?.message }
                }}
              />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Logo URL</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brands.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell>{brand.name}</TableCell>
                      <TableCell>{brand.slug || "-"}</TableCell>
                      <TableCell className="max-w-[320px] truncate">{brand.logo_url || "-"}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <EntityDialog
                          title="Edit Brand"
                          trigger={<Button variant="outline" size="sm">Edit</Button>}
                          fields={[
                            { name: "name", label: "Name" },
                            { name: "slug", label: "Slug" },
                            { name: "logo_url", label: "Logo URL" },
                          ]}
                          initialValues={{
                            name: brand.name || "",
                            slug: brand.slug || "",
                            logo_url: brand.logo_url || "",
                          }}
                          onSubmit={async (form) => {
                            const { error } = await supabase
                              .from("brands")
                              .update({
                                name: form.name,
                                slug: form.slug || null,
                                logo_url: form.logo_url || null,
                              })
                              .eq("id", brand.id)
                            if (!error) fetchAll()
                            return { error: error?.message }
                          }}
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("brands", brand.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {brands.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No brands found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shipping" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>Shipping Countries</CardTitle>
              <EntityDialog
                title="Add Shipping Country"
                trigger={<Button>Add country</Button>}
                fields={[
                  { name: "name", label: "Name" },
                  { name: "code", label: "Code" },
                ]}
                initialValues={{ name: "", code: "" }}
                onSubmit={async (form) => {
                  const { error } = await supabase.from("shipping_countries").insert({
                    name: form.name,
                    code: form.code || null,
                  })
                  if (!error) fetchAll()
                  return { error: error?.message }
                }}
              />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shippingCountries.map((country) => (
                    <TableRow key={country.id}>
                      <TableCell>{country.name}</TableCell>
                      <TableCell>{country.code || "-"}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <EntityDialog
                          title="Edit Shipping Country"
                          trigger={<Button variant="outline" size="sm">Edit</Button>}
                          fields={[
                            { name: "name", label: "Name" },
                            { name: "code", label: "Code" },
                          ]}
                          initialValues={{
                            name: country.name || "",
                            code: country.code || "",
                          }}
                          onSubmit={async (form) => {
                            const { error } = await supabase
                              .from("shipping_countries")
                              .update({
                                name: form.name,
                                code: form.code || null,
                              })
                              .eq("id", country.id)
                            if (!error) fetchAll()
                            return { error: error?.message }
                          }}
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete("shipping_countries", country.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {shippingCountries.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground">
                        No countries found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Products</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stocks</TableHead>
                    <TableHead>Sold</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>{product.category_id || "-"}</TableCell>
                      <TableCell>{product.stocks ?? 0}</TableCell>
                      <TableCell>{product.sold ?? 0}</TableCell>
                    </TableRow>
                  ))}
                  {products.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No products found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Stars</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>{review.product_id}</TableCell>
                      <TableCell>{review.title}</TableCell>
                      <TableCell>{review.stars ?? "-"}</TableCell>
                    </TableRow>
                  ))}
                  {reviews.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground">
                        No reviews found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
