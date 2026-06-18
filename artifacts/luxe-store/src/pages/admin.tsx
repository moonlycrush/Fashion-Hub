import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  useGetMe,
  useGetDashboardSummary,
  useGetCategoryBreakdown,
  useGetRecentOrders,
  useUpdateOrderStatus,
} from "@workspace/api-client-react";
import { getGetRecentOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Package, Users, ShoppingBag, TrendingUp, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600",
    processing: "bg-blue-500/10 text-blue-600",
    shipped: "bg-indigo-500/10 text-indigo-600",
    delivered: "bg-green-500/10 text-green-600",
    cancelled: "bg-red-500/10 text-red-600",
  };
  return (
    <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${colors[status] ?? "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: me, isLoading } = useGetMe({ query: { retry: false } });
  const { data: summary } = useGetDashboardSummary({ query: { enabled: !!me } });
  const { data: categoryBreakdown } = useGetCategoryBreakdown({ query: { enabled: !!me } });
  const { data: recentOrders } = useGetRecentOrders({ query: { enabled: !!me } });

  useEffect(() => {
    if (!isLoading && (!me || me.role !== "admin")) setLocation("/");
  }, [me, isLoading, setLocation]);

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetRecentOrdersQueryKey() });
        toast({ title: "Order status updated" });
      }
    }
  });

  if (isLoading || !me || me.role !== "admin") return null;

  const statCards = [
    { icon: ShoppingBag, label: "Total Orders", value: summary?.totalOrders ?? 0 },
    { icon: TrendingUp, label: "Total Revenue", value: `$${(summary?.totalRevenue ?? 0).toLocaleString()}` },
    { icon: Users, label: "Total Users", value: summary?.totalUsers ?? 0 },
    { icon: Package, label: "Total Products", value: summary?.totalProducts ?? 0 },
  ];

  const statusOptions = ["pending", "processing", "shipped", "delivered", "cancelled"];

  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="mb-12">
            <p className="uppercase tracking-[0.3em] text-xs text-primary mb-2">Admin</p>
            <h1 className="font-serif text-4xl md:text-5xl">Dashboard</h1>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {statCards.map(({ icon: Icon, label, value }) => (
              <div key={label} className="border border-border p-6">
                <Icon className="w-4 h-4 text-muted-foreground mb-4" />
                <p className="font-serif text-3xl mb-1">{value}</p>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>

          {/* Alerts */}
          {(summary?.pendingOrders ?? 0) > 0 && (
            <div className="flex items-center gap-3 border border-amber-500/30 bg-amber-500/5 p-4 mb-8 text-sm">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span>{summary?.pendingOrders} order{summary!.pendingOrders !== 1 ? "s" : ""} awaiting processing</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Orders */}
            <div className="lg:col-span-2">
              <h2 className="font-serif text-2xl mb-6">Recent Orders</h2>
              <div className="space-y-3">
                {recentOrders?.map((order: any) => (
                  <div key={order.id} className="border border-border p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-muted-foreground">Order #{order.id}</p>
                        <p className="font-medium mt-0.5">{order.userName ?? order.userEmail}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-lg">${order.total?.toLocaleString()}</p>
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Update:</span>
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus.mutate({ orderId: order.id, body: { status: e.target.value } })}
                        className="text-xs bg-background border border-border rounded px-2 py-1 focus:outline-none focus:border-primary"
                      >
                        {statusOptions.map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div>
              <h2 className="font-serif text-2xl mb-6">By Category</h2>
              <div className="space-y-3">
                {categoryBreakdown?.map((cat: any) => {
                  const total = categoryBreakdown.reduce((s: number, c: any) => s + c.count, 0);
                  const pct = total ? Math.round((cat.count / total) * 100) : 0;
                  return (
                    <div key={cat.categoryId} className="border border-border p-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">{cat.categoryName}</span>
                        <span className="text-sm text-muted-foreground">{cat.count}</span>
                      </div>
                      <div className="h-1 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {(summary?.lowStockProducts ?? 0) > 0 && (
                <div className="mt-6 border border-border p-4">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Low Stock Alert</p>
                  <p className="font-serif text-2xl">{summary?.lowStockProducts}</p>
                  <p className="text-xs text-muted-foreground">products with fewer than 5 units</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
