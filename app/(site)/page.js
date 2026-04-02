"use client"

import Image from "next/image";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase/client";
import { Shirt } from "lucide-react";

function getPrimaryPrice(prices) {
  if (!prices) return 0;
  if (Array.isArray(prices)) {
    const first = prices.find((item) => item && item.price !== undefined);
    return Number(first?.price || 0);
  }
  if (typeof prices === "object") {
    return Number(prices.price || 0);
  }
  if (typeof prices === "number") return Number(prices);
  return 0;
}

function getDiscountPercent(prices) {
  if (!prices) return 0;
  if (Array.isArray(prices)) {
    const first = prices.find((item) => item && item.discount !== undefined);
    return Number(first?.discount || 0);
  }
  if (typeof prices === "object") {
    return Number(prices.discount || 0);
  }
  return 0;
}

function getDiscountLabel(prices) {
  const discount = getDiscountPercent(prices);
  const normalized = Math.min(100, Math.max(0, Math.round(discount)));
  return `-${normalized}%`;
}

function StartSection({ categories }) {
  const data = categories.map((item) => item.name);
  return (
    <Card className="p-1 rounded-xs">
      <CardContent className="p-1 *:rounded-xs grid grid-rows-1 grid-cols-6 gap-3">
        <div className="*:w-full *:justify-start gap-2 grid-cols-1">
          {data.map((itm, idx) => (
            <Button key={`${itm.toLowerCase().replace(/\s+/g, "-")}-${idx}`} variant="ghost">
              {itm}
            </Button>
          ))}
        </div>
        <div className="bg-gray-500 col-span-4 bg-[url('/covers/main-cover.png')] bg-no-repeat bg-cover bg-center py-12 px-8">
          <h1 className="text-2xl">Latest trending</h1>
          <p className="text-3xl font-bold">Electronic items</p>
          <Button className="px-8 mt-4" variant="secondary">Learn More</Button>
        </div>
        <div className="grid grid-cols-1 grid-rows-3 gap-2 *:rounded-xs">
          <div className="flex flex-col justify-start gap-2">
            <div className="flex flex-row gap-1 items-center">
              <User />
              <div>
                <span>Hi, User</span>
                <span>let's get started</span>
              </div>
            </div>
            <Button>Join Now</Button>
            <Button variant="outline">Login</Button>
          </div>
          <div className="bg-orange-500 text-lg py-3 px-2">
            Get US $10 off with a new supplier
          </div>
          <div className="bg-cyan-500 text-lg py-3 px-2">
            Send quotes with supplier preferences
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


function DealsGrid({ items }) {
  return (
    <section className="grid grid-cols-7 grid-rows-1 h-52 gap-0 *:rounded-none">
      <Card className=" col-span-2 p-1 *:text-lg">
        <CardContent className="p-1">

          <h1 className="font-bold text-xl">Deals and offers</h1>
          <span className="text-muted-foreground text-lg">Hygiene equipments</span>
          <div>
            {/* time left component */}
          </div>
        </CardContent>
      </Card>
      {items.map((itm, idx) => (
        <Card
          key={`${itm.title}-${idx}`}
          className="flex flex-col items-center p-0 gap-3"
        >
          <div className=" w-full p-3 grid place-content-center">
            {itm.image ? (
              <img
                src={itm.image}
                alt={itm.title}
                className="h-24"
              />
            ) : null}
          </div>
          <span>{itm.title}</span>
          {itm.discountPercent > 0 ? (
            <Badge variant="destructive">{itm.discount}</Badge>
          ) : null}
        </Card>
      ))}
    </section>
  );
}

function DealsGridHomes({ items }) {
  return (
    <section className="grid h-72 grid-cols-6 grid-rows-2 gap-0">

      {/* Left Promo Banner */}
      <Card className="col-span-2 row-span-2 rounded-none p-0">
        <CardContent className="h-full flex flex-col justify-center gap-6 bg-[#efe6d6]">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold leading-snug">
              Home and<br />outdoor
            </h2>
            <Button className="bg-white text-black hover:bg-gray-100 w-fit">
              Source now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Product Grid */}
      {items.map((itm, idx) => (
        <Card
          key={idx}
          className="rounded-none border-l border-t flex flex-col justify-between p-2"
        >
          <CardContent className="p-0 flex flex-col gap-3">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">{itm.title}</h3>
              <p className="text-muted-foreground text-sm">
                From USD <br /> {itm.price ?? "230"}
              </p>
            </div>

            {/* Product Image */}
            <div className="flex justify-end">
              <div className="h-16 w-16 bg-gray-300 rounded-md overflow-hidden">
                {itm.image ? (
                  <img
                    src={itm.image}
                    alt={itm.title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function DealsGridElectronics({ items }) {
  return (
    <section className="grid h-72 grid-cols-6 grid-rows-2 gap-0">

      {/* Left Promo Banner */}
      <Card className="col-span-2 row-span-2 rounded-none p-0">
        <CardContent className="h-full flex flex-col justify-center gap-6 bg-[#d6e8ef]">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold leading-snug">
              Consumer <br />electronics & <br /> gadgets
            </h2>
            <Button className="bg-white text-black hover:bg-gray-100 w-fit">
              Source now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Product Grid */}
      {items.map((itm, idx) => (
        <Card
          key={idx}
          className="rounded-none border-l border-t flex flex-col justify-between p-2"
        >
          <CardContent className="p-0 flex flex-col gap-3">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">{itm.title}</h3>
              <p className="text-muted-foreground text-sm">
                From USD <br /> {itm.price ?? "230"}
              </p>
            </div>

            {/* Product Image */}
            <div className="flex justify-end">
              <div className="h-16 w-16 bg-gray-300 rounded-md overflow-hidden">
                {itm.image ? (
                  <img
                    src={itm.image}
                    alt={itm.title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function RecommendedItems() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      const { data: products, error: err } = await supabase.from("products").select("id, images, prices, name").limit(10);
      if (err) {
        setError(err);
      } else {
        setData(products || []);
      }
    };
    load();
  }, []);

  if (error) {
    return <>error loading</>
  }
  return (
    <section>
      <h1>Recommended Items</h1>
      <div className="grid grid-cols-5 grid-rows-2">
        {
          data.map((itm) => (
            <Card key={itm.id}>
              <CardContent>
                <div className="w-full">
                  <img className="h-20" src={itm.images[0]} alt={itm.name} />
                </div>
                <span>{itm.prices[0]?.price}</span>
                <span>{itm.name}</span>
              </CardContent>
            </Card>
          ))
        }
      </div>
    </section>
  )
}

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [dealItems, setDealItems] = useState([]);
  const [homeItems, setHomeItems] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data: categoryData } = await supabase
        .from("categories")
        .select("id,name,slug")
        .order("created_at", { ascending: true })
        .limit(8);

      setCategories(categoryData || []);

      const { data: products } = await supabase
        .from("products")
        .select("id,name,prices,images")
        .order("created_at", { ascending: false })
        .limit(8);

      const normalized = (products || []).map((item) => ({
        id: item.id,
        title: item.name || "Product",
        price: getPrimaryPrice(item.prices),
        discountPercent: getDiscountPercent(item.prices),
        discount: getDiscountLabel(item.prices),
        image: Array.isArray(item.images) ? item.images[0] : null,
      }));

      setDealItems(normalized.slice(0, 5));
      setHomeItems(normalized.slice(0, 8));
    };

    load();
  }, []);

  return (
    <div className="py-2 px-20 space-y-2 rounded-xs">
      <StartSection categories={categories} />
      <DealsGrid items={dealItems} />
      <DealsGridHomes items={homeItems} />
      <DealsGridElectronics items={homeItems} />
      <RecommendedItems />
    </div>
  );
}
