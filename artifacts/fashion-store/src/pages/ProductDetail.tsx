import { useGetProduct, useListProducts } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Heart, Ruler, ChevronDown, ChevronUp, Check,
  ShoppingBag, AlertCircle, ChevronLeft, ChevronRight, Star
} from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/contexts/CartContext";

/* ─── helpers ─── */
const COLOR_MAP: Record<string, string> = {
  Black: "#0A0A0A", "Deep Navy": "#1a1f3c", Ivory: "#F5F0E8",
  "Off-White": "#FAF8F3", White: "#FFFFFF", Charcoal: "#36454F",
  Camel: "#C19A6B", Stone: "#C8B89A", Tan: "#D2B48C", Brown: "#7B3F00",
  Graphite: "#474747", Navy: "#003153",
};

const CAT_GALLERY: Record<string, string[]> = {
  Women: [
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=80",
    "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900&q=80",
    "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900&q=80",
  ],
  Men: [
    "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=900&q=80",
    "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=900&q=80",
    "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80",
  ],
  "T-Shirt": [
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=900&q=80",
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80",
    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=900&q=80",
  ],
  Gömlek: [
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=900&q=80",
    "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=900&q=80",
    "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=900&q=80",
  ],
  Pantolon: [
    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=900&q=80",
    "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=900&q=80",
    "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=900&q=80",
  ],
  Elbise: [
    "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=900&q=80",
    "https://images.unsplash.com/photo-1614251056216-f748f76cd228?w=900&q=80",
    "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900&q=80",
  ],
  Outerwear: [
    "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=900&q=80",
    "https://images.unsplash.com/photo-1547949003-9792a18a2601?w=900&q=80",
    "https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=900&q=80",
  ],
  "Ceket & Blazer": [
    "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=900&q=80",
    "https://images.unsplash.com/photo-1594938298603-c8148c4b4e27?w=900&q=80",
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80",
  ],
  "Kazak & Hırka": [
    "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=900&q=80",
    "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80",
    "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=900&q=80",
  ],
  Sweatshirt: [
    "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=900&q=80",
    "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900&q=80",
    "https://images.unsplash.com/photo-1520586985072-7d4caab4c9cf?w=900&q=80",
  ],
};

const MOCK_REVIEWS = [
  { id: 1, name: "Ayşe K.", rating: 5, date: "12 Haz 2026", text: "Kumaş kalitesi mükemmel, tam ölçü aldım. Fotoğraftakiyle aynı. Kesinlikle tavsiye ederim.", verified: true },
  { id: 2, name: "Mert D.", rating: 4, date: "3 Haz 2026", text: "Çok şık bir parça. Renk biraz daha koyu çıktı ama genel olarak çok memnunum. Teslimat da hızlıydı.", verified: true },
  { id: 3, name: "Selin A.", rating: 5, date: "28 May 2026", text: "Beden tablosuna göre aldım, tam oturdu. Kalıp çok başarılı, yıkama sonrası şekli korunuyor.", verified: true },
  { id: 4, name: "Can B.", rating: 4, date: "19 May 2026", text: "Premium hissettiriyor. Paket çok özenli geldi. Bir sonraki siparişim de NOIR'dan olacak.", verified: false },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`w-3.5 h-3.5 ${n <= rating ? "fill-[#C8B89A] stroke-[#C8B89A]" : "stroke-foreground/20"}`} />
      ))}
    </div>
  );
}

