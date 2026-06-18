import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingBag, Heart, User, Menu, X, Sun, Moon } from "lucide-react";
import { useGetCart, useGetWishlist, useGetMe } from "@workspace/api-client-react";
import { useTheme } from "@/hooks/use-theme";
import { CartDrawer } from "@/components/cart-drawer";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();

  const { data: me } = useGetMe({ query: { retry: false } });
  const { data: cart } = useGetCart({ query: { enabled: !!me } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!me } });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "New Arrivals", href: "/shop?isNew=true" },
    { label: "Ready to Wear", href: "/shop?category=ready-to-wear" },
    { label: "Accessories", href: "/shop?category=accessories" },
    { label: "Collections", href: "/collections" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-b border-border/50 py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex-1">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-foreground hover:text-primary transition-colors"
                data-testid="button-mobile-menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex flex-1 gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm uppercase tracking-widest font-medium transition-colors hover:text-primary relative group ${
                    location === link.href ? "text-primary" : "text-foreground/80"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-1 left-0 w-full h-[1px] bg-primary scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100 ${
                      location === link.href ? "scale-x-100" : ""
                    }`}
                  />
                </Link>
              ))}
            </nav>

            {/* Logo */}
            <div className="flex-1 md:flex-none text-center">
              <Link href="/" className="inline-block">
                <h1 className="font-serif text-3xl md:text-4xl tracking-[0.2em] font-bold text-foreground">
                  LUXE
                </h1>
              </Link>
            </div>

            {/* Icons */}
            <div className="flex flex-1 justify-end items-center gap-4 md:gap-6">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="text-foreground hover:text-primary transition-colors hidden md:block"
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <button className="text-foreground hover:text-primary transition-colors" data-testid="button-search">
                <Search className="w-5 h-5" />
              </button>

              <Link href={me ? "/account" : "/login"} className="text-foreground hover:text-primary transition-colors hidden md:block">
                <User className="w-5 h-5" />
              </Link>

              <Link href="/wishlist" className="text-foreground hover:text-primary transition-colors relative hidden md:block">
                <Heart className="w-5 h-5" />
                {wishlist && wishlist.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setIsCartOpen(true)}
                className="text-foreground hover:text-primary transition-colors relative"
                data-testid="button-cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {cart && cart.itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-background flex flex-col"
          >
            <div className="p-4 flex justify-between items-center border-b border-border/50">
              <h2 className="font-serif text-2xl tracking-[0.2em] font-bold">LUXE</h2>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-foreground"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex flex-col p-6 gap-6 flex-1 overflow-y-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xl uppercase tracking-widest font-medium border-b border-border/50 pb-4"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-auto grid grid-cols-2 gap-4">
                <Button variant="outline" className="w-full justify-center gap-2" asChild>
                  <Link href={me ? "/account" : "/login"}>
                    <User className="w-4 h-4" /> Account
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-center gap-2" asChild>
                  <Link href="/wishlist">
                    <Heart className="w-4 h-4" /> Wishlist
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />
    </>
  );
}
