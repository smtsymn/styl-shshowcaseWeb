import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SearchDrawer } from "./SearchDrawer";
import { CartDrawer } from "./CartDrawer";
import { ProfileButton } from "@/components/profile/ProfileDrawer";

const MEGA_MENU = [
  {
    label: "Kadın",
    href: "/products?gender=women",
    columns: [
      {
        title: "Giyim",
        links: [
          { label: "Tüm Kadın", href: "/products?gender=women" },
          { label: "Elbise", href: "/products?category=Elbise" },
          { label: "Bluz & Gömlek", href: "/products?category=Gömlek" },
          { label: "Kazak & Hırka", href: "/products?category=Kazak & Hırka" },
          { label: "Pantolon", href: "/products?category=Pantolon" },
          { label: "Etek", href: "/products?category=Etek" },
          { label: "Eşofman", href: "/products?category=Eşofman" },
        ],
      },
      {
        title: "Dış Giyim",
        links: [
          { label: "Mont & Kaban", href: "/products?category=Mont & Kaban" },
          { label: "Ceket & Blazer", href: "/products?category=Ceket & Blazer" },
          { label: "Trençkot", href: "/products?category=Outerwear" },
        ],
      },
      {
        title: "Aksesuar",
        links: [
          { label: "Çanta", href: "/products?category=Çanta" },
          { label: "Ayakkabı", href: "/products?category=Ayakkabı" },
          { label: "Aksesuar", href: "/products?category=Accessories" },
        ],
      },
    ],
    featured: { label: "Nuit Parisienne", href: "/collections/nuit-parisienne", image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&q=80" },
  },
  {
    label: "Erkek",
    href: "/products?gender=men",
    columns: [
      {
        title: "Giyim",
        links: [
          { label: "Tüm Erkek", href: "/products?gender=men" },
          { label: "T-Shirt", href: "/products?category=T-Shirt" },
          { label: "Gömlek", href: "/products?category=Gömlek" },
          { label: "Kazak & Hırka", href: "/products?category=Kazak & Hırka" },
          { label: "Pantolon", href: "/products?category=Pantolon" },
          { label: "Şort", href: "/products?category=Şort" },
          { label: "Eşofman", href: "/products?category=Eşofman" },
        ],
      },
      {
        title: "Dış Giyim",
        links: [
          { label: "Mont & Kaban", href: "/products?category=Mont & Kaban" },
          { label: "Ceket & Blazer", href: "/products?category=Ceket & Blazer" },
          { label: "Sweatshirt", href: "/products?category=Sweatshirt" },
        ],
      },
      {
        title: "Aksesuar",
        links: [
          { label: "Çanta & Cüzdan", href: "/products?category=Çanta" },
          { label: "Ayakkabı", href: "/products?category=Ayakkabı" },
          { label: "Aksesuar", href: "/products?category=Accessories" },
        ],
      },
    ],
    featured: { label: "Raw Architecture", href: "/collections/raw-architecture", image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=500&q=80" },
  },
  {
    label: "Koleksiyonlar",
    href: "/collections",
    columns: [
      {
        title: "Sezonlar",
        links: [
          { label: "Nuit Parisienne SS26", href: "/collections/nuit-parisienne" },
          { label: "Absence FW25", href: "/collections/absence" },
          { label: "Raw Architecture SS25", href: "/collections/raw-architecture" },
        ],
      },
      {
        title: "Öne Çıkanlar",
        links: [
          { label: "Yeni Gelenler", href: "/products?newArrival=true" },
          { label: "Çok Satanlar", href: "/products" },
          { label: "İndirimler", href: "/products" },
        ],
      },
    ],
    featured: { label: "Absence", href: "/collections/absence", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80" },
  },
  {
    label: "Yeni Gelenler",
    href: "/products?newArrival=true",
    columns: [],
    featured: null,
  },
  {
    label: "Spor",
    href: "/products?category=Spor Giyim",
    columns: [],
    featured: null,
  },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [location] = useLocation();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveMega(null);
  }, [location]);

  const openMega = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMega(label);
  };
  const scheduledClose = () => {
    closeTimer.current = setTimeout(() => setActiveMega(null), 150);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const activeItem = MEGA_MENU.find((m) => m.label === activeMega);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-8 md:px-12 flex items-center justify-between",
          isScrolled
            ? "bg-background/95 backdrop-blur-xl py-3 border-b border-border/25 shadow-md shadow-black/20"
            : "bg-transparent py-6"
        )}
      >
        {/* Left: nav links */}
        <div className="flex-1 flex items-center gap-2">
          <button className="md:hidden mr-2" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>

          <nav className="hidden md:flex items-center gap-0">
            {MEGA_MENU.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => item.columns.length > 0 && openMega(item.label)}
                onMouseLeave={scheduledClose}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "block px-4 py-2 font-sans text-[11px] uppercase tracking-[0.2em] transition-colors duration-200",
                    activeMega === item.label
                      ? "text-foreground"
                      : "text-foreground/70 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>
        </div>

        {/* Center: Logo */}
        <Link href="/" className="text-3xl md:text-4xl font-serif tracking-[0.35em] uppercase shrink-0">
          Noir
        </Link>

        {/* Right icons */}
        <div className="flex-1 flex items-center justify-end gap-5">
          <SearchDrawer />
          <ProfileButton />
          <CartDrawer />
        </div>
      </header>

      {/* ─── Mega Menu Panel ─── */}
      <AnimatePresence>
        {activeMega && activeItem && activeItem.columns.length > 0 && (
          <motion.div
            key={activeMega}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed top-[60px] left-0 right-0 z-40 bg-background border-b border-border/30 shadow-2xl shadow-black/40"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduledClose}
          >
            <div className="max-w-[1400px] mx-auto px-12 py-10 grid grid-cols-[1fr_1fr_1fr_280px] gap-12">
              {/* Category columns */}
              {activeItem.columns.map((col) => (
                <div key={col.title}>
                  <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-foreground/35 mb-5">
                    {col.title}
                  </p>
                  <ul className="flex flex-col gap-0.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="block font-sans text-sm tracking-wide py-1.5 text-foreground/70 hover:text-foreground hover:pl-1 transition-all duration-150"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Featured image */}
              {activeItem.featured && (
                <Link href={activeItem.featured.href}>
                  <div className="relative overflow-hidden group h-56 cursor-pointer">
                    <motion.img
                      src={activeItem.featured.image}
                      alt={activeItem.featured.label}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.04 }}
                      transition={{ duration: 0.6 }}
                    />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-white/60 mb-1">Koleksiyon</p>
                      <p className="font-serif text-lg uppercase tracking-widest text-white">
                        {activeItem.featured.label}
                      </p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Mobile full-screen menu ─── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ type: "tween", duration: 0.4 }}
            className="fixed inset-0 z-[100] bg-background flex flex-col overflow-y-auto"
          >
            <div className="flex items-center justify-between p-6 border-b border-border/20">
              <span className="font-serif text-2xl tracking-[0.3em] uppercase">Noir</span>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto">
              {MEGA_MENU.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border/15"
                >
                  {item.columns.length > 0 ? (
                    <>
                      <button
                        onClick={() =>
                          setMobileExpanded((e) => (e === item.label ? null : item.label))
                        }
                        className="w-full flex items-center justify-between px-6 py-5 text-left"
                      >
                        <span className="font-serif text-2xl uppercase tracking-[0.15em]">
                          {item.label}
                        </span>
                        <motion.span
                          animate={{ rotate: mobileExpanded === item.label ? 45 : 0 }}
                          className="text-2xl leading-none text-foreground/40"
                        >
                          +
                        </motion.span>
                      </button>

                      <AnimatePresence>
                        {mobileExpanded === item.label && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-foreground/3"
                          >
                            {item.columns.map((col) => (
                              <div key={col.title} className="px-6 pt-4 pb-2">
                                <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-foreground/35 mb-3">
                                  {col.title}
                                </p>
                                {col.links.map((link) => (
                                  <Link
                                    key={link.label}
                                    href={link.href}
                                    className="block font-sans text-sm py-2 text-foreground/70 hover:text-foreground"
                                  >
                                    {link.label}
                                  </Link>
                                ))}
                              </div>
                            ))}
                            <div className="h-4" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className="block px-6 py-5 font-serif text-2xl uppercase tracking-[0.15em]"
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.div>
              ))}
            </nav>

            <div className="p-6 border-t border-border/20">
              <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/25">
                NOIR — Tüm hakları saklıdır
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
