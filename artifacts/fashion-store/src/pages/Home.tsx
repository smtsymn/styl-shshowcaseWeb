import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "wouter";
import {
  useGetFeaturedProducts,
  useGetNewArrivals,
  useListCategories,
  useListCollections,
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { ArrowRight } from "lucide-react";

/* ─── Constants ─── */
const HERO_CATS = [
  {
    slug: "women",
    name: "Women",
    label: "Kadın",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80",
    span: "lg:col-span-1 lg:row-span-2",
    height: "h-[55vh] lg:h-full",
  },
  {
    slug: "men",
    name: "Men",
    label: "Erkek",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=1200&q=80",
    span: "lg:col-span-1 lg:row-span-1",
    height: "h-[40vh]",
  },
  {
    slug: "outerwear",
    name: "Outerwear",
    label: "Dış Giyim",
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1200&q=80",
    span: "lg:col-span-1 lg:row-span-1",
    height: "h-[40vh]",
  },
];

const PILL_CATS = [
  { slug: "t-shirt", name: "T-Shirt", label: "T-Shirt" },
  { slug: "gomlek", name: "Gömlek", label: "Gömlek" },
  { slug: "pantolon", name: "Pantolon", label: "Pantolon" },
  { slug: "elbise", name: "Elbise", label: "Elbise" },
  { slug: "mont-kaban", name: "Mont & Kaban", label: "Mont & Kaban" },
  { slug: "kazak-hirka", name: "Kazak & Hırka", label: "Kazak & Hırka" },
  { slug: "sweatshirt", name: "Sweatshirt", label: "Sweatshirt" },
  { slug: "esofman", name: "Eşofman", label: "Eşofman" },
  { slug: "ceket-blazer", name: "Ceket & Blazer", label: "Ceket & Blazer" },
  { slug: "etek", name: "Etek", label: "Etek" },
  { slug: "sort", name: "Şort", label: "Şort" },
  { slug: "canta", name: "Çanta", label: "Çanta" },
  { slug: "ayakkabi", name: "Ayakkabı", label: "Ayakkabı" },
  { slug: "spor-giyim", name: "Spor Giyim", label: "Spor Giyim" },
  { slug: "accessories", name: "Accessories", label: "Aksesuar" },
];

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
};

