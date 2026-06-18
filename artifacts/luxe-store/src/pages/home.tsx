import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useGetFeaturedProducts, useGetNewArrivals } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: featuredProducts } = useGetFeaturedProducts();
  const { data: newArrivals } = useGetNewArrivals();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[100dvh] w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero.png" 
            alt="LUXE Haute Couture" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center text-white">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="uppercase tracking-[0.3em] text-sm md:text-base mb-6 text-white/90"
          >
            Fall / Winter Collection
          </motion.p>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="font-serif text-5xl md:text-7xl lg:text-8xl tracking-tight mb-8 max-w-4xl"
          >
            L'élégance <br/><span className="italic text-[#D4AF37]">Redéfinie</span>
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <Button 
              asChild 
              size="lg" 
              className="bg-transparent border border-white text-white hover:bg-white hover:text-black rounded-none h-14 px-8 tracking-widest uppercase text-xs font-semibold transition-all duration-300"
            >
              <Link href="/shop">Explore Collection</Link>
            </Button>
          </motion.div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center"
        >
          <span className="text-[10px] uppercase tracking-widest text-white/60 mb-2">Scroll</span>
          <div className="w-[1px] h-12 bg-white/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/80 animate-[shimmer_2s_infinite]" />
          </div>
        </motion.div>
      </section>

      {/* Intro Editorial */}
      <section className="py-24 md:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl leading-tight mb-8">
              A commitment to craftsmanship, an obsession with detail. The new standard for modern luxury.
            </h2>
            <p className="text-muted-foreground uppercase tracking-widest text-xs">
              Maison LUXE, Paris
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 border-t border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="uppercase tracking-[0.2em] text-xs text-primary mb-2 font-medium">Curated Selection</p>
              <h2 className="font-serif text-3xl md:text-4xl">Featured Pieces</h2>
            </div>
            <Link href="/shop" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest hover:text-primary transition-colors group">
              View All <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {featuredProducts?.slice(0, 4).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
          
          <div className="mt-12 text-center md:hidden">
            <Button variant="outline" className="w-full rounded-none tracking-widest uppercase text-xs" asChild>
              <Link href="/shop">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Editorial Split Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="order-2 md:order-1 space-y-8 max-w-xl mx-auto md:mx-0 p-8 md:p-0"
            >
              <h2 className="font-serif text-4xl md:text-5xl leading-tight">
                The Heritage <br/>Collection
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Drawing inspiration from our Parisian archives, the Heritage collection reimagines classic silhouettes with contemporary materials. Each piece tells a story of uncompromised quality and timeless design.
              </p>
              <Button asChild className="rounded-none h-12 px-8 uppercase tracking-widest text-xs" variant="outline">
                <Link href="/collections/heritage">Discover Heritage</Link>
              </Button>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="order-1 md:order-2 aspect-[3/4] md:aspect-square relative"
            >
              <img 
                src="/images/collection-apparel.png" 
                alt="Heritage Collection" 
                className="w-full h-full object-cover object-center shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <p className="uppercase tracking-[0.2em] text-xs text-primary mb-2 font-medium">Just Landed</p>
            <h2 className="font-serif text-4xl">New Arrivals</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {newArrivals?.slice(0, 3).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Accessories Showcase */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
             <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="aspect-[4/5] relative"
            >
              <img 
                src="/images/collection-accessories.png" 
                alt="Luxury Accessories" 
                className="w-full h-full object-cover object-center"
              />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="space-y-8 max-w-xl mx-auto md:mx-0 p-8 md:p-0"
            >
              <h2 className="font-serif text-4xl md:text-5xl leading-tight">
                Finishing <br/><span className="text-primary italic">Touches</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Elevate your ensemble with our meticulously crafted accessories. From signature leather goods to delicate jewelry, each piece is designed to make a statement.
              </p>
              <Button asChild className="rounded-none h-12 px-8 uppercase tracking-widest text-xs bg-foreground text-background hover:bg-primary">
                <Link href="/shop?category=accessories">Shop Accessories</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-32 bg-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="container mx-auto px-4 max-w-2xl text-center relative z-10">
          <h2 className="font-serif text-3xl md:text-4xl mb-6">Join the Maison</h2>
          <p className="text-muted-foreground mb-10">Subscribe to receive exclusive access to private sales, new collections, and styling events.</p>
          <form className="flex flex-col md:flex-row gap-4" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Email Address" 
              className="flex-1 bg-transparent border-b border-border py-4 px-2 focus:outline-none focus:border-primary transition-colors text-center md:text-left"
              required
            />
            <Button type="submit" className="rounded-none h-14 px-8 uppercase tracking-widest text-xs bg-foreground text-background hover:bg-primary">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
