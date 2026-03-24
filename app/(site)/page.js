"use client"

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function StartSection() {
  const data = [
    "Automobiles",
    "clothes and wear",
    "Home interiors",
    "Tools, equipments",
    "Sports and outdoor",
    "Animal and pets",
    "Machinery tools",
    "More category",
  ];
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


function DealsGrid() {
  const items = [
    { title: "Smart watches", discount: "-25%" },
    { title: "Laptops", discount: "-15%" },
    { title: "GoPro cameras", discount: "-40%" },
    { title: "Headphones", discount: "-25%" },
    { title: "Canon cameras", discount: "-25%" },
  ];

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
      {
        items.map((itm, idx) =>
        (
          <Card className="flex flex-col items-center p-0 gap-3">
            <div className="h-28 bg-gray-500 w-full" />
            <span>{itm.title}</span>
            <Badge variant="destructive">{itm.discount}</Badge>
          </Card>
        ))
      }
    </section>
  );
}

function DealsGridHomes() {
  const items = [
    { title: "Smart watches", discount: "-25%" },
    { title: "Laptops", discount: "-15%" },
    { title: "GoPro cameras", discount: "-40%" },
    { title: "Headphones", discount: "-25%" },
    { title: "Canon cameras", discount: "-25%" },
    { title: "Smart watches", discount: "-25%" },
    { title: "Laptops", discount: "-15%" },
    { title: "GoPro cameras", discount: "-40%" }
  ];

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
                From USD <br/> {itm.price ?? "230"}
              </p>
            </div>

            {/* Product Image */}
            <div className="flex justify-end">
              <div className="h-16 w-16 bg-gray-300 rounded-md" />
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

export default function Home() {
  return (
    <div className="py-2 px-20 space-y-2 rounded-xs">
      <StartSection />
      <DealsGrid />
      <DealsGridHomes />
    </div>
  );
}
