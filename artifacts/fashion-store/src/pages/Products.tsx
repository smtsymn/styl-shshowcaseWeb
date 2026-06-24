import { useState, useEffect, useMemo } from "react";
import { useSearch, useLocation, Link } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, ChevronDown, ChevronUp, X, ChevronRight } from "lucide-react";

/* ─── constants ─── */
const CAT_TR: Record<string, string> = {
  Women: "Kadın", Men: "Erkek", Outerwear: "Dış Giyim", Accessories: "Aksesuar",
  "T-Shirt": "T-Shirt", Gömlek: "Gömlek", Pantolon: "Pantolon", Elbise: "Elbise",
  "Mont & Kaban": "Mont & Kaban", "Kazak & Hırka": "Kazak & Hırka",
  Sweatshirt: "Sweatshirt", Eşofman: "Eşofman", "Ceket & Blazer": "Ceket & Blazer",
  Etek: "Etek", Şort: "Şort", Çanta: "Çanta", Ayakkabı: "Ayakkabı",
  "Spor Giyim": "Spor Giyim",
};

const GENDER_TR: Record<string, string> = { women: "Kadın", men: "Erkek" };

const COLOR_MAP: Record<string, string> = {
  Black: "#0A0A0A", "Deep Navy": "#1a1f3c", Ivory: "#F5F0E8",
  "Off-White": "#FAF8F3", White: "#FFFFFF", Charcoal: "#36454F",
  Camel: "#C19A6B", Stone: "#C8B89A", Tan: "#D2B48C", Brown: "#7B3F00",
  Graphite: "#474747", Navy: "#003153",
};

const ALL_SIZES = ["XS","S","M","L","XL","XXL","28","30","32","34","36","One Size"];
const ALL_COLORS = Object.keys(COLOR_MAP);
const SORT_OPTIONS = [
  { value: "default", label: "Önerilen" },
  { value: "price_asc", label: "Fiyat: Düşükten Yükseğe" },
  { value: "price_desc", label: "Fiyat: Yüksekten Düşüğe" },
  { value: "name_asc", label: "A-Z" },
];