/* ─── Component ─── */
export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 160]);

  const { data: featured } = useGetFeaturedProducts();
  const { data: newArrivals } = useGetNewArrivals();
  const { data: collections } = useListCollections();

  return (
    <div className="bg-background min-h-screen">
      {/* ─── Hero ─── */}
      <section
        ref={heroRef}
        className="relative h-screen overflow-hidden flex items-center justify-center"
        style={{ perspective: "1200px" }}
      >
        <motion.div className="absolute inset-0 z-0" style={{ scale: heroScale, opacity: heroOpacity }}>
          <img src="/images/hero.png" alt="Noir Hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/45" />
        </motion.div>

        <motion.div className="relative z-10 text-center flex flex-col items-center" style={{ y: textY }}>
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="text-7xl md:text-[10rem] font-serif uppercase tracking-[0.25em] mb-4 leading-none"
          >
            Noir
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.5 }}
            className="text-xs md:text-sm font-sans tracking-[0.4em] uppercase text-foreground/70 mb-12"
          >
            Editorial Minimalism — SS 2026
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <MagneticButton>
              <Link
                href="/products"
                className="border border-foreground px-10 py-4 font-sans text-xs uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors duration-500 block"
              >
                Koleksiyonu Keşfet
              </Link>
            </MagneticButton>
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40">Kaydır</span>
          <motion.div
            className="w-px h-12 bg-foreground/25"
            animate={{ scaleY: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </section>

      {/* ─── Marquee ─── */}
      <div className="py-5 bg-foreground text-background overflow-hidden flex whitespace-nowrap">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="flex font-serif text-2xl md:text-3xl uppercase tracking-widest shrink-0"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="mx-10">
              NOIR — SS2026 — EDITORIAL COLLECTION — NUIT PARISIENNE — ABSENCE —
            </span>
          ))}
        </motion.div>
      </div>

      {/* ─── Hero Category Grid (Women / Men / Outerwear) ─── */}
      <section className="py-24 px-8 md:px-12 max-w-[1600px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-12 flex items-end justify-between"
        >
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/40 mb-3">Keşfet</p>
            <h2 className="text-4xl md:text-6xl font-serif uppercase tracking-widest leading-none">
              Kategoriler
            </h2>
          </div>
          <Link href="/products" className="hidden md:block font-sans text-[10px] tracking-widest uppercase pb-0.5 border-b border-foreground/30 hover:border-foreground transition-colors">
            Tümünü Gör
          </Link>
        </motion.div>

        {/* 3-card grid: Women tall left, Men + Outerwear stacked right */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-3"
          style={{ gridTemplateRows: "auto auto" }}
        >
          {/* Women — tall */}
          {(() => {
            const cat = HERO_CATS[0];
            return (
              <motion.div variants={fadeUp} className="lg:row-span-2">
                <Link href={`/products?category=${encodeURIComponent(cat.name)}`}>
                  <div className="relative overflow-hidden group cursor-pointer h-[55vh] lg:h-[80vh]">
                    <motion.img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between">
                      <div>
                        <h3 className="text-5xl md:text-6xl font-serif uppercase tracking-widest text-white leading-none">
                          {cat.label}
                        </h3>
                        <p className="font-sans text-xs tracking-[0.3em] uppercase text-white/50 mt-2">Koleksiyonu incele</p>
                      </div>
                      <motion.div className="opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                        <ArrowRight className="w-7 h-7 text-white" />
                      </motion.div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })()}

          {/* Men */}
          {(() => {
            const cat = HERO_CATS[1];
            return (
              <motion.div variants={fadeUp}>
                <Link href={`/products?category=${encodeURIComponent(cat.name)}`}>
                  <div className="relative overflow-hidden group cursor-pointer h-[38vh] lg:h-[38vh]">
                    <motion.img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                      <h3 className="text-4xl font-serif uppercase tracking-widest text-white">{cat.label}</h3>
                      <motion.div className="opacity-0 group-hover:opacity-100 transition-all duration-500">
                        <ArrowRight className="w-6 h-6 text-white" />
                      </motion.div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })()}

          {/* Outerwear */}
          {(() => {
            const cat = HERO_CATS[2];
            return (
              <motion.div variants={fadeUp}>
                <Link href={`/products?category=${encodeURIComponent(cat.name)}`}>
                  <div className="relative overflow-hidden group cursor-pointer h-[38vh] lg:h-[38vh]">
                    <motion.img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                      <h3 className="text-4xl font-serif uppercase tracking-widest text-white">{cat.label}</h3>
                      <motion.div className="opacity-0 group-hover:opacity-100 transition-all duration-500">
                        <ArrowRight className="w-6 h-6 text-white" />
                      </motion.div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })()}
        </motion.div>
      </section>

      {/* ─── All Categories Pill Grid ─── */}
      <section className="pb-24 px-8 md:px-12 max-w-[1600px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-8"
        >
          <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/40 mb-2">Tüm Kategoriler</p>
        </motion.div>
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-wrap gap-2"
        >
          {PILL_CATS.map((cat) => (
            <motion.div key={cat.slug} variants={fadeUp}>
              <Link href={`/products?category=${encodeURIComponent(cat.name)}`}>
                <div className="border border-border/40 hover:border-foreground/70 hover:bg-foreground/5 px-5 py-2.5 font-sans text-[11px] tracking-[0.25em] uppercase text-foreground/60 hover:text-foreground transition-all duration-200 cursor-pointer">
                  {cat.label}
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── Featured Products ─── */}
      <section className="py-24 px-8 md:px-12 max-w-[1600px] mx-auto border-t border-border/20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex justify-between items-end mb-14"
        >
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/40 mb-3">Seçkiler</p>
            <h2 className="text-4xl md:text-5xl font-serif uppercase tracking-widest leading-none">Öne Çıkanlar</h2>
          </div>
          <Link href="/products" className="hidden md:block font-sans text-[10px] tracking-widest uppercase pb-0.5 border-b border-foreground/30 hover:border-foreground transition-colors">
            Tümünü Gör
          </Link>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10"
        >
          {(Array.isArray(featured) ? featured : []).slice(0, 3).map((product, i) => (
            <motion.div key={product.id} variants={fadeUp}>
              <ProductCard product={product} index={i} />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ─── Manifesto break ─── */}
      <section className="h-[70vh] relative overflow-hidden flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6 }}
          className="absolute inset-0"
        >
          <img src="/images/collection-1.png" className="w-full h-full object-cover" alt="Campaign" />
          <div className="absolute inset-0 bg-black/62" />
        </motion.div>
        <div className="relative z-10 max-w-3xl text-center px-8">
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-2xl md:text-4xl font-serif leading-relaxed italic"
          >
            "Moda bir mimarlık meselesidir — bedenin etrafına inşa edilen yapılar."
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-10"
          >
            <Link href="/collections" className="font-sans text-[10px] tracking-[0.4em] uppercase border-b border-white/50 pb-1 hover:border-white transition-colors">
              Koleksiyonları Keşfet
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── Collections strip ─── */}
      {collections && collections.length > 0 && (
        <section className="py-24 px-8 md:px-12 max-w-[1600px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex justify-between items-end mb-12"
          >
            <div>
              <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/40 mb-3">Sezonlar</p>
              <h2 className="text-4xl md:text-5xl font-serif uppercase tracking-widest leading-none">Koleksiyonlar</h2>
            </div>
            <Link href="/collections" className="hidden md:block font-sans text-[10px] tracking-widest uppercase pb-0.5 border-b border-foreground/30 hover:border-foreground transition-colors">
              Tümünü Gör
            </Link>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            {(Array.isArray(collections) ? collections : []).map((col) => (
              <motion.div key={col.id} variants={fadeUp}>
                <Link href={`/collections/${col.slug}`}>
                  <div className="relative overflow-hidden group cursor-pointer h-[48vh]">
                    <motion.img
                      src={col.imageUrl ?? ""}
                      alt={col.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-white/45 mb-1">
                        {col.season} {col.year}
                      </p>
                      <h3 className="text-2xl font-serif uppercase tracking-widest text-white">{col.name}</h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}

      {/* ─── New Arrivals ─── */}
      <section className="py-24 px-8 md:px-12 max-w-[1600px] mx-auto border-t border-border/20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex justify-between items-end mb-14"
        >
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/40 mb-3">Son Gelenler</p>
            <h2 className="text-4xl md:text-5xl font-serif uppercase tracking-widest leading-none">Yeni Gelenler</h2>
          </div>
          <Link href="/products?newArrival=true" className="hidden md:block font-sans text-[10px] tracking-widest uppercase pb-0.5 border-b border-foreground/30 hover:border-foreground transition-colors">
            Tümünü Gör
          </Link>
        </motion.div>

        <div className="flex overflow-x-auto pb-10 gap-5 snap-x snap-mandatory hide-scrollbar">
          {(Array.isArray(newArrivals) ? newArrivals : []).map((product, i) => (
            <div key={product.id} className="min-w-[260px] md:min-w-[340px] snap-center shrink-0">
              <ProductCard product={product} index={i} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
