"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ButtonGroup } from "@/components/ui/button-group";
import { Minus } from "lucide-react";
import { Plus } from "lucide-react";
import { Lock } from "lucide-react";
import { MessageSquareCheck } from "lucide-react";
import { Truck } from "lucide-react";

const cartItems = [
  { id: 1, title: "Product title goes here", price: 78.99, qty: 9 },
  { id: 2, title: "Product title goes here", price: 39.0, qty: 3 },
  { id: 3, title: "Product title goes here", price: 170.5, qty: 1 },
];

const savedItems = new Array(4).fill(null);

export default function CartPage() {
  return (
    <div className="w-full min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        <div className="w-full">
          <h2 className="text-xl font-semibold">My Cart (3)</h2>
        </div>

        {/* Top Section */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Cart Items */}
          <Card className="flex-1 rounded-xs p-4">
            <CardContent className="px-1 flex flex-col gap-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex flex-col">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                    {/* Left Section */}
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <div className="w-24 h-24 rounded-lg border flex items-center justify-center bg-muted shrink-0">
                        LOGO
                      </div>

                      {/* Product Info */}
                      <div className="flex flex-col gap-2">
                        <p className="font-medium">{item.title}</p>

                        <p className="text-sm text-muted-foreground">
                          Size: medium, Color: blue, Material: plastic
                        </p>

                        <p className="text-sm text-muted-foreground">
                          Seller: Store Name
                        </p>

                        <div className="flex gap-3 mt-2">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => saveForLater(item.id)}
                          >
                            Save for later
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Right Section */}
                    <div className="flex md:flex-col items-end justify-between md:justify-start gap-3">
                      <p className="font-semibold text-lg">
                        ${item.price.toFixed(2)}
                      </p>

                      <ButtonGroup>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          onClick={() =>
                            updateQty(item.id, Math.max(1, item.qty - 1))
                          }
                        >
                          <Minus />
                        </Button>

                        <Button variant="outline" size="icon-sm">
                          {item.qty}
                        </Button>

                        <Button
                          variant="outline"
                          size="icon-sm"
                          onClick={() => updateQty(item.id, item.qty + 1)}
                        >
                          <Plus />
                        </Button>
                      </ButtonGroup>
                    </div>
                  </div>

                  <Separator />
                </div>
              ))}

              <div className="flex justify-between">
                <Button variant="outline">← Back to shop</Button>
                <Button variant="ghost">Remove all</Button>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="w-full lg:w-[360px] h-fit rounded-xs">
            <CardContent className="p-6 flex flex-col gap-5">
              <div>
                <p className="font-medium mb-2">Have a coupon?</p>
                <div className="flex gap-2">
                  <ButtonGroup className="w-full">
                    <Input placeholder="Add coupon" />
                    <Button>Apply</Button>
                  </ButtonGroup>
                </div>
              </div>

              <Separator />

              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>$1403.97</span>
                </div>
                <div className="flex justify-between text-red-500">
                  <span>Discount:</span>
                  <span>- $60.00</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Tax:</span>
                  <span>+ $14.00</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>$1357.97</span>
              </div>

              <Button className="w-full bg-green-600 hover:bg-green-700">
                Checkout
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Services Bages */}
        <div className="h-auto grid grid-cols-1 grid-rows-3 gap-4 md:grid-cols-3 md:grid-rows-1 w-full md:max-w-[856px]">
          <div className="flex items-center justify-between gap-2">
            <div className="bg-gray-300 p-3 rounded-full">
              <Lock className="text-gray-500" />
            </div>
            <div className="flex flex-col flex-1">
              <span>Secure Payment</span>
              <span className="text-sm text-muted-foreground">
                have you Ever Finally Just
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="bg-gray-300 p-3 rounded-full">
              <MessageSquareCheck className="text-gray-500" />
            </div>
            <div className="flex flex-col flex-1">
              <span>Customer support</span>
              <span className="text-sm text-muted-foreground">
                have you Ever Finally Just
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="bg-gray-300 p-3 rounded-full">
              <Truck className="text-gray-500" />
            </div>
            <div className="flex flex-col flex-1">
              <span>Free delivery</span>
              <span className="text-sm text-muted-foreground">
                have you Ever Finally Just
              </span>
            </div>
          </div>
        </div>
        {/* Saved For Later */}
        <Card className="rounded-xs">
          <CardContent className="p-6 flex flex-col gap-6">
            <h3 className="text-lg font-semibold">Saved for later</h3>

            <div className="flex flex-wrap gap-6">
              {savedItems.map((_, i) => (
                <div
                  key={i}
                  className="w-[220px] border rounded-xs p-4 flex flex-col gap-4"
                >
                  <div className="w-full h-40 rounded-xs border bg-muted flex items-center justify-center">
                    LOGO
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="font-semibold">$99.50</p>
                    <p className="text-sm text-muted-foreground">
                      Product name goes here
                    </p>
                  </div>

                  <Button variant="outline" size="sm">
                    Move to cart
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
