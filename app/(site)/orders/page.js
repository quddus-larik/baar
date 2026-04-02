"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const initialState = {
  loading: true,
  error: "",
  user: null,
  orders: [],
};

export default function OrdersPage() {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: "" }));

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) {
        setState({ ...initialState, loading: false, error: authError.message });
        return;
      }

      const user = authData?.user ?? null;
      if (!user) {
        setState({ ...initialState, loading: false });
        return;
      }

      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select(
          "id,total,status,created_at,address,phone,order_items(id,qty,price,products(name,images))"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (ordersError) {
        setState({
          loading: false,
          error: ordersError.message,
          user,
          orders: [],
        });
        return;
      }

      setState({ loading: false, error: "", user, orders: orders || [] });
    };

    load();
  }, []);

  if (state.loading) {
    return (
      <div className="px-6 py-12 flex justify-center">
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Orders</CardTitle>
            <CardDescription>Loading your orders...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!state.user) {
    return (
      <div className="px-6 py-12 flex justify-center">
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>Orders</CardTitle>
            <CardDescription>You are not signed in.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-6 py-12 flex justify-center">
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <CardTitle>Your Orders</CardTitle>
          <CardDescription>Recent purchases and details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}
          {!state.orders.length ? (
            <p className="text-sm text-muted-foreground">You have no orders yet.</p>
          ) : null}
          {state.orders.map((order) => (
            <div key={order.id} className="rounded-md border p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <div className="text-muted-foreground">Order ID</div>
                  <div className="font-medium">{order.id}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Status</div>
                  <div className="font-medium">{order.status}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Total</div>
                  <div className="font-medium">${Number(order.total).toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Placed</div>
                  <div className="font-medium">
                    {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                  </div>
                </div>
              </div>
              <div className="text-sm">
                <div className="text-muted-foreground">Delivery</div>
                <div className="font-medium">{order.address}</div>
                <div className="font-medium">{order.phone}</div>
              </div>
              <Separator />
              <div className="space-y-3">
                {order.order_items?.map((item) => {
                  const product = item.products;
                  const image =
                    product?.images && Array.isArray(product.images)
                      ? product.images[0]
                      : null;
                  return (
                    <div key={item.id} className="flex items-center gap-4 text-sm">
                      <div className="h-12 w-12 rounded-md border bg-muted flex items-center justify-center overflow-hidden">
                        {image ? (
                          <img src={image} alt={product?.name || "Product"} className="h-full w-full object-cover" />
                        ) : (
                          "IMG"
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{product?.name || "Product"}</div>
                        <div className="text-muted-foreground">
                          Qty: {item.qty} · ${Number(item.price).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