function FilterAccordion({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/20">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-4 font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/60 hover:text-foreground transition-colors"
      >
        {title}
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Products() {
  const search = useSearch(); // wouter hook — tracks full query string reactively
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 15000]);
  const [sortBy, setSortBy] = useState("default");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  // Parse params from the reactive search string
  const params = new URLSearchParams(search);
  const selectedCategory = params.get("category") ?? undefined;
  const selectedGender = params.get("gender") ?? undefined;

  // Reset filters when URL changes
  useEffect(() => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange([0, 15000]);
    setSortBy("default");
    setVisibleCount(24);
  }, [search]);

  const { data: categories } = useListCategories();

  // Fetch — use gender OR category filter
  const fetchParams = selectedGender
    ? { gender: selectedGender } as Record<string, string>
    : selectedCategory
    ? { category: selectedCategory }
    : {};

  // Use the raw hook but pass extra params via URL if gender
  const { data: rawProducts, isLoading } = useListProducts(
    selectedCategory ? { category: selectedCategory } : {}
  );

  // For gender filtering we fetch separately via custom fetch since the hook doesn't support gender yet
  const [genderProducts, setGenderProducts] = useState<typeof rawProducts>(undefined);
  const [genderLoading, setGenderLoading] = useState(false);

  useEffect(() => {
    if (!selectedGender) { setGenderProducts(undefined); return; }
    setGenderLoading(true);
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    fetch(`${base}/api/products?gender=${encodeURIComponent(selectedGender)}`)
      .then((r) => r.json())
      .then((data) => setGenderProducts(data))
      .catch(() => setGenderProducts([]))
      .finally(() => setGenderLoading(false));
  }, [selectedGender]);

  const sourceProducts = selectedGender ? genderProducts : rawProducts;
  const loading = selectedGender ? genderLoading : isLoading;

  /* client-side filter + sort */
  const products = useMemo(() => {
    let list = sourceProducts ?? [];
    if (selectedSizes.length > 0) {
      list = list.filter((p) => (p.sizes ?? []).some((s) => selectedSizes.includes(s)));
    }
    if (selectedColors.length > 0) {
      list = list.filter((p) => (p.colors ?? []).some((c) => selectedColors.includes(c)));
    }
    list = list.filter((p) => {
      const price = Number(p.price) * 30;
      return price >= priceRange[0] && price <= priceRange[1];
    });
    if (sortBy === "price_asc") list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === "price_desc") list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === "name_asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "tr"));
    return list;
  }, [sourceProducts, selectedSizes, selectedColors, priceRange, sortBy]);

  const toggleSize = (s: string) =>
    setSelectedSizes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  const toggleColor = (c: string) =>
    setSelectedColors((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const activeFilterCount =
    selectedSizes.length + selectedColors.length + (priceRange[0] > 0 || priceRange[1] < 15000 ? 1 : 0);

  const heading = selectedGender
    ? GENDER_TR[selectedGender] ?? selectedGender
    : selectedCategory
    ? (CAT_TR[selectedCategory] ?? selectedCategory)
    : "Tüm Parçalar";

  // Navigate helper that works with wouter
  const go = (url: string) => { window.history.pushState({}, "", url); window.dispatchEvent(new PopStateEvent("popstate")); };

  const Sidebar = () => (
    <aside className="flex flex-col gap-0">
      <FilterAccordion title="Cinsiyet">
        <div className="flex flex-col gap-0">
          {[
            { label: "Tüm Parçalar", url: "/products" },
            { label: "Kadın", url: "/products?gender=women" },
            { label: "Erkek", url: "/products?gender=men" },
          ].map(({ label, url }) => {
            const active = url === "/products"
              ? !selectedGender && !selectedCategory
              : url.includes("gender=women")
              ? selectedGender === "women"
              : selectedGender === "men";
            return (
              <button
                key={label}
                onClick={() => go(url)}
                className={`flex items-center justify-between py-2 font-sans text-xs tracking-wide text-left transition-colors ${active ? "text-foreground" : "text-foreground/45 hover:text-foreground"}`}
              >
                <span>{label}</span>
                {active && <ChevronRight className="w-3 h-3" />}
              </button>
            );
          })}
        </div>
      </FilterAccordion>

      <FilterAccordion title="Kategori">
        <div className="flex flex-col gap-0">
          <button
            onClick={() => go("/products")}
            className={`flex items-center justify-between py-2 font-sans text-xs tracking-wide text-left transition-colors ${!selectedCategory && !selectedGender ? "text-foreground" : "text-foreground/45 hover:text-foreground"}`}
          >
            <span>Tüm Kategoriler</span>
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => go(`/products?category=${encodeURIComponent(cat.name)}`)}
              className={`flex items-center justify-between py-2 font-sans text-xs tracking-wide text-left transition-colors ${selectedCategory === cat.name ? "text-foreground" : "text-foreground/45 hover:text-foreground"}`}
            >
              <span>{CAT_TR[cat.name] ?? cat.name}</span>
              <span className={`text-[10px] ${selectedCategory === cat.name ? "text-foreground/40" : "text-foreground/20"}`}>
                {cat.productCount}
              </span>
            </button>
          ))}
        </div>
      </FilterAccordion>

      <FilterAccordion title="Beden" defaultOpen={true}>
        <div className="grid grid-cols-3 gap-1.5">
          {ALL_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => toggleSize(size)}
              className={`py-2 border font-sans text-[10px] tracking-[0.15em] uppercase transition-all duration-200 ${
                selectedSizes.includes(size)
                  ? "border-foreground bg-foreground text-background"
                  : "border-border/35 text-foreground/50 hover:border-foreground/50 hover:text-foreground"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterAccordion>

      <FilterAccordion title="Renk" defaultOpen={true}>
        <div className="flex flex-wrap gap-2.5">
          {ALL_COLORS.map((color) => {
            const sel = selectedColors.includes(color);
            return (
              <button
                key={color}
                title={color}
                onClick={() => toggleColor(color)}
                className={`w-7 h-7 rounded-full transition-all duration-200 ${sel ? "ring-2 ring-offset-2 ring-offset-background ring-foreground" : "ring-1 ring-border/50"}`}
                style={{ backgroundColor: COLOR_MAP[color] }}
              />
            );
          })}
        </div>
        {selectedColors.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {selectedColors.map((c) => (
              <span key={c} className="flex items-center gap-1 bg-border/20 px-2 py-1 font-sans text-[10px] tracking-wide">
                {c}
                <button onClick={() => toggleColor(c)}><X className="w-2.5 h-2.5" /></button>
              </span>
            ))}
          </div>
        )}
      </FilterAccordion>

      <FilterAccordion title="Fiyat Aralığı" defaultOpen={false}>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-foreground/35 mb-1.5">Min (₺)</p>
            <input
              type="number"
              value={priceRange[0]}
              onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
              className="w-full bg-transparent border border-border/35 px-3 py-2 font-sans text-xs focus:outline-none focus:border-foreground/50"
            />
          </div>
          <div className="w-4 h-px bg-border/40 mt-5" />
          <div className="flex-1">
            <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-foreground/35 mb-1.5">Max (₺)</p>
            <input
              type="number"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
              className="w-full bg-transparent border border-border/35 px-3 py-2 font-sans text-xs focus:outline-none focus:border-foreground/50"
            />
          </div>
        </div>
      </FilterAccordion>

      {activeFilterCount > 0 && (
        <button
          onClick={() => { setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 15000]); }}
          className="mt-4 font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40 hover:text-foreground transition-colors flex items-center gap-1.5"
        >
          <X className="w-3 h-3" />Filtreleri Temizle ({activeFilterCount})
        </button>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen bg-background pt-24">
      {/* Page header */}
      <div className="px-8 md:px-12 pt-10 pb-8 border-b border-border/20 max-w-[1600px] mx-auto">
        <motion.div
          key={heading}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {(selectedGender || selectedCategory) && (
            <div className="flex items-center gap-2 text-[10px] font-sans tracking-[0.25em] uppercase text-foreground/35 mb-4">
              <button onClick={() => go("/products")} className="hover:text-foreground transition-colors">Tümü</button>
              <span>/</span>
              <span>{heading}</span>
            </div>
          )}
          <h1 className="text-5xl md:text-7xl font-serif uppercase tracking-[0.15em] leading-none">{heading}</h1>
        </motion.div>
      </div>

      {/* Main layout */}
      <div className="max-w-[1600px] mx-auto flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-60 xl:w-72 shrink-0 border-r border-border/20 px-6 pt-8 pb-24 sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto">
          <p className="font-sans text-[9px] tracking-[0.4em] uppercase text-foreground/30 mb-5">Filtrele</p>
          <Sidebar />
        </aside>

        {/* Right: toolbar + grid */}
        <div className="flex-1 min-w-0 px-6 md:px-10 pt-8 pb-24">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden flex items-center gap-2 font-sans text-[10px] tracking-[0.3em] uppercase border border-border/40 px-4 py-2.5 hover:border-foreground/50 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filtrele{activeFilterCount > 0 && ` (${activeFilterCount})`}
              </button>
              <p className="font-sans text-[10px] tracking-widest uppercase text-foreground/30">
                {loading ? "Yükleniyor..." : `${products?.length ?? 0} ürün`}
              </p>
            </div>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border border-border/35 font-sans text-[10px] tracking-widest uppercase px-4 py-2.5 pr-8 appearance-none cursor-pointer focus:outline-none focus:border-foreground/50 hover:border-foreground/50 transition-colors"
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-foreground/40" />
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedSizes.map((s) => (
                <span key={s} className="flex items-center gap-1.5 border border-border/30 px-3 py-1.5 font-sans text-[10px] tracking-widest uppercase">
                  {s} <button onClick={() => toggleSize(s)}><X className="w-2.5 h-2.5" /></button>
                </span>
              ))}
              {selectedColors.map((c) => (
                <span key={c} className="flex items-center gap-1.5 border border-border/30 px-3 py-1.5 font-sans text-[10px] tracking-widest uppercase">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLOR_MAP[c] }} />
                  {c} <button onClick={() => toggleColor(c)}><X className="w-2.5 h-2.5" /></button>
                </span>
              ))}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 gap-y-12">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="aspect-[3/4] bg-secondary/30 animate-pulse" />
                  <div className="h-3 w-2/3 bg-secondary/20 animate-pulse" />
                  <div className="h-3 w-1/3 bg-secondary/15 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (products?.length ?? 0) === 0 ? (
            <div className="py-40 text-center">
              <p className="text-foreground/25 font-sans uppercase tracking-widest text-xs mb-4">Ürün bulunamadı</p>
              <button
                onClick={() => { setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 15000]); go("/products"); }}
                className="font-sans text-[10px] tracking-widest uppercase border-b border-foreground/30 pb-0.5 hover:border-foreground transition-colors"
              >
                Tüm ürünleri göster
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 gap-y-14">
                {products?.slice(0, visibleCount).map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
              {products.length > visibleCount && (
                <div className="flex justify-center mt-16">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + 24)}
                    className="border border-foreground/30 hover:border-foreground bg-transparent hover:bg-foreground hover:text-background px-8 py-3.5 font-sans text-[11px] tracking-[0.25em] uppercase text-foreground/80 hover:text-foreground transition-all duration-300 cursor-pointer"
                  >
                    Daha Fazla Göster
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.35 }}
              className="fixed left-0 top-0 bottom-0 w-[80vw] max-w-sm bg-background z-50 overflow-y-auto p-6 lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <p className="font-sans text-[10px] tracking-[0.4em] uppercase">Filtrele</p>
                <button onClick={() => setMobileSidebarOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <Sidebar />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
