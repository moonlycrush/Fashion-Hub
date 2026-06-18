import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import { useGetMe, useListOrders } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

function statusColor(status: string) {
  switch (status) {
    case "delivered": return "bg-green-500/10 text-green-600";
    case "shipped": return "bg-blue-500/10 text-blue-600";
    case "processing": return "bg-amber-500/10 text-amber-600";
    case "cancelled": return "bg-red-500/10 text-red-600";
    default: return "bg-muted text-muted-foreground";
  }
}

export default function Orders() {
  const [, setLocation] = useLocation();
  const { data: me, isLoading } = useGetMe({ query: { retry: false } });
  const { data: orders, isLoading: loadingOrders } = useListOrders({ query: { enabled: !!me } });

  useEffect(() => {
    if (!isLoading && !me) setLocation("/login");
  }, [me, isLoading, setLocation]);

  if (isLoading || !me) return null;

  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="mb-12">
            <p className="uppercase tracking-[0.3em] text-xs text-primary mb-2">Order History</p>
            <h1 className="font-serif text-4xl md:text-5xl">Your Orders</h1>
          </div>

          {loadingOrders ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-24 bg-muted animate-pulse" />)}
            </div>
          ) : !orders?.length ? (
            <div className="text-center py-24">
              <Package className="w-12 h-12 mx-auto text-muted-foreground mb-6" strokeWidth={1} />
              <h2 className="font-serif text-2xl mb-4">No orders yet</h2>
              <p className="text-muted-foreground mb-8">When you place an order, it will appear here.</p>
              <Button asChild className="rounded-none uppercase tracking-widest text-xs h-12 px-8">
                <Link href="/shop">Shop Now</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any, i: number) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/orders/${order.id}`}>
                    <div className="border border-border p-6 hover:border-primary/40 transition-colors cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                            Order #{order.id}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("en-US", {
                              year: "numeric", month: "long", day: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-serif text-xl mb-1">${order.total?.toLocaleString()}</p>
                          <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${statusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-3 overflow-x-auto pb-2">
                        {order.items?.slice(0, 4).map((item: any) => (
                          <div key={item.id} className="flex-shrink-0">
                            {item.productImage ? (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="w-14 h-14 object-cover bg-muted"
                              />
                            ) : (
                              <div className="w-14 h-14 bg-muted" />
                            )}
                          </div>
                        ))}
                        {(order.items?.length ?? 0) > 4 && (
                          <div className="flex-shrink-0 w-14 h-14 bg-muted flex items-center justify-center text-xs text-muted-foreground">
                            +{order.items.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
