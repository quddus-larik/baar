"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
import { supabase } from "@/lib/supabase/client";
import {
  clearCart,
  getCartItems,
  setCartItems,
  removeFromCart,
  updateCartQty,
} from "@/lib/cart-cookie";

const savedItems = new Array(4).fill(null);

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

function clampPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export default function CartPage() {
  const router = useRouter();
  const [cartEntries, setCartEntries] = useState([]);
  const [productMap, setProductMap] = useState({});
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [checkoutState, setCheckoutState] = useState({
    loading: false,
    error: "",
    success: "",
  });

  useEffect(() => {
    const entries = getCartItems();
    setCartEntries(entries);
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      if (!cartEntries.length) {
        setProductMap({});
        return;
      }
      const ids = cartEntries.map((entry) => entry.id);
      const { data, error } = await supabase
        .from("products")
        .select("id, name, images, prices, stocks")
        .in("id", ids);

      if (error) {
        console.error("Failed to load cart products:", error);
        return;
      }

      const nextMap = (data || []).reduce((acc, item) => {
        const image = Array.isArray(item.images) ? item.images[0] : null;
        acc[item.id] = {
          title: item.name || "Product",
          image,
          price: getPrimaryPrice(item.prices),
          discountPercent: clampPercent(getDiscountPercent(item.prices)),
          maxQty:
            typeof item.stocks === "number" && Number.isFinite(item.stocks)
              ? Math.max(0, Math.floor(item.stocks))
              : null,
        };
        return acc;
      }, {});
      setProductMap(nextMap);
    };

    loadProducts();
  }, [cartEntries]);

  const cartItems = useMemo(() => {
    return cartEntries.map((entry) => ({
      ...entry,
      title: productMap[entry.id]?.title || entry.title || "Product",
      image: productMap[entry.id]?.image || entry.image || null,
      price:
        productMap[entry.id]?.price ??
        (typeof entry.price === "number" ? entry.price : 0),
      discountPercent: clampPercent(
        productMap[entry.id]?.discountPercent ??
          (typeof entry.discount === "number" ? entry.discount : 0)
      ),
      maxQty: productMap[entry.id]?.maxQty ?? null,
    }));
  }, [cartEntries, productMap]);

  useEffect(() => {
    if (!cartEntries.length) return;
    const nextEntries = cartEntries.map((entry) => {
      const maxQty = productMap[entry.id]?.maxQty;
      if (typeof maxQty === "number") {
        return { ...entry, qty: Math.min(entry.qty, maxQty) };
      }
      return entry;
    });
    const changed = nextEntries.some(
      (entry, index) => entry.qty !== cartEntries[index].qty
    );
    if (changed) {
      setCartEntries(setCartItems(nextEntries));
    }
  }, [cartEntries, productMap]);

  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
      0
    );
  }, [cartItems]);
  const discount = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const percent = clampPercent(item.discountPercent);
      const lineTotal = Number(item.price || 0) * Number(item.qty || 0);
      return sum + lineTotal * (percent / 100);
    }, 0);
  }, [cartItems]);
  const tax = 0;
  const total = subtotal - discount + tax;

  const handleRemove = (id) => {
    setCartEntries(removeFromCart(id));
  };

  const handleSaveForLater = (id) => {
    setCartEntries(removeFromCart(id));
  };

  const handleUpdateQty = (id, qty) => {
    const maxQty = productMap[id]?.maxQty;
    const nextQty =
      typeof maxQty === "number" ? Math.min(qty, maxQty) : qty;
    setCartEntries(updateCartQty(id, nextQty));
  };

  const handleClearCart = () => {
    setCartEntries(clearCart());
  };

  const handleCheckout = async () => {
    if (checkoutState.loading) return;
    if (!cartItems.length) {
      setCheckoutState({
        loading: false,
        error: "Your cart is empty.",
        success: "",
      });
      return;
    }
    if (!address.trim() || !phone.trim()) {
      setCheckoutState({
        loading: false,
        error: "Please add your address and phone number.",
        success: "",
      });
      return;
    }

    setCheckoutState({ loading: true, error: "", success: "" });

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) {
      setCheckoutState({
        loading: false,
        error: "Please sign in to place an order.",
        success: "",
      });
      router.push("/sign-in");
      return;
    }

    const authUser = authData.user;
    const { error: userUpsertError } = await supabase
      .from("users")
      .upsert(
        {
          id: authUser.id,
          email: authUser.email,
          last_sign_in_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (userUpsertError) {
      setCheckoutState({
        loading: false,
        error: userUpsertError.message,
        success: "",
      });
      return;
    }

    const ids = cartItems.map((item) => item.id);
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, stocks, sold")
      .in("id", ids);

    if (productsError) {
      setCheckoutState({
        loading: false,
        error: productsError.message,
        success: "",
      });
      return;
    }

    const productLookup = (products || []).reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});

    const outOfStock = cartItems.find((item) => {
      const stock = productLookup[item.id]?.stocks ?? 0;
      return item.qty > stock;
    });

    if (outOfStock) {
      setCheckoutState({
        loading: false,
        error: "Some items are out of stock. Please update quantities.",
        success: "",
      });
      return;
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: authUser.id,
        total,
        status: "placed",
        address: address.trim(),
        phone: phone.trim(),
      })
      .select("id")
      .single();

    if (orderError) {
      setCheckoutState({
        loading: false,
        error: orderError.message,
        success: "",
      });
      return;
    }

    const orderItems = cartItems.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      qty: item.qty,
      price: item.price,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      setCheckoutState({
        loading: false,
        error: itemsError.message,
        success: "",
      });
      return;
    }

    for (const item of cartItems) {
      const current = productLookup[item.id];
      if (!current) continue;
      const nextStocks = Math.max(0, (current.stocks ?? 0) - item.qty);
      const nextSold = (current.sold ?? 0) + item.qty;
      await supabase
        .from("products")
        .update({ stocks: nextStocks, sold: nextSold })
        .eq("id", item.id);
    }

    setCartEntries(clearCart());
    setCheckoutState({
      loading: false,
      error: "",
      success: "Order placed successfully.",
    });
    router.push("/orders");
  };

  return (
    <div className="w-full min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        <div className="w-full">
          <h2 className="text-xl font-semibold">My Cart ({cartItems.length})</h2>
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
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover rounded-lg"
                          />
                        ) : (
                          "LOGO"
                        )}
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
                            onClick={() => handleRemove(item.id)}
                          >
                            Remove
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSaveForLater(item.id)}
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
                            handleUpdateQty(item.id, Math.max(1, item.qty - 1))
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
                          onClick={() => handleUpdateQty(item.id, item.qty + 1)}
                          disabled={
                            typeof item.maxQty === "number" &&
                            item.qty >= item.maxQty
                          }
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
                <Button variant="ghost" onClick={handleClearCart}>
                  Remove all
                </Button>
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
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-red-500">
                  <span>Discount:</span>
                  <span>- ${discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>Tax:</span>
                  <span>+ ${tax.toFixed(2)}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Input
                    placeholder="Delivery address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                  />
                  <Input
                    placeholder="Phone number"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
                <Button
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={handleCheckout}
                  disabled={checkoutState.loading}
                >
                  {checkoutState.loading ? "Processing..." : "Checkout"}
                </Button>
                {checkoutState.error ? (
                  <p className="text-sm text-destructive">
                    {checkoutState.error}
                  </p>
                ) : null}
                {checkoutState.success ? (
                  <p className="text-sm text-emerald-600">
                    {checkoutState.success}
                  </p>
                ) : null}
              </div>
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
