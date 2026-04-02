"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STATUSES = ["placed", "pending", "shipped", "delivered", "cancelled"];

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const { data, error: ordersError } = await supabase
      .from("orders")
      .select("id,total,status");

    if (ordersError) {
      setError(ordersError.message);
      setLoading(false);
      return;
    }

    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const metrics = useMemo(() => {
    const counts = STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    let revenue = 0;
    orders.forEach((order) => {
      const status = order.status || "placed";
      if (counts[status] !== undefined) counts[status] += 1;
      revenue += Number(order.total || 0);
    });

    return { counts, revenue, totalOrders: orders.length };
  }, [orders]);

  if (loading) {
    return (
      <div className="min-h-screen w-full px-6 pb-6 flex items-center justify-center">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full px-6 pb-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analytics</CardTitle>
          <CardDescription>Order overview (computed from orders table).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Total orders</CardDescription>
                <CardTitle>{metrics.totalOrders}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Total revenue</CardDescription>
                <CardTitle>${metrics.revenue.toFixed(2)}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Shipped</CardDescription>
                <CardTitle>{metrics.counts.shipped}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Pending</CardDescription>
                <CardTitle>{metrics.counts.pending}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Placed</CardDescription>
                <CardTitle>{metrics.counts.placed}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Delivered</CardDescription>
                <CardTitle>{metrics.counts.delivered}</CardTitle>
              </CardHeader>
            </Card>
            <Card className="rounded-md">
              <CardHeader>
                <CardDescription>Cancelled</CardDescription>
                <CardTitle>{metrics.counts.cancelled}</CardTitle>
              </CardHeader>
            </Card>
          </div>
          <Button variant="outline" onClick={load}>
            Refresh
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
