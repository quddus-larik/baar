"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { category } from "@/config/data";
import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, List, ChevronDown, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ButtonGroup } from "@/components/ui/button-group";
import { Heart } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { X } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { useEffect } from "react";

const fallbackProducts = [];

function getPrice(prices) {
  if (!prices) return 0;
  if (Array.isArray(prices)) {
    const first = prices.find((item) => item?.price !== undefined);
    return Number(first?.price || 0);
  }
  if (typeof prices === "object" && prices.price !== undefined) {
    return Number(prices.price || 0);
  }
  if (typeof prices === "number") return prices;
  return 0;
}

function Products({ products, filterChips, onClearFilters }) {
  const [isGrid, setIsGrid] = useState(false);

  const handleChangeLayout = (layout) => {
    setIsGrid(layout);
  };

  return (
    <div className="space-y-3">
      <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-2 rounded-xs mt-3">
        <CardContent>
          <span>
            {products.length.toLocaleString()} items in catalog
          </span>
        </CardContent>
        <CardContent className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <Checkbox id="verified-only" />
            <label htmlFor="verified-only">Verified only</label>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="text-sm">
                Featured <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Price: Low to High</DropdownMenuItem>
              <DropdownMenuItem>Price: High to Low</DropdownMenuItem>
              <DropdownMenuItem>Rating</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ButtonGroup orientation="horizontal">
            <Button
              onClick={() => handleChangeLayout(true)}
              variant={isGrid ? "default" : "outline"}
              size="icon"
              className="p-0"
            >
              <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button
              onClick={() => handleChangeLayout(false)}
              variant={!isGrid ? "default" : "outline"}
              size="icon"
              className="p-0"
            >
              <List className="h-5 w-5" />
            </Button>
          </ButtonGroup>
        </CardContent>
      </Card>

      {filterChips.length > 0 && (
        <div className="w-full flex gap-2 items-center flex-wrap">
          {filterChips.map((chip) => (
            <div
              key={chip.key}
              className="flex items-center justify-between gap-4 py-2 px-2 border rounded-xs text-gray-700 text-xs"
            >
              {chip.label}
              <button
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
                type="button"
                onClick={chip.onRemove}
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          <Button
            variant="link"
            className="text-blue-600 text-sm"
            onClick={onClearFilters}
          >
            Clear all filter
          </Button>
        </div>
      )}

      <div
        className={`grid ${isGrid ? "grid-cols-3" : "grid-cols-1"} gap-6 mb-8`}
      >
        {products.map((product) => (
          <Card
            key={product.id}
            className={`grid ${isGrid ? "grid-rows-1" : "grid-cols-3"} gap-6 p-4 rounded-xs`}
          >
            <CardContent className="p-0">
              <div className="flex items-center justify-center border border-gray-100 h-52 rounded-xs">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.brand || "Product image"}
                    className="w-full h-full object-cover rounded-xs"
                  />
                ) : (
                  <Package className="h-12 w-12 text-gray-300" />
                )}
              </div>
            </CardContent>
            <CardContent
              className={`p-0 flex flex-col ${isGrid ? "" : "col-span-2"} justify-start`}
            >
              <Button size="logo-lg" className="p-2 self-end" variant="outline">
                <Heart className="text-indigo-600" />
              </Button>
              <div className={`space-y-2.5 w-full`}>
                {!isGrid && (
                  <h3 className="text-lg font-medium leading-tight">
                    {product.brand} {product.model}
                  </h3>
                )}

                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-semibold">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xl text-gray-400 line-through">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <div className="w-full flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg font-semibold text-gray-900">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                    {!isGrid && (
                      <div className="w-full flex items-center gap-2">
                        <span className="flex items-center gap-1.5">
                          <div className="h-2 w-2 bg-gray-300 rounded-full" />{" "}
                          {product.orders.toLocaleString()} orders
                        </span>
                        {product.freeShipping && (
                          <div className="flex items-center gap-1.5 text-emerald-600 font-medium">
                            <div className="h-2 w-2 bg-gray-300 rounded-full" />
                            Free Shipping
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {!isGrid && (
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                  {isGrid && (
                    <h3 className="text-lg font-medium leading-tight">
                      {product.brand} {product.model}
                    </h3>
                  )}
                </div>
              </div>
              {!isGrid && (
                <Link href={`/products/details?i=${product.id}`}>
                  <Button
                    variant="link"
                    className="self-start p-0 text-indigo-500"
                  >
                    View details
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [products, setProducts] = useState(fallbackProducts);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      const [catRes, brandRes, mapRes, prodRes] = await Promise.all([
        supabase.from("categories").select("id, name").order("name", { ascending: true }),
        supabase.from("brands").select("id, name").order("name", { ascending: true }),
        supabase.from("product_brands").select("product_id, brand_id"),
        supabase
          .from("products")
          .select("id, name, description_mdx, prices, sold, stocks, images, category_id, categories(name)"),
      ]);

      if (!catRes.error) setCategories(catRes.data || []);
      if (!brandRes.error) setBrands(brandRes.data || []);

      if (prodRes.error) {
        console.error("Fetch error:", prodRes.error);
        return;
      }

      const brandNameById = (brandRes.data || []).reduce((acc, brand) => {
        acc[brand.id] = brand.name || brand.id;
        return acc;
      }, {});

      const productBrandMap = (mapRes.data || []).reduce((acc, row) => {
        if (!acc[row.product_id]) acc[row.product_id] = [];
        const brandName = brandNameById[row.brand_id] || row.brand_id;
        acc[row.product_id].push(brandName);
        return acc;
      }, {});

      const productBrandIds = (mapRes.data || []).reduce((acc, row) => {
        if (!acc[row.product_id]) acc[row.product_id] = [];
        acc[row.product_id].push(row.brand_id);
        return acc;
      }, {});

      const mapped = (prodRes.data || []).map((item) => ({
        id: item.id,
        category: item.categories?.name || "Unassigned",
        categoryId: item.category_id || "unassigned",
        brand: (productBrandMap[item.id] || []).join(", ") || item.name || "Product",
        brandIds: productBrandIds[item.id] || [],
        model: "",
        price: getPrice(item.prices),
        rating: 7.5,
        orders: item.sold ?? 0,
        freeShipping: true,
        description: item.description_mdx || "",
        imageUrl: Array.isArray(item.images) ? item.images[0] : "",
      }));

      setProducts(mapped);
    };

    fetchAll();
  }, []);

  const categoryOptions = categories.length
    ? categories.map((item) => ({ title: item.name, id: item.id }))
    : category.map((item, idx) => ({ title: item.title, id: `fallback-${idx}` }));

  const brandOptions = brands.length
    ? brands.map((item) => ({ title: item.name, id: item.id }))
    : category.map((item, idx) => ({ title: item.title, id: `fallback-brand-${idx}` }));


  const toggleSelection = (id, setList) => {
    setList((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(product.categoryId);
    const matchesBrand =
      selectedBrands.length === 0 ||
      product.brandIds.some((id) => selectedBrands.includes(id));
    return matchesCategory && matchesBrand;
  });

  const filterChips = [
    ...selectedCategories.map((id) => ({
      key: `category-${id}`,
      label: `Category: ${categoryOptions.find((item) => item.id === id)?.title || id}`,
      onRemove: () => toggleSelection(id, setSelectedCategories),
    })),
    ...selectedBrands.map((id) => ({
      key: `brand-${id}`,
      label: `Brand: ${brandOptions.find((item) => item.id === id)?.title || id}`,
      onRemove: () => toggleSelection(id, setSelectedBrands),
    })),
  ].flat();

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
  };

  return (
    <div className="w-full flex gap-5 px-24">
      {/* Sidebar */}
      <div className="w-64 space-y-0.5 sticky pt-3">
        {/* Categories */}
        <Accordion
          type="single"
          collapsible
          defaultValue="categories"
          className="border-t border-gray-400"
        >
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>

            <AccordionContent>
              <div className="flex flex-col gap-2">
                {categoryOptions.map((item) => (
                  <Field key={item.id} orientation="horizontal">
                    <Checkbox
                      id={`category-${item.id}`}
                      checked={selectedCategories.includes(item.id)}
                      onCheckedChange={() =>
                        toggleSelection(item.id, setSelectedCategories)
                      }
                    />
                    <FieldLabel htmlFor={`category-${item.id}`}>
                      {item.title}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Brands */}
        <Accordion
          type="single"
          collapsible
          defaultValue="brands"
          className="border-t border-gray-400"
        >
          <AccordionItem value="brands">
            <AccordionTrigger>Brands</AccordionTrigger>

            <AccordionContent>
              <FieldGroup className="flex flex-col gap-2 px-2 py-1">
                {brandOptions.map((item) => (
                  <Field key={item.id} orientation="horizontal">
                    <Checkbox
                      id={`brand-${item.id}`}
                      checked={selectedBrands.includes(item.id)}
                      onCheckedChange={() =>
                        toggleSelection(item.id, setSelectedBrands)
                      }
                    />
                    <FieldLabel htmlFor={`brand-${item.id}`}>
                      {item.title}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Features */}
        <Accordion
          type="single"
          collapsible
          defaultValue="features"
          className="border-t border-gray-400"
        >
          <AccordionItem value="features">
            <AccordionTrigger>Features</AccordionTrigger>

            <AccordionContent>
              <FieldGroup className="flex flex-col gap-2 px-2 py-1">
                {category.map((item, idx) => (
                  <Field key={`${item.title}-${idx}`} orientation="horizontal">
                    <Checkbox id={`feature-${idx}`} name={item.title} />
                    <FieldLabel htmlFor={`feature-${idx}`}>
                      {item.title}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Price Range */}
        <Accordion
          type="single"
          collapsible
          defaultValue="range"
          className="border-t border-gray-400"
        >
          <AccordionItem value="range">
            <AccordionTrigger>Price Range</AccordionTrigger>

            <AccordionContent>
              <div className="px-1 grid grid-cols-2 gap-2 py-3">
                <Field>
                  <FieldLabel htmlFor="min-price">Min Price</FieldLabel>
                  <Input id="min-price" type="number" placeholder="0" />
                </Field>

                <Field>
                  <FieldLabel htmlFor="max-price">Max Price</FieldLabel>
                  <Input id="max-price" type="number" placeholder="100" />
                </Field>

                <Button className="col-span-2">Apply</Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Condition */}
        <Accordion
          type="single"
          collapsible
          defaultValue="condition"
          className="border-t border-gray-400"
        >
          <AccordionItem value="condition">
            <AccordionTrigger>Condition</AccordionTrigger>

            <AccordionContent>
              <RadioGroup className="flex flex-col gap-2 px-2 py-1">
                {category.map((item, idx) => (
                  <div key={`condition-${idx}`} className="flex items-center gap-3">
                    <RadioGroupItem
                      value={item.title}
                      id={`condition-${idx}`}
                    />
                    <Label htmlFor={`condition-${idx}`}>{item.title}</Label>
                  </div>
                ))}
              </RadioGroup>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Rating */}
        <Accordion
          type="single"
          collapsible
          defaultValue="rating"
          className="border-t border-gray-400"
        >
          <AccordionItem value="rating">
            <AccordionTrigger>Rating</AccordionTrigger>

            <AccordionContent>
              <FieldGroup className="flex flex-col gap-2 px-2 py-1">
                {category.map((item, idx) => (
                  <Field key={`${item.title}-${idx}`} orientation="horizontal">
                    <Checkbox id={`rating-${idx}`} name={item.title} />
                    <FieldLabel htmlFor={`rating-${idx}`}>
                      {item.title}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        <Products
          products={filteredProducts}
          filterChips={filterChips}
          onClearFilters={clearFilters}
        />
      </div>
    </div>
  );
}
