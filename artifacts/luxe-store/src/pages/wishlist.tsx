import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useGetWishlist, useRemoveFromWishlist, useAddToCart, useGetMe } from "@workspace/api-client-react";
import { getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";

import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Wishlist() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: me, isLoading } = useGetMe({ query: { retry: false } });
  const { data: wishlist, isLoading: loadingWishlist } = useGetWishlist({ query: { enabled: !!me } });

  useEffect(() => {
    if (!isLoading && !me) setLocation("/login");
  }, [me, isLoading, setLocation]);

  const removeFromWishlist = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Removed from wishlist" });
      }
    }
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart" });
      }
    }
  });

  if (isLoading || !me) return null;

  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="mb-12">
            <p className="uppercase tracking-[0.3em] text-xs text-primary mb-2">Saved Pieces</p>
            <h1 className="font-serif text-4xl md:text-5xl">Your Wishlist</h1>
          </div>

          {loadingWishlist ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-muted mb-4" />
                  <div className="h-4 bg-muted w-3/4 mb-2" />
                  <div className="h-3 bg-muted w-1/2" />
                </div>
              ))}
            </div>
          ) : !wishlist?.length ? (
            <div className="text-center py-24">
              <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-6" strokeWidth={1} />
              <h2 className="font-serif text-2xl mb-4">Your wishlist is empty</h2>
              <p className="text-muted-foreground mb-8">Save pieces you love to come back to them later.</p>
              <Button asChild className="rounded-none uppercase tracking-widest text-xs h-12 px-8">
                <Link href="/shop">Explore the Collection</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
              {wishlist.map((item: any, i: number) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
                    {item.product?.primaryImage && (
                      <img
                        src={item.product.primaryImage}
                        alt={item.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <button
                      onClick={() => removeFromWishlist.mutate({ productId: item.productId })}
                      className="absolute top-3 right-3 p-2 bg-background/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Heart className="w-4 h-4 fill-primary text-primary" />
                    </button>
                  </div>
                  <Link href={`/shop/${item.productId}`}>
                    <h3 className="font-serif text-base mb-1 hover:text-primary transition-colors">{item.product?.name}</h3>
                  </Link>
                  <p className="text-muted-foreground text-sm mb-3">${item.product?.price?.toLocaleString()}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-none uppercase tracking-widest text-[10px] h-9"
                    onClick={() => addToCart.mutate({ body: { productId: item.productId, quantity: 1 } })}
                  >
                    Move to Cart
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
