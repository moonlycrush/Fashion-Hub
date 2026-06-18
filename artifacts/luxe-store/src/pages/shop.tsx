import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Filter, SlidersHorizontal, ChevronDown, Check } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";

export default function Shop() {
  const [searchParams] = useLocation();
  // We'll mock params parsing for now
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<"newest" | "price_asc" | "price_desc" | "rating" | "bestseller" | null>(null);

  const { data: productsData, isLoading } = useListProducts({
    query: {
      category: category,
      sort: sort,
    }
  });

  const { data: categories } = useListCategories();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4">Collection</h1>
          <p className="text-muted-foreground uppercase tracking-widest text-sm">Discover our latest pieces</p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="sticky top-32">
              <h2 className="font-serif text-2xl tracking-wide mb-6">Filters</h2>
              <Accordion type="single" collapsible defaultValue="categories" className="w-full">
                <AccordionItem value="categories">
                  <AccordionTrigger className="uppercase tracking-widest text-xs hover:no-underline">Categories</AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-3 mt-2">
                      <button 
                        className={`text-left text-sm transition-colors ${!category ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                        onClick={() => setCategory(null)}
                      >
                        All Products
                      </button>
                      {categories?.map(c => (
                        <button 
                          key={c.id}
                          className={`text-left text-sm transition-colors ${category === c.slug ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                          onClick={() => setCategory(c.slug)}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="sort">
                  <AccordionTrigger className="uppercase tracking-widest text-xs hover:no-underline">Sort By</AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-3 mt-2">
                      <button className={`text-left text-sm transition-colors ${!sort ? 'text-primary' : 'text-muted-foreground'}`} onClick={() => setSort(null)}>Featured</button>
                      <button className={`text-left text-sm transition-colors ${sort === 'newest' ? 'text-primary' : 'text-muted-foreground'}`} onClick={() => setSort('newest')}>Newest Arrivals</button>
                      <button className={`text-left text-sm transition-colors ${sort === 'price_asc' ? 'text-primary' : 'text-muted-foreground'}`} onClick={() => setSort('price_asc')}>Price: Low to High</button>
                      <button className={`text-left text-sm transition-colors ${sort === 'price_desc' ? 'text-primary' : 'text-muted-foreground'}`} onClick={() => setSort('price_desc')}>Price: High to Low</button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </aside>

          {/* Mobile Filters */}
          <div className="md:hidden flex justify-between items-center mb-6">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="rounded-none uppercase tracking-widest text-xs gap-2">
                  <Filter className="w-4 h-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="font-serif text-2xl tracking-wide text-left">Filters</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-80px)] mt-6">
                  {/* Duplicate accordion for mobile */}
                   <Accordion type="single" collapsible defaultValue="categories" className="w-full">
                    <AccordionItem value="categories">
                      <AccordionTrigger className="uppercase tracking-widest text-xs hover:no-underline">Categories</AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-col gap-3 mt-2">
                          <button 
                            className={`text-left text-sm transition-colors ${!category ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setCategory(null)}
                          >
                            All Products
                          </button>
                          {categories?.map(c => (
                            <button 
                              key={c.id}
                              className={`text-left text-sm transition-colors ${category === c.slug ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                              onClick={() => setCategory(c.slug)}
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </ScrollArea>
              </SheetContent>
            </Sheet>
            <span className="text-sm text-muted-foreground">{productsData?.total || 0} Results</span>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="hidden md:flex justify-between items-center mb-8 pb-4 border-b border-border/50">
              <span className="text-sm text-muted-foreground">{productsData?.total || 0} Results</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] bg-muted mb-4"></div>
                    <div className="h-4 bg-muted w-2/3 mb-2"></div>
                    <div className="h-4 bg-muted w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : productsData?.products.length === 0 ? (
              <div className="text-center py-32">
                <p className="font-serif text-2xl text-muted-foreground">No products found.</p>
                <Button variant="outline" className="mt-6 rounded-none uppercase tracking-widest text-xs" onClick={() => { setCategory(null); setSort(null); }}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {productsData?.products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
