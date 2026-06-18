import { Link } from "wouter";
import { useListCollections } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Collections() {
  const { data: collections, isLoading } = useListCollections();

  if (isLoading) {
    return <div className="min-h-screen pt-24 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <p className="uppercase tracking-[0.2em] text-xs text-primary mb-4 font-medium">Archives & Seasons</p>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">Collections</h1>
          <p className="text-muted-foreground leading-relaxed">Explore the thematic expressions of Maison LUXE across different seasons and timeless archival series.</p>
        </div>

        <div className="space-y-32">
          {collections?.map((collection, index) => (
            <motion.div 
              key={collection.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1 }}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${index % 2 === 1 ? 'lg:rtl' : ''}`}
            >
              <div className={`${index % 2 === 1 ? 'lg:order-2' : 'lg:order-1'} aspect-[4/5] bg-muted relative overflow-hidden group`}>
                {collection.imageUrl ? (
                  <img 
                    src={collection.imageUrl} 
                    alt={collection.name} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-serif text-4xl tracking-widest text-muted-foreground/30">LUXE</div>
                )}
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-700 pointer-events-none" />
              </div>
              
              <div className={`${index % 2 === 1 ? 'lg:order-1 lg:pr-12' : 'lg:order-2 lg:pl-12'} flex flex-col items-start`}>
                {collection.season && collection.year && (
                  <span className="text-[10px] uppercase tracking-widest mb-4 border border-border px-3 py-1">
                    {collection.season} {collection.year}
                  </span>
                )}
                <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6">{collection.name}</h2>
                <p className="text-muted-foreground leading-relaxed mb-10 text-lg">
                  {collection.description}
                </p>
                <Link 
                  href={`/shop?collection=${collection.slug}`}
                  className="group flex items-center gap-4 text-xs uppercase tracking-widest font-semibold border-b border-foreground pb-2 hover:text-primary hover:border-primary transition-colors"
                >
                  Explore Collection
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
