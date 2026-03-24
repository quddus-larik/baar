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
import { Badge } from "@/components/ui/badge";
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
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { X } from "lucide-react";

const initialProducts = [
  {
    id: 1,
    category: "Mobile accessory",
    brand: "Canon Cmera",
    model: "EOS 2000, Black 10x zoom",
    price: 998.0,
    originalPrice: 1128.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
    imageUrl: "",
  },
  {
    id: 2,
    category: "Mobile accessory",
    brand: "GoPro",
    model: "HERO6 4K Action Camera - Black",
    price: 998.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit",
    imageUrl: "",
  },
  {
    id: 3,
    category: "Mobile accessory",
    brand: "GoPro",
    model: "HERO6 4K Action Camera - Black",
    price: 998.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit",
    imageUrl: "",
  },
  {
    id: 4,
    category: "Mobile accessory",
    brand: "GoPro",
    model: "HERO6 4K Action Camera - Black",
    price: 998.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit",
    imageUrl: "",
  },
  {
    id: 5,
    category: "Mobile accessory",
    brand: "GoPro",
    model: "HERO6 4K Action Camera - Black",
    price: 998.0,
    originalPrice: 1128.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit",
    imageUrl: "",
  },
  {
    id: 6,
    category: "Mobile accessory",
    brand: "GoPro",
    model: "HERO6 4K Action Camera - Black",
    price: 998.0,
    rating: 7.5,
    orders: 154,
    freeShipping: true,
    description:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit",
    imageUrl: "",
  },
];

function Products() {
  const [isGrid, setIsGrid] = useState(false);

  const handleChangeLayout = (layout) => {
    setIsGrid(layout);
  };

  return (
    <div className="space-y-3">
      <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-2 rounded-xs mt-3">
        <CardContent>
          <span>
            {initialProducts.length.toLocaleString()} items in Mobile accessory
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

      <div className="w-full flex gap-2 items-center">
        {[1, 1, 1, 1, 1].map((itm, idx) => (
          <div
            key={`rating-${idx}`}
            className="flex items-center justify-between gap-4 py-2 px-2 border rounded-xs text-gray-700 text-xs"
          >
            3 star
            <button className="text-gray-500 hover:text-gray-700 cursor-pointer">
              <X className="size-4" />
            </button>
          </div>
        ))}
        <Button variant="link" className="text-blue-600 text-sm">
          Clear all filter
        </Button>
      </div>

      <div
        className={`grid ${isGrid ? "grid-cols-3" : "grid-cols-1"} gap-6 mb-8`}
      >
        {initialProducts.map((product) => (
          <Card
            key={product.id}
            className={`grid ${isGrid ? "grid-rows-1" : "grid-cols-3"} gap-6 p-4 rounded-xs`}
          >
            <CardContent className="p-0">
              <div className="flex items-center justify-center border border-gray-100 h-52 rounded-xs">
                <Package className="h-12 w-12 text-gray-300" />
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
                <Button
                  variant="link"
                  className="self-start p-0 text-indigo-500"
                >
                  View details
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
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
                {category.map((item, idx) => (
                  <Link key={`${item.title}-${idx}`} href="/">
                    <Button
                      variant="ghost"
                      className="w-full justify-start font-light"
                    >
                      {item.title}
                    </Button>
                  </Link>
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
                {category.map((item, idx) => (
                  <Field key={`${item.title}-${idx}`} orientation="horizontal">
                    <Checkbox id={`brand-${idx}`} name={item.title} />
                    <FieldLabel htmlFor={`brand-${idx}`}>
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
                <Slider
                  defaultValue={[10, 30]}
                  max={100}
                  className="col-span-2"
                />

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
        <Products />
      </div>
    </div>
  );
}
