import { Link } from "wouter";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, useGetMe } from "@workspace/api-client-react";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { data: me } = useGetMe({ query: { retry: false } });
  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!me && open } });
  const queryClient = useQueryClient();
  
  const updateItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const removeItem = useRemoveCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col bg-background/95 backdrop-blur-xl border-l-border/50">
        <SheetHeader className="p-6 border-b border-border/50">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-serif text-2xl tracking-widest font-normal uppercase">Your Cart</SheetTitle>
            <SheetClose className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-5 h-5" />
            </SheetClose>
          </div>
        </SheetHeader>

        {!me ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-muted-foreground mb-6 font-serif text-lg">Please sign in to view your cart.</p>
            <Button asChild className="uppercase tracking-widest rounded-none">
              <Link href="/login" onClick={() => onOpenChange(false)}>Sign In</Link>
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-muted-foreground mb-6 font-serif text-lg">Your cart is empty.</p>
            <Button asChild className="uppercase tracking-widest rounded-none" variant="outline">
              <Link href="/shop" onClick={() => onOpenChange(false)}>Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1">
              <div className="p-6 flex flex-col gap-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-24 h-32 bg-muted relative overflow-hidden">
                      {item.productImage ? (
                        <img 
                          src={item.productImage} 
                          alt={item.productName} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground/30">
                          LUXE
                        </div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start">
                        <Link 
                          href={`/shop/${item.productId}`} 
                          className="font-medium text-sm uppercase tracking-wider hover:text-primary transition-colors line-clamp-2"
                          onClick={() => onOpenChange(false)}
                        >
                          {item.productName}
                        </Link>
                        <button 
                          onClick={() => removeItem.mutate({ id: item.id })}
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                          disabled={removeItem.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="text-muted-foreground text-xs mt-1 mb-auto flex gap-3">
                        {item.color && <span>Color: {item.color}</span>}
                        {item.size && <span>Size: {item.size}</span>}
                      </div>
                      
                      <div className="flex items-end justify-between mt-4">
                        <div className="flex items-center border border-border">
                          <button 
                            className="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            onClick={() => updateItem.mutate({ id: item.id, data: { quantity: Math.max(1, item.quantity - 1) } })}
                            disabled={item.quantity <= 1 || updateItem.isPending}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button 
                            className="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            onClick={() => updateItem.mutate({ id: item.id, data: { quantity: item.quantity + 1 } })}
                            disabled={updateItem.isPending}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-medium tracking-wide">{formatPrice(item.price)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <div className="p-6 bg-background border-t border-border/50">
              <div className="flex justify-between items-center mb-6">
                <span className="font-serif text-lg text-muted-foreground">Subtotal</span>
                <span className="font-serif text-xl tracking-wide">{formatPrice(cart.subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground text-center mb-4 uppercase tracking-widest">
                Shipping & taxes calculated at checkout
              </p>
              <Button asChild className="w-full uppercase tracking-[0.2em] h-14 rounded-none text-xs font-bold" size="lg">
                <Link href="/checkout" onClick={() => onOpenChange(false)}>Proceed to Checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