const SLIDE_INTERVAL = 4500; // ms between auto-advances

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { data: product, isLoading } = useGetProduct(Number(id), { query: { enabled: !!id, queryKey: ['product', 'get', Number(id)] } });

  const { data: allSameCat } = useListProducts(
    product ? { category: product.categoryName } : {},
    { query: { enabled: !!product, queryKey: ['products', 'list', product?.categoryName] } }
  );

  const [activeImg, setActiveImg] = useState(0);
  const [paused, setPaused] = useState(false);          // hover → pause
  const [userSelected, setUserSelected] = useState(false); // manual click → don't auto-advance for a while
  const [direction, setDirection] = useState(1);         // 1 = right, -1 = left
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const galleryRef = useRef<HTMLDivElement>(null);
  const userSelectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── auto-slide ── */
  const goTo = useCallback((idx: number, dir: number) => {
    setDirection(dir);
    setActiveImg(idx);
  }, []);

  const nextImg = useCallback((gallery: string[]) => {
    goTo((activeImg + 1) % gallery.length, 1);
  }, [activeImg, goTo]);

  const prevImg = useCallback((gallery: string[]) => {
    goTo((activeImg - 1 + gallery.length) % gallery.length, -1);
  }, [activeImg, goTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-2 h-screen">
          <div className="bg-secondary/20 animate-pulse" />
          <div className="pt-32 px-12 flex flex-col gap-6">
            {[40, 60, 20, 30, 25].map((w, i) => (
              <div key={i} className={`h-4 w-[${w}%] bg-secondary/20 animate-pulse rounded`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center font-serif text-2xl">
        Ürün bulunamadı.
      </div>
    );
  }

  /* build gallery */
  const extraImgs = CAT_GALLERY[product.categoryName ?? "Women"] ?? CAT_GALLERY["Women"] ?? [];
  const gallery: string[] = [];
  if (product.imageUrl) gallery.push(product.imageUrl);
  if (product.hoverImageUrl && !gallery.includes(product.hoverImageUrl)) gallery.push(product.hoverImageUrl);
  extraImgs.forEach((img: string) => { if (!gallery.includes(img)) gallery.push(img); });
  while (gallery.length < 4) gallery.push(extraImgs[gallery.length % Math.max(extraImgs.length, 1)] ?? gallery[0]);

  /* related products: same category, sorted by color similarity */
  const currentColors = new Set(product.colors ?? []);
  const related = (allSameCat ?? [])
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aMatch = (a.colors ?? []).filter((c) => currentColors.has(c)).length;
      const bMatch = (b.colors ?? []).filter((c) => currentColors.has(c)).length;
      return bMatch - aMatch;
    })
    .slice(0, 4);

  const discount = product.originalPrice
    ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
    : null;

  const avgRating = Math.round(MOCK_REVIEWS.reduce((a, r) => a + r.rating, 0) / MOCK_REVIEWS.length);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2500);
      return;
    }
    const color = selectedColor ?? (product.colors?.[0] ?? "");
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.imageUrl,
      size: selectedSize,
      color,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  /* thumbnail click — pause auto for 8s then resume */
  const handleThumbClick = (i: number) => {
    const dir = i > activeImg ? 1 : -1;
    goTo(i, dir);
    setUserSelected(true);
    if (userSelectTimer.current) clearTimeout(userSelectTimer.current);
    userSelectTimer.current = setTimeout(() => setUserSelected(false), 8000);
  };

  return (
    <div className="min-h-screen bg-background">

      {/* ══ UPPER: gallery | info ══ */}
      <div className="flex flex-col lg:flex-row min-h-screen">

        {/* ─── LEFT: image gallery ─── */}
        <div
          className="lg:w-[55%] lg:sticky lg:top-0 lg:h-screen flex flex-col"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Main image */}
          <div className="relative flex-1 overflow-hidden bg-secondary/10 cursor-pointer">
            {/* Auto-slide effect */}
            <AutoSlide
              gallery={gallery}
              active={activeImg}
              paused={paused || userSelected}
              interval={SLIDE_INTERVAL}
              onNext={() => {
                setDirection(1);
                setActiveImg((i) => (i + 1) % gallery.length);
              }}
            />

            <AnimatePresence mode="wait" custom={direction}>
              <motion.img
                key={activeImg}
                src={gallery[activeImg]}
                alt={product.name}
                className="w-full h-full object-cover"
                custom={direction}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 80 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: d * -80 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                draggable={false}
              />
            </AnimatePresence>

            {/* Badges */}
            {product.badge && (
              <span className="absolute top-6 left-6 bg-background/90 text-foreground font-sans text-[10px] tracking-widest uppercase px-3 py-1.5 z-10">
                {product.badge}
              </span>
            )}
            {discount && (
              <span className="absolute top-6 right-6 bg-[#8B1A1A] text-white font-sans text-[10px] tracking-widest uppercase px-3 py-1.5 z-10">
                -%{discount}
              </span>
            )}

            {/* Arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={() => { setDirection(-1); prevImg(gallery); setUserSelected(true); if (userSelectTimer.current) clearTimeout(userSelectTimer.current); userSelectTimer.current = setTimeout(() => setUserSelected(false), 8000); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/70 backdrop-blur flex items-center justify-center hover:bg-background transition-colors z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => { setDirection(1); nextImg(gallery); setUserSelected(true); if (userSelectTimer.current) clearTimeout(userSelectTimer.current); userSelectTimer.current = setTimeout(() => setUserSelected(false), 8000); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/70 backdrop-blur flex items-center justify-center hover:bg-background transition-colors z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Dot indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {gallery.map((_, i) => (
                <button
                  key={i}
                  onClick={() => handleThumbClick(i)}
                  className={`transition-all duration-400 rounded-full ${i === activeImg ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"}`}
                />
              ))}
            </div>

            {/* Progress bar for auto-slide */}
            {!paused && !userSelected && (
              <SlideProgress key={activeImg} duration={SLIDE_INTERVAL} />
            )}
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-2 p-3 bg-background border-t border-border/20 overflow-x-auto hide-scrollbar">
            {gallery.map((img, i) => (
              <button
                key={i}
                onClick={() => handleThumbClick(i)}
                className={`shrink-0 w-16 h-20 overflow-hidden border-2 transition-all duration-300 ${
                  i === activeImg ? "border-foreground" : "border-transparent opacity-50 hover:opacity-80 hover:border-foreground/30"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* ─── RIGHT: product info ─── */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="lg:w-[45%] pt-28 pb-20 px-8 md:px-12 flex flex-col overflow-y-auto"
        >
          {/* Breadcrumb */}
          <div className="mb-5 flex items-center gap-2 text-[10px] font-sans uppercase tracking-[0.2em] text-foreground/35">
            <Link href="/" className="hover:text-foreground transition-colors">Anasayfa</Link>
            <span>/</span>
            <Link href={`/products?category=${encodeURIComponent(product.categoryName ?? "")}`} className="hover:text-foreground transition-colors">
              {product.categoryName}
            </Link>
            {product.collectionName && (
              <><span>/</span><span>{product.collectionName}</span></>
            )}
          </div>

          {/* Name + wishlist */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h1 className="text-3xl md:text-4xl font-serif uppercase tracking-widest leading-tight flex-1">
              {product.name}
            </h1>
            <button onClick={() => setWishlist((w) => !w)} className="mt-1 shrink-0">
              <Heart className={`w-5 h-5 transition-all duration-300 ${wishlist ? "fill-[#8B1A1A] stroke-[#8B1A1A]" : "stroke-foreground/50 hover:stroke-foreground"}`} />
            </button>
          </div>

          {product.collectionName && (
            <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/35 mb-5">
              {product.collectionName} Koleksiyonu
            </p>
          )}

          {/* Review stars summary */}
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border/20">
            <StarRow rating={avgRating} />
            <span className="font-sans text-xs text-foreground/40 tracking-wide">
              {MOCK_REVIEWS.length} değerlendirme
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-4 mb-7">
            <span className="text-2xl font-sans tracking-wide">
              ₺{(Number(product.price) * 30).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
            </span>
            {product.originalPrice && (
              <span className="text-sm font-sans text-foreground/40 line-through">
                ₺{(Number(product.originalPrice) * 30).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
              </span>
            )}
            {discount && <span className="font-sans text-xs text-[#8B1A1A] tracking-widest">%{discount} İndirim</span>}
          </div>

          {/* Color */}
          {product.colors && product.colors.length > 0 && (
            <div className="mb-7">
              <p className="font-sans text-[10px] tracking-[0.3em] uppercase mb-3">
                Renk: <span className="text-foreground/55">{selectedColor ?? product.colors[0]}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => {
                  const hex = COLOR_MAP[color] ?? "#888";
                  const sel = (selectedColor ?? product.colors?.[0]) === color;
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`w-8 h-8 rounded-full relative transition-all duration-200 ${sel ? "ring-2 ring-offset-2 ring-offset-background ring-foreground" : "ring-1 ring-border"}`}
                      style={{ backgroundColor: hex }}
                    >
                      {sel && (
                        <Check className={`w-3.5 h-3.5 absolute inset-0 m-auto ${["#FFFFFF","#FAF8F3","#F5F0E8"].includes(hex) ? "text-black" : "text-white"}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-7">
              <div className="flex items-center justify-between mb-3">
                <p className={`font-sans text-[10px] tracking-[0.3em] uppercase ${sizeError ? "text-[#8B1A1A]" : ""}`}>
                  Beden: <span className="text-foreground/55">{selectedSize ?? "Seçiniz"}</span>
                </p>
                <button
                  onClick={() => setSizeGuideOpen((o) => !o)}
                  className="flex items-center gap-1 font-sans text-[10px] tracking-[0.2em] uppercase text-foreground/35 hover:text-foreground transition-colors"
                >
                  <Ruler className="w-3 h-3" />Beden Rehberi
                </button>
              </div>

              <AnimatePresence>
                {sizeError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2 bg-[#8B1A1A]/10 border border-[#8B1A1A]/30 px-3 py-2.5 mb-3"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-[#8B1A1A] shrink-0" />
                    <p className="font-sans text-[10px] tracking-widest uppercase text-[#8B1A1A]">Lütfen beden seçiniz</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => (
                  <motion.button
                    key={size}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    className={`py-3 border font-sans text-xs tracking-[0.15em] uppercase transition-all duration-200 ${
                      selectedSize === size
                        ? "border-foreground bg-foreground text-background"
                        : "border-border/40 text-foreground/60 hover:border-foreground/60 hover:text-foreground"
                    }`}
                  >
                    {size}
                  </motion.button>
                ))}
              </div>

              <AnimatePresence>
                {sizeGuideOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 border border-border/25 p-4">
                      <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40 mb-3">Beden Tablosu (cm)</p>
                      <table className="w-full text-xs font-sans">
                        <thead>
                          <tr className="border-b border-border/20">
                            {["Beden","Göğüs","Bel","Kalça"].map((h) => (
                              <th key={h} className="py-1.5 text-left tracking-widest uppercase text-foreground/30 font-normal">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[["XS","80-84","60-64","86-90"],["S","84-88","64-68","90-94"],["M","88-92","68-72","94-98"],["L","92-96","72-76","98-102"],["XL","96-100","76-80","102-106"],["XXL","100-106","80-86","106-112"]].map(([s,g,b,k]) => (
                            <tr key={s} className="border-b border-border/15">
                              <td className="py-1.5 text-foreground/75">{s}</td>
                              <td className="py-1.5 text-foreground/50">{g}</td>
                              <td className="py-1.5 text-foreground/50">{b}</td>
                              <td className="py-1.5 text-foreground/50">{k}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6 flex items-center gap-4">
            <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40">Adet</span>
            <div className="flex items-center border border-border/35">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center text-foreground/50 hover:text-foreground transition-colors">−</button>
              <span className="w-9 text-center font-sans text-sm tracking-widest">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="w-9 h-9 flex items-center justify-center text-foreground/50 hover:text-foreground transition-colors">+</button>
            </div>
          </div>

          {/* CTA */}
          <motion.button
            onClick={handleAddToCart}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-4 font-sans text-xs uppercase tracking-[0.3em] transition-all duration-500 flex items-center justify-center gap-2 ${
              addedToCart
                ? "bg-[#1a4a1a] text-white"
                : sizeError
                ? "bg-[#8B1A1A]/10 border-2 border-[#8B1A1A] text-[#8B1A1A]"
                : "bg-foreground text-background hover:bg-foreground/80"
            }`}
          >
            <AnimatePresence mode="wait">
              {addedToCart ? (
                <motion.span key="added" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
                  <Check className="w-4 h-4" />Sepete Eklendi
                </motion.span>
              ) : (
                <motion.span key="add" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />Sepete Ekle
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <p className="font-sans text-[10px] tracking-widest uppercase text-foreground/25 text-center mt-2">
            Ücretsiz kargo — 3-5 iş günü teslimat
          </p>

          {/* Details accordion */}
          <div className="mt-6 border-t border-border/20">
            <button
              onClick={() => setDetailsOpen((o) => !o)}
              className="w-full flex items-center justify-between py-4 font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/55 hover:text-foreground transition-colors"
            >
              Ürün Detayları
              {detailsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {detailsOpen && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <p className="pb-4 font-serif text-sm leading-relaxed text-foreground/55">
                    {product.description ?? "Modern siluet için tasarlanmış, özenle seçilmiş kumaşlardan üretilmiş avant-garde bir parça."}
                  </p>
                  <ul className="pb-5 flex flex-col gap-1.5">
                    {["İtalya menşeli premium kumaş","Kuru temizleme önerilir","%100 sürdürülebilir üretim","Seri numarası ile özgünlük garantisi"].map((item) => (
                      <li key={item} className="flex items-center gap-2 font-sans text-[11px] text-foreground/40 tracking-wide">
                        <div className="w-1 h-1 rounded-full bg-foreground/25 shrink-0" />{item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="border-t border-border/20 py-3.5 flex justify-between font-sans text-[10px] tracking-[0.2em] uppercase text-foreground/30">
              <span>İade & Değişim</span><span>30 gün ücretsiz</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ══ EDITORIAL PHOTO GRID ══ */}
      <section ref={galleryRef} className="grid grid-cols-1 md:grid-cols-2 gap-1">
        {gallery.slice(1, 5).map((img, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className={`relative overflow-hidden ${i === 0 ? "md:col-span-2 h-[70vh]" : "h-[55vh]"}`}
          >
            <motion.img
              src={img}
              alt={`${product.name} — görsel ${i + 2}`}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.8 }}
            />
            {i === 0 && (
              <div className="absolute inset-0 bg-black/30 flex items-end p-10">
                <motion.p
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="font-serif text-2xl md:text-4xl italic text-white max-w-xl leading-relaxed"
                >
                  "Giyinmek bir dil seçmektir."
                </motion.p>
              </div>
            )}
          </motion.div>
        ))}
      </section>

      {/* ══ REVIEWS ══ */}
      <section className="py-24 px-8 md:px-12 max-w-[1200px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-12">
          <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/35 mb-3">Değerlendirmeler</p>
          <div className="flex items-end gap-6">
            <h2 className="text-4xl font-serif uppercase tracking-widest leading-none">Yorumlar</h2>
            <div className="flex items-center gap-2 pb-1">
              <StarRow rating={avgRating} />
              <span className="font-sans text-sm text-foreground/50">{avgRating}.0 / 5</span>
              <span className="font-sans text-xs text-foreground/30">({MOCK_REVIEWS.length} yorum)</span>
            </div>
          </div>
        </motion.div>

        <div className="mb-12 flex flex-col gap-2 max-w-xs">
          {[5,4,3,2,1].map((star) => {
            const count = MOCK_REVIEWS.filter((r) => r.rating === star).length;
            const pct = Math.round((count / MOCK_REVIEWS.length) * 100);
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="font-sans text-xs text-foreground/40 w-4">{star}</span>
                <Star className="w-3 h-3 fill-[#C8B89A] stroke-[#C8B89A]" />
                <div className="flex-1 h-1 bg-border/30 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1*(5-star) }} className="h-full bg-[#C8B89A]" />
                </div>
                <span className="font-sans text-[10px] text-foreground/30 w-8">{pct}%</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MOCK_REVIEWS.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="border border-border/25 p-6 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-sans text-sm tracking-wide">{review.name}</p>
                  <p className="font-sans text-[10px] text-foreground/30 tracking-widest">{review.date}</p>
                </div>
                <StarRow rating={review.rating} />
              </div>
              <p className="font-serif text-sm leading-relaxed text-foreground/65">{review.text}</p>
              {review.verified && (
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#C8B89A]" />
                  <span className="font-sans text-[10px] tracking-widest uppercase text-foreground/30">Onaylı Alım</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══ SIMILAR PRODUCTS ══ */}
      {related.length > 0 && (
        <section className="py-24 px-8 md:px-12 max-w-[1600px] mx-auto border-t border-border/20">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-12">
            <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/35 mb-3">
              {product.categoryName} kategorisinden
            </p>
            <h2 className="text-3xl md:text-4xl font-serif uppercase tracking-widest leading-none">Benzer Parçalar</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 gap-y-12">
            {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      {/* Mobile sticky CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-xl border-t border-border/20 p-3 flex gap-3">
        <div className="flex-1 text-center py-1">
          <p className="font-sans text-[10px] tracking-widest uppercase text-foreground/35">{selectedSize ? `Beden: ${selectedSize}` : "Beden seçiniz"}</p>
          <p className="font-serif text-sm">₺{(Number(product.price) * 30).toLocaleString("tr-TR")}</p>
        </div>
        <button onClick={handleAddToCart} className="flex-[2] bg-foreground text-background py-3 font-sans text-xs uppercase tracking-widest flex items-center justify-center gap-2">
          <ShoppingBag className="w-4 h-4" />Sepete Ekle
        </button>
      </div>
    </div>
  );
}

/* ─── AutoSlide component ─── */
function AutoSlide({
  gallery, active, paused, interval, onNext,
}: {
  gallery: string[];
  active: number;
  paused: boolean;
  interval: number;
  onNext: () => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (gallery.length <= 1 || paused) return;
    timerRef.current = setTimeout(() => { onNext(); }, interval);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active, paused, gallery.length, interval, onNext]);

  return null;
}

/* ─── SlideProgress — thin progress bar at bottom ─── */
function SlideProgress({ duration }: { duration: number }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 z-10 overflow-hidden">
      <motion.div
        className="h-full bg-white/50"
        initial={{ width: "0%" }}
        animate={{ width: "100%" }}
        transition={{ duration: duration / 1000, ease: "linear" }}
      />
    </div>
  );
}
