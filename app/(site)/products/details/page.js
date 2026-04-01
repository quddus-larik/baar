"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  MessageCircle,
  ShoppingBag,
  CheckCircle2,
  Globe,
  Heart,
  Shirt,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { ShoppingBasket } from "lucide-react";
import { addToCart } from "@/lib/cart-cookie";

function PriceTier({ price, qty, priceClassName }) {
  return (
    <div className="flex-1 text-center">
      <p className={`text-lg font-bold ${priceClassName ?? "text-red-500"}`}>{price}</p>
      <p className="text-xs text-muted-foreground">{qty}</p>
    </div>
  );
}

function normalizePrices(prices) {
  if (!prices) return [];
  if (Array.isArray(prices)) {
    return prices
      .filter((item) => item && (item.price !== undefined || item.pcs))
      .map((item) => ({ price: item.price, pcs: item.pcs }));
  }
  if (typeof prices === "object") {
    return [{ price: prices.price, pcs: prices.pcs }];
  }
  if (typeof prices === "number") {
    return [{ price: prices, pcs: "" }];
  }
  return [];
}

function ProductDetailsContent() {
  const searchQueries = useSearchParams();
  const id = searchQueries.get("i");
  const [product, setProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, description_mdx, prices, sold, stocks, images, features, details")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Fetch error:", error);
        return;
      }

      setProduct(data);
    };

    fetchProduct();
  }, [id]);
  useEffect(() => {
    setActiveImageIndex(0);
  }, [product?.id]);

  const priceTiers = normalizePrices(product?.prices);
  const displayTiers = priceTiers.length
    ? priceTiers.slice(0, 3)
    : [
        { price: 98, pcs: "50–100 pcs" },
        { price: 90, pcs: "100–700 pcs" },
        { price: 78, pcs: "700+ pcs" },
      ];
  const imageList = Array.isArray(product?.images) ? product.images : [];
  const mainImage = imageList[activeImageIndex] ?? imageList[0] ?? null;
  const thumbnails = imageList.slice(1);
  const featureList = Array.isArray(product?.details?.features) && product.details.features.length
    ? product.details.features
    : [
        "Premium breathable fabric",
        "Comfort stretch fit",
        "Machine washable",
        "Long-lasting color",
      ];
  const primaryPrice = priceTiers.length
    ? Number(priceTiers[0]?.price || 0)
    : 0;

  const handleAddToCart = () => {
    if (!product?.id) return;
    const maxQty =
      typeof product?.stocks === "number" && Number.isFinite(product.stocks)
        ? Math.max(0, Math.floor(product.stocks))
        : null;
    if (maxQty !== null && maxQty <= 0) return;
    addToCart({
      id: product.id,
      qty: 1,
      maxQty,
    });
    setAddedToCart(true);
    window.setTimeout(() => setAddedToCart(false), 1500);
  };

  return (
    <div className="bg-muted/40 min-h-screen py-6 px-4 md:py-8 md:px-20">
      <div className="mx-auto space-y-4 md:space-y-3">
        {/* TOP SECTION */}
        <div className="w-full grid grid-cols-1">
          <Card className="w-full flex flex-col md:flex-row gap-4 rounded-xs p-2">
            {/* IMAGES */}
            <div className="rounded-xs md:flex-[2] p-1">
              <div className="p-1 space-y-4">
                <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={product?.name || "Product image"}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <Shirt className="w-32 h-32 text-muted-foreground" />
                  )}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory">
                  {thumbnails.length
                    ? thumbnails.map((src, i) => {
                        const imgIndex = i + 1;
                        return (
                          <button
                            key={src || i}
                            type="button"
                            onClick={() => setActiveImageIndex(imgIndex)}
                            className="aspect-square rounded-md bg-muted flex items-center justify-center min-w-[72px] snap-start overflow-hidden"
                          >
                            <img
                              src={src}
                              alt={`${product?.name || "Product"} ${imgIndex + 1}`}
                              className="h-24 w-24 object-cover rounded-md"
                            />
                          </button>
                        );
                      })
                    : Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-md bg-muted flex items-center justify-center min-w-[72px] snap-start"
                        >
                          <Shirt className="w-6 h-6 text-muted-foreground" />
                        </div>
                      ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 md:flex-3">
              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 w-fit mt-2">
                { product?.stocks > 0 ? (<CheckCircle2 className="w-4 h-4 mr-1" />) : (<CheckCircle2 className="w-4 h-4 mr-1" />) }
                { product?.stocks > 0 ? "In stock" : "Out of stock"}
              </Badge>

              <h1 className="text-2xl font-semibold leading-snug">
                {product?.name || "Mens Long Sleeve T-shirt Cotton Base Layer Slim Muscle"}
              </h1>

              {/* RATING */}
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                  <Star className="w-4 h-4 fill-muted text-muted" />
                  <span className="ml-1 font-semibold text-foreground">
                    9.3
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" /> 32 reviews
                </div>
                <div className="flex items-center gap-1">
                  <ShoppingBag className="w-4 h-4" /> {product?.sold ?? 154} sold
                </div>
              </div>

              {/* PRICE TIERS */}
              <div className="rounded-xs border-orange-400 bg-orange-50">
                <CardContent className="p-4 flex items-center gap-4">
                  {displayTiers.map((tier, index) => (
                    <React.Fragment key={`${tier.price}-${tier.pcs}-${index}`}>
                      <PriceTier
                        price={`$${Number(tier.price || 0).toFixed(2)}`}
                        qty={tier.pcs || ""}
                        priceClassName={index === 0 ? "text-red-500" : "text-black"}
                      />
                      {index < displayTiers.length - 1 && (
                        <div className="h-10 w-px bg-border" />
                      )}
                    </React.Fragment>
                  ))}
                </CardContent>
              </div>

              {/* SPECS */}
              <div >
                <div className="p-4 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-y-2 text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">Negotiable</span>
                  
                  <Separator />
                  <Separator />

                  <span className="text-muted-foreground">Type</span>
                  <span>{product?.details?.type}</span>

                  <span className="text-muted-foreground">Material</span>
                  <span>{product?.details?.material}</span>

                  <span className="text-muted-foreground">Design</span>
                  <span>{product?.details?.design}</span>

                  <Separator />
                  <Separator />

                  <span className="text-muted-foreground">Customization</span>
                  <span>{product?.details?.customization}</span>

                  <span className="text-muted-foreground">Protection</span>
                  <span>{product?.details?.protection}</span>

                  <span className="text-muted-foreground">Warranty</span>
                  <span>{product?.details?.warranty} years</span>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={!product?.id || (product?.stocks ?? 0) <= 0}
                >
                  <ShoppingBasket />
                  {addedToCart ? "Added" : "Add to cart"}
                </Button>
              </div>
            </div>
            {/* SUPPLIER CARD */}
            <Card className="rounded-xs md:w-[260px]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Supplier</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="font-semibold">Guanjoi Trading LLC</div>

                <div className="space-y-2 text-muted-foreground">
                  <div className="flex items-center gap-2"><img src="/flags/DE@2x.png" className="h-4" /> Germany, Berlin</div>
                  <div className="flex items-center gap-2"><ShieldCheck className="size-4"/> Verified Seller</div>
                  <div className="flex items-center gap-2"><Globe className="size-4" /> Worldwide shipping</div>
                </div>

                <Button className="w-full">Send inquiry</Button>
                <Button variant="outline" className="w-full">
                  Seller profile
                </Button>

              </CardContent>
                <div className="flex justify-center pt-2">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Heart className="w-4 h-4" /> Save for later
                  </Button>
                </div>
            </Card>
          </Card>
        </div>

        {/* TABS + SIDE LIST */}
        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          <Card className="rounded-xs">
            <CardContent className="p-2 md:p-6">
              <Tabs defaultValue="description">
                <TabsList
                  variant="line"
                  className="w-full flex overflow-x-auto gap-2"
                >
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                  <TabsTrigger value="shipping">Shipping</TabsTrigger>
                  <TabsTrigger value="seller">About seller</TabsTrigger>
                </TabsList>

                <TabsContent
                  value="description"
                  className="pt-6 space-y-6 text-sm text-muted-foreground leading-relaxed"
                >
                  <p>
                    {product?.description_mdx ||
                      "High-quality cotton base layer designed for comfort and durability. Slim muscle fit suitable for casual and sports wear."}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border rounded-lg p-4 bg-muted/40">
                    <div>Model: #8786867</div>
                    <div>Style: Classic</div>
                    <div>Certificate: ISO-898921212</div>
                    <div>Size: 34×450×19mm</div>
                    <div>Memory: 36GB RAM</div>
                  </div>

                  <ul className="space-y-2">
                    {featureList.map((f, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* YOU MAY LIKE */}
          <Card className="rounded-xs">
            <CardHeader>
              <CardTitle className="text-base">You may like</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-16 h-16 bg-muted rounded-md" />
                  <div className="text-sm">
                    <p className="line-clamp-2">
                      Men Blazer Sets Elegant Formal Wear
                    </p>
                    <p className="text-muted-foreground">$7.00 – $99.50</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* RELATED PRODUCTS */}
        <Card className="rounded-xs">
          <CardHeader>
            <CardTitle>Related products</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="aspect-square bg-muted rounded-md" />
                <p className="text-sm">Xiaomi Redmi 8 Original</p>
                <p className="text-sm text-muted-foreground">$32–$40</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* DISCOUNT BANNER */}
        <div className="rounded-xl bg-linear-to-r from-blue-600 to-blue-500 p-6 md:p-8 text-white flex flex-col md:flex-row md:justify-between md:items-center gap-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              Super discount on orders over $100
            </h2>
            <p className="text-white/80 text-sm">
              Save more when purchasing wholesale quantities
            </p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600">
            Shop now
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="bg-muted/40 min-h-screen py-6 px-4 md:py-8 md:px-20">
          <div className="mx-auto space-y-4 md:space-y-3">
            <Card className="w-full rounded-xs p-6">
              <CardContent className="text-sm text-muted-foreground">
                Loading product...
              </CardContent>
            </Card>
          </div>
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
