import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useGetMe, useListOrders } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Package, Heart, LogOut, ChevronRight, ShieldCheck } from "lucide-react";

export default function Account() {
  const [, setLocation] = useLocation();
  const { data: me, isLoading } = useGetMe({ query: { retry: false } });
  const { data: orders } = useListOrders({ query: { enabled: !!me } });

  useEffect(() => {
    if (!isLoading && !me) setLocation("/login");
  }, [me, isLoading, setLocation]);

  function handleLogout() {
    localStorage.removeItem("luxe_token");
    window.location.href = "/";
  }

  if (isLoading || !me) return null;

  const recentOrders = orders?.slice(0, 3) ?? [];

  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="mb-12">
            <p className="uppercase tracking-[0.3em] text-xs text-primary mb-2">Welcome back</p>
            <h1 className="font-serif text-4xl md:text-5xl">
              {me.firstName} {me.lastName}
            </h1>
            <p className="text-muted-foreground mt-2">{me.email}</p>
            {me.role === "admin" && (
              <Link href="/admin" className="inline-flex items-center gap-2 mt-3 text-xs uppercase tracking-widest text-primary hover:underline">
                <ShieldCheck className="w-4 h-4" /> Admin Dashboard
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { icon: Package, label: "Orders", count: orders?.length ?? 0, href: "/orders" },
              { icon: Heart, label: "Wishlist", count: 0, href: "/wishlist" },
            ].map(({ icon: Icon, label, count, href }) => (
              <Link key={label} href={href}>
                <div className="border border-border p-6 hover:border-primary/50 transition-colors cursor-pointer group">
                  <Icon className="w-5 h-5 mb-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  <div className="flex justify-between items-baseline">
                    <span className="uppercase tracking-widest text-xs font-medium">{label}</span>
                    <span className="font-serif text-2xl">{count}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {recentOrders.length > 0 && (
            <div className="mb-12">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-serif text-2xl">Recent Orders</h2>
                <Link href="/orders" className="text-xs uppercase tracking-widest hover:text-primary transition-colors flex items-center gap-1">
                  View All <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="space-y-4">
                {recentOrders.map(order => (
                  <Link key={order.id} href={`/orders/${order.id}`}>
                    <div className="border border-border p-5 hover:border-primary/40 transition-colors cursor-pointer">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Order #{order.id}</p>
                          <p className="font-medium">{order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? "s" : ""}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-serif text-lg">${order.total?.toFixed(2)}</p>
                          <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            order.status === "delivered" ? "bg-green-500/10 text-green-600" :
                            order.status === "shipped" ? "bg-blue-500/10 text-blue-600" :
                            "bg-muted text-muted-foreground"
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-border pt-8">
            <Button
              variant="ghost"
              className="text-muted-foreground hover:text-foreground uppercase tracking-widest text-xs flex items-center gap-2"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
