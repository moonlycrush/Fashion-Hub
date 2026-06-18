import { Link } from "wouter";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart.`,
        });
      }
    }
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart.mutate({
      data: {
        productId: product.id,
        quantity: 1,
        // Using first available size/color if any for quick add
        size: product.sizes?.[0] || undefined,
        color: product.colors?.[0] || undefined,
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: "easeOut" }}
      className="group flex flex-col"
    >
      <Link href={`/shop/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-muted mb-4 block">
        {product.isNew && (
          <span className="absolute top-3 left-3 z-10 text-[10px] uppercase tracking-widest font-bold bg-background/80 backdrop-blur-md px-2 py-1">
            New
          </span>
        )}
        
        <button 
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-background/50 backdrop-blur-md text-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
          onClick={(e) => {
            e.preventDefault();
            // TODO: implement wishlist toggle
          }}
        >
          <Heart className="w-4 h-4" />
        </button>

        {product.primaryImage ? (
          <img 
            src={product.primaryImage} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground/30 font-serif text-2xl tracking-widest">
            LUXE
          </div>
        )}
        
        {/* Quick add overlay */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out z-20">
          <button 
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            className="w-full bg-background text-foreground hover:bg-primary hover:text-primary-foreground font-medium text-xs uppercase tracking-widest py-3 flex items-center justify-center gap-2 transition-colors border border-transparent group-hover:border-primary/20"
          >
            {addToCart.isPending ? (
               <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Quick Add
              </>
            )}
          </button>
        </div>
        
        {/* Dark gradient overlay for hover */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      </Link>
      
      <div className="flex flex-col flex-1">
        <Link href={`/shop/${product.categorySlug}`} className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 hover:text-primary transition-colors">
          {product.categoryName}
        </Link>
        <Link href={`/shop/${product.id}`} className="font-serif text-lg line-clamp-1 hover:text-primary transition-colors group-hover:underline decoration-primary/30 underline-offset-4">
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <span className="font-medium tracking-wide">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-muted-foreground line-through text-sm">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
