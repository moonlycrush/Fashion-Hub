import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-background border-t border-border/50 pt-20 pb-10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <h2 className="font-serif text-3xl tracking-[0.2em] font-bold text-foreground mb-6">LUXE</h2>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Maison de couture. Parisian heritage redefined for the modern era. Elegance in every stitch.
            </p>
          </div>
          
          <div>
            <h3 className="uppercase tracking-widest text-xs font-semibold mb-6">Boutique</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/shop?category=ready-to-wear" className="hover:text-primary transition-colors">Ready to Wear</Link></li>
              <li><Link href="/shop?category=bags" className="hover:text-primary transition-colors">Bags</Link></li>
              <li><Link href="/shop?category=shoes" className="hover:text-primary transition-colors">Shoes</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-primary transition-colors">Accessories</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="uppercase tracking-widest text-xs font-semibold mb-6">Maison</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">Heritage</Link></li>
              <li><Link href="/sustainability" className="hover:text-primary transition-colors">Sustainability</Link></li>
              <li><Link href="/stores" className="hover:text-primary transition-colors">Boutiques</Link></li>
              <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="uppercase tracking-widest text-xs font-semibold mb-6">Services</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/shipping" className="hover:text-primary transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link href="/care" className="hover:text-primary transition-colors">Product Care</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border/50 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground uppercase tracking-wider">
          <p>&copy; {new Date().getFullYear()} LUXE PARIS. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
