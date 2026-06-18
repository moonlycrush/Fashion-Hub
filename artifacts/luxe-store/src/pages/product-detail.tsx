import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Plus, Minus, ArrowRight, Star } from "lucide-react";
import { useGetProduct, useGetRelatedProducts, useAddToCart, useAddToWishlist, useGetMe, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ProductCard } from "@/components/product-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  
  const { data: me } = useGetMe({ query: { retry: false } });
  const { data: product, isLoading } = useGetProduct(productId, { query: { enabled: !!productId } });
  const { data: relatedProducts } = useGetRelatedProducts(productId, { query: { enabled: !!productId } });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${product?.name} has been added to your cart.`,
        });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({
          title: "Added to wishlist",
          description: `${product?.name} saved for later.`,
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

  const handleAddToCart = () => {
    if (!product) return;
    if (product.sizes?.length && !selectedSize) {
      toast({ title: "Please select a size", variant: "destructive" });
      return;
    }
    if (product.colors?.length && !selectedColor) {
      toast({ title: "Please select a color", variant: "destructive" });
      return;
    }
    
    addToCart.mutate({
      data: {
        productId: product.id,
        quantity,
        size: selectedSize,
        color: selectedColor,
      }
    });
  };

  if (isLoading) {
    return <div className="min-h-screen pt-24 flex items-center justify-center">Loading...</div>;
  }

  if (!product) {
    return <div className="min-h-screen pt-24 flex items-center justify-center">Product not found</div>;
  }

  const allImages = product.images || [];
  if (product.primaryImage && !allImages.find(i => i.url === product.primaryImage)) {
    allImages.unshift({ id: 0, url: product.primaryImage, isPrimary: true, altText: product.name });
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.categoryName.toLowerCase()}`} className="hover:text-foreground transition-colors">{product.categoryName}</Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          {/* Images */}
          <div className="flex flex-col-reverse md:flex-row gap-4 h-full">
            {/* Thumbnails */}
            <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto md:w-24 shrink-0 no-scrollbar">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  className={`relative aspect-[3/4] w-20 md:w-full shrink-0 overflow-hidden transition-all duration-300 ${activeImageIndex === i ? 'ring-1 ring-primary' : 'opacity-70 hover:opacity-100'}`}
                >
                  <img src={img.url} alt={img.altText || product.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            
            {/* Main Image */}
            <div className="relative aspect-[3/4] flex-1 bg-muted overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImageIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  src={allImages[activeImageIndex]?.url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col py-4">
            <h1 className="font-serif text-4xl lg:text-5xl leading-tight mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-8">
              <span className="text-xl font-medium tracking-wide">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <span className="text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
              )}
            </div>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs uppercase tracking-widest font-medium">Color</span>
                  <span className="text-xs text-muted-foreground capitalize">{selectedColor || 'Select'}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map(c => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${selectedColor === c ? 'border-primary p-0.5' : 'border-transparent hover:border-border p-1'}`}
                      aria-label={`Select ${c}`}
                    >
                       {/* This is a visual approximation. Real app would map color names to hex codes */}
                       <div className="w-full h-full rounded-full border border-border/50 shadow-sm" style={{ backgroundColor: c.toLowerCase().replace(' ', '') }}></div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs uppercase tracking-widest font-medium">Size</span>
                  <button className="text-[10px] uppercase tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground">Size Guide</button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`h-12 flex items-center justify-center text-sm transition-all border ${selectedSize === s ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:border-foreground/50'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mt-4 mb-12">
              <div className="flex items-center border border-border h-14 w-32 shrink-0">
                <button 
                  className="flex-1 flex justify-center text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-medium">{quantity}</span>
                <button 
                  className="flex-1 flex justify-center text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <Button 
                onClick={handleAddToCart}
                disabled={addToCart.isPending || product.stockQuantity === 0}
                className="flex-1 h-14 rounded-none uppercase tracking-[0.2em] text-xs font-bold bg-foreground text-background hover:bg-primary transition-colors"
              >
                {product.stockQuantity === 0 ? 'Out of Stock' : addToCart.isPending ? 'Adding...' : 'Add to Bag'}
              </Button>
              
              <Button 
                variant="outline" 
                size="icon" 
                className="h-14 w-14 shrink-0 rounded-none border-border hover:border-primary hover:text-primary transition-colors"
                onClick={() => addToWishlist.mutate({ data: { productId: product.id } })}
                disabled={!me || addToWishlist.isPending}
              >
                <Heart className="w-5 h-5" />
              </Button>
            </div>

            {/* Details Accordion */}
            <Accordion type="single" collapsible defaultValue="description" className="w-full">
              <AccordionItem value="description">
                <AccordionTrigger className="font-serif text-lg tracking-wide hover:no-underline">Description</AccordionTrigger>
                <AccordionContent>
                  <div className="text-muted-foreground leading-relaxed prose prose-sm dark:prose-invert">
                    {product.description}
                  </div>
                </AccordionContent>
              </AccordionItem>
              
              {product.material && (
                <AccordionItem value="details">
                  <AccordionTrigger className="font-serif text-lg tracking-wide hover:no-underline">Details & Material</AccordionTrigger>
                  <AccordionContent>
                    <div className="text-muted-foreground leading-relaxed text-sm">
                      <p>{product.material}</p>
                      {product.productCode && <p className="mt-4 text-xs uppercase tracking-widest">Product Code: {product.productCode}</p>}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              
              {product.careInstructions && (
                <AccordionItem value="care">
                  <AccordionTrigger className="font-serif text-lg tracking-wide hover:no-underline">Care</AccordionTrigger>
                  <AccordionContent>
                    <div className="text-muted-foreground leading-relaxed text-sm">
                      {product.careInstructions}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="mt-32 pt-20 border-t border-border/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl">Complete the Look</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
