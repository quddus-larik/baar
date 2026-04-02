"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const STATUSES = ["placed", "pending", "shipped", "delivered", "cancelled"];

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    let query = supabase
      .from("orders")
      .select(
        "id,user_id,total,status,address,phone,created_at,order_items(id,qty,price,products(name,images))"
      )
      .order("created_at", { ascending: false });

    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }

    if (search.trim()) {
      query = query.or(`address.ilike.%${search}%,phone.ilike.%${search}%`);
    }

    const { data, error: ordersError } = await query;
    if (ordersError) {
      setError(ordersError.message);
      setLoading(false);
      return;
    }

    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const term = search.trim().toLowerCase();
    return orders.filter((order) =>
      [order.id, order.address, order.phone, order.status]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [orders, search]);

  const handleUpdate = async (orderId, next) => {
    const { error: updateError } = await supabase
      .from("orders")
      .update(next)
      .eq("id", orderId);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, ...next } : order))
    );
    setEditing(null);
  };

  const handleDelete = async (orderId) => {
    const { error: deleteError } = await supabase
      .from("orders")
      .delete()
      .eq("id", orderId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full px-6 pb-6 flex items-center justify-center">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full px-6 pb-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
          <CardDescription>Manage order statuses and details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex-1">
              <Input
                placeholder="Search by address, phone, or order id..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-56">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadOrders}>
              Refresh
            </Button>
          </div>

          {!filteredOrders.length ? (
            <p className="text-sm text-muted-foreground">No orders found.</p>
          ) : null}

          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isEditing = editing === order.id;
              return (
                <div key={order.id} className="border rounded-md p-4 space-y-4">
                  <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1 text-sm">
                      <div>
                        <span className="text-muted-foreground">Order ID:</span>{" "}
                        <span className="font-medium">{order.id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Placed:</span>{" "}
                        <span className="font-medium">{formatDate(order.created_at)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total:</span>{" "}
                        <span className="font-medium">${Number(order.total).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">User:</span>{" "}
                        <span className="font-medium">{order.user_id}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 lg:items-end">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Status:</span>{" "}
                        <span className="font-medium">{order.status}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(isEditing ? null : order.id)}
                        >
                          {isEditing ? "Cancel" : "Edit"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(order.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="text-muted-foreground">Delivery</div>
                    <div className="font-medium">{order.address}</div>
                    <div className="font-medium">{order.phone}</div>
                  </div>

                  {isEditing ? (
                    <div className="grid gap-3 lg:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs text-muted-foreground">Status</label>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleUpdate(order.id, { status: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-muted-foreground">Update delivery</label>
                        <Input
                          defaultValue={order.address}
                          onBlur={(event) =>
                            handleUpdate(order.id, { address: event.target.value })
                          }
                        />
                        <Input
                          defaultValue={order.phone}
                          onBlur={(event) =>
                            handleUpdate(order.id, { phone: event.target.value })
                          }
                        />
                      </div>
                    </div>
                  ) : null}

                  {order.order_items?.length ? (
                    <>
                      <Separator />
                      <div className="space-y-3">
                        {order.order_items.map((item) => {
                          const product = item.products;
                          const image =
                            product?.images && Array.isArray(product.images)
                              ? product.images[0]
                              : null;
                          return (
                            <div key={item.id} className="flex items-center gap-4 text-sm">
                              <div className="h-12 w-12 rounded-md border bg-muted flex items-center justify-center overflow-hidden">
                                {image ? (
                                  <img
                                    src={image}
                                    alt={product?.name || "Product"}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  "IMG"
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">
                                  {product?.name || "Product"}
                                </div>
                                <div className="text-muted-foreground">
                                  Qty: {item.qty} · ${Number(item.price).toFixed(2)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
