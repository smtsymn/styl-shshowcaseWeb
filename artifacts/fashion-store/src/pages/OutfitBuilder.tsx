import { useState, useEffect, useCallback } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { useCart } from "@/contexts/CartContext";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  ShoppingBag, Heart, Save, Trash2, Share2, Plus, X,
  ChevronDown, RotateCcw, Check, Sparkles
} from "lucide-react";
import { Link } from "wouter";

/* ─── types ─── */
interface OutfitSlot {
  key: string;
  label: string;
  emoji: string;
  categories: string[];
  product: ProductItem | null;
}

interface ProductItem {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  categoryName: string;
  colors: string[];
  sizes: string[];
}

interface SavedOutfit {
  id: string;
  name: string;
  slots: OutfitSlot[];
  createdAt: number;
}

/* ─── constants ─── */
const INITIAL_SLOTS: OutfitSlot[] = [
  { key: "outer",    label: "Dış Giyim",    emoji: "🧥", categories: ["Outerwear", "Mont & Kaban", "Ceket & Blazer"], product: null },
  { key: "top",      label: "Üst",          emoji: "👕", categories: ["T-Shirt", "Gömlek", "Kazak & Hırka", "Sweatshirt", "Elbise"], product: null },
  { key: "bottom",   label: "Alt",          emoji: "👖", categories: ["Pantolon", "Etek", "Şort", "Eşofman"], product: null },
  { key: "shoes",    label: "Ayakkabı",     emoji: "👟", categories: ["Ayakkabı"], product: null },
  { key: "bag",      label: "Çanta",        emoji: "👜", categories: ["Çanta", "Accessories"], product: null },
];

const CAT_TR: Record<string, string> = {
  "T-Shirt": "T-Shirt", Gömlek: "Gömlek", Pantolon: "Pantolon", Elbise: "Elbise",
  "Mont & Kaban": "Mont & Kaban", "Kazak & Hırka": "Kazak & Hırka",
  Sweatshirt: "Sweatshirt", Eşofman: "Eşofman", "Ceket & Blazer": "Ceket & Blazer",
  Etek: "Etek", Şort: "Şort", Çanta: "Çanta", Ayakkabı: "Ayakkabı",
  "Spor Giyim": "Spor Giyim", Outerwear: "Dış Giyim", Accessories: "Aksesuar",
  Women: "Kadın", Men: "Erkek",
};

/* ─── helpers ─── */
function getOutfitTotal(slots: OutfitSlot[]) {
  return slots.reduce((s, slot) => s + (slot.product ? slot.product.price * 30 : 0), 0);
}

function OutfitSlotCard({
  slot, active, onSelect, onRemove,
}: {
  slot: OutfitSlot;
  active: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      onClick={onSelect}
      className={`relative border cursor-pointer transition-all duration-300 group ${
        active
          ? "border-foreground shadow-lg shadow-foreground/5"
          : slot.product
          ? "border-border/40 hover:border-foreground/50"
          : "border-dashed border-border/30 hover:border-foreground/30"
      }`}
    >
      {slot.product ? (
        <>
          <div className="aspect-[3/4] overflow-hidden bg-secondary/10">
            <motion.img
              src={slot.product.imageUrl}
              alt={slot.product.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="p-3">
            <p className="font-serif text-xs tracking-wide leading-tight truncate">{slot.product.name}</p>
            <p className="font-sans text-[10px] text-foreground/40 mt-0.5">
              ₺{(slot.product.price * 30).toLocaleString("tr-TR")}
            </p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="absolute top-2 right-2 w-6 h-6 bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
          >
            <X className="w-3 h-3" />
          </button>
          {active && <div className="absolute inset-0 ring-2 ring-foreground pointer-events-none" />}
        </>
      ) : (
        <div className="aspect-[3/4] flex flex-col items-center justify-center gap-2 text-foreground/25">
          <span className="text-3xl">{slot.emoji}</span>
          <div className="flex items-center gap-1">
            <Plus className="w-3 h-3" />
            <span className="font-sans text-[10px] tracking-widest uppercase">{slot.label}</span>
          </div>
          {active && <span className="font-sans text-[9px] tracking-widest uppercase text-foreground/40 mt-1">Seçiliyor...</span>}
        </div>
      )}
    </motion.div>
  );
}

export default function OutfitBuilder() {
  const [slots, setSlots] = useState<OutfitSlot[]>(INITIAL_SLOTS);
  const [activeSlotKey, setActiveSlotKey] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [outfitName, setOutfitName] = useState("Kombenim");
  const [savedMsg, setSavedMsg] = useState(false);
  const [addedAll, setAddedAll] = useState(false);
  const [savedPanelOpen, setSavedPanelOpen] = useState(false);
  const { addToCart } = useCart();

  // Load saved outfits from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("noir_outfits");
      if (saved) setSavedOutfits(JSON.parse(saved));
    } catch {}
  }, []);

  const activeSlot = slots.find((s) => s.key === activeSlotKey);
  const allowedCats = activeSlot?.categories ?? [];

  // Determine which category to fetch
  const fetchCat = activeCategory ?? allowedCats[0] ?? null;
  const { data: products, isLoading } = useListProducts(
    fetchCat ? { category: fetchCat } : {},
    { query: { enabled: !!fetchCat, queryKey: ['products', 'list', fetchCat] } }
  );

  const selectSlot = (key: string) => {
    setActiveSlotKey((prev) => {
      if (prev === key) return null;
      const slot = slots.find((s) => s.key === key);
      setActiveCategory(slot?.categories[0] ?? null);
      return key;
    });
  };

  const assignProduct = (product: ProductItem) => {
    if (!activeSlotKey) return;
    setSlots((prev) =>
      prev.map((s) => s.key === activeSlotKey ? { ...s, product } : s)
    );
    // Auto-advance to next empty slot
    const idx = slots.findIndex((s) => s.key === activeSlotKey);
    const nextEmpty = slots.slice(idx + 1).find((s) => !s.product) ?? slots.slice(0, idx).find((s) => !s.product);
    if (nextEmpty) {
      setActiveSlotKey(nextEmpty.key);
      setActiveCategory(nextEmpty.categories[0] ?? null);
    } else {
      setActiveSlotKey(null);
    }
  };

  const removeProduct = (key: string) => {
    setSlots((prev) => prev.map((s) => s.key === key ? { ...s, product: null } : s));
  };

  const resetOutfit = () => {
    setSlots(INITIAL_SLOTS.map((s) => ({ ...s, product: null })));
    setActiveSlotKey(null);
  };

  const saveOutfit = () => {
    const filled = slots.filter((s) => s.product);
    if (filled.length === 0) return;
    const outfit: SavedOutfit = {
      id: Date.now().toString(),
      name: outfitName || "Kombenim",
      slots: [...slots],
      createdAt: Date.now(),
    };
    const updated = [outfit, ...savedOutfits].slice(0, 10);
    setSavedOutfits(updated);
    localStorage.setItem("noir_outfits", JSON.stringify(updated));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const loadOutfit = (outfit: SavedOutfit) => {
    setSlots(outfit.slots);
    setActiveSlotKey(null);
    setSavedPanelOpen(false);
  };

  const deleteOutfit = (id: string) => {
    const updated = savedOutfits.filter((o) => o.id !== id);
    setSavedOutfits(updated);
    localStorage.setItem("noir_outfits", JSON.stringify(updated));
  };

  const addAllToCart = () => {
    slots.forEach((slot) => {
      if (slot.product) {
        addToCart({
          id: slot.product.id,
          name: slot.product.name,
          price: slot.product.price,
          imageUrl: slot.product.imageUrl,
          size: slot.product.sizes?.[2] ?? slot.product.sizes?.[0] ?? "M",
          color: slot.product.colors?.[0] ?? "Black",
        });
      }
    });
    setAddedAll(true);
    setTimeout(() => setAddedAll(false), 2500);
  };

  const filledCount = slots.filter((s) => s.product).length;
  const total = getOutfitTotal(slots);

  return (
    <div className="min-h-screen bg-background pt-24">
      {/* Header */}
      <div className="max-w-[1600px] mx-auto px-8 md:px-12 pt-10 pb-8 border-b border-border/20">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-foreground/35 mb-2">NOIR Studio</p>
            <h1 className="text-5xl md:text-6xl font-serif uppercase tracking-[0.12em] leading-none">Kombin<br />Oluşturucu</h1>
          </div>
          <p className="font-sans text-sm text-foreground/40 max-w-xs leading-relaxed">
            Beğendiğin parçaları slotlara sürükle, kombinini kaydet ve sepete ekle.
          </p>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex flex-col xl:flex-row gap-0">
        {/* ─── LEFT: Outfit canvas ─── */}
        <div className="xl:w-[420px] shrink-0 border-r border-border/20 p-8 flex flex-col gap-6">
          {/* Outfit name */}
          <div className="flex items-center gap-3">
            <input
              value={outfitName}
              onChange={(e) => setOutfitName(e.target.value)}
              className="flex-1 bg-transparent border-b border-border/30 pb-1 font-serif text-lg tracking-wide focus:outline-none focus:border-foreground/60 transition-colors"
              placeholder="Kombin adı..."
            />
            <button onClick={resetOutfit} title="Sıfırla" className="text-foreground/30 hover:text-foreground transition-colors">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Slot grid */}
          <div className="grid grid-cols-2 gap-3">
            {slots.map((slot) => (
              <div key={slot.key} className={slot.key === "bag" ? "col-span-1" : ""}>
                <OutfitSlotCard
                  slot={slot}
                  active={activeSlotKey === slot.key}
                  onSelect={() => selectSlot(slot.key)}
                  onRemove={() => removeProduct(slot.key)}
                />
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="border border-border/20 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40">Toplam</span>
              <span className="font-serif text-xl">₺{total.toLocaleString("tr-TR")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/30">{filledCount}/5 parça seçildi</span>
              <div className="flex gap-1">
                {slots.map((s) => (
                  <div key={s.key} className={`w-1.5 h-1.5 rounded-full transition-colors ${s.product ? "bg-[#C8B89A]" : "bg-border/30"}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <motion.button
              onClick={addAllToCart}
              disabled={filledCount === 0}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-foreground text-background py-3.5 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/80 transition-colors flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <AnimatePresence mode="wait">
                {addedAll ? (
                  <motion.span key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                    <Check className="w-4 h-4" />Sepete Eklendi
                  </motion.span>
                ) : (
                  <motion.span key="add" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" />Tümünü Sepete Ekle
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <div className="flex gap-2">
              <button
                onClick={saveOutfit}
                disabled={filledCount === 0}
                className="flex-1 border border-border/35 py-3 font-sans text-xs uppercase tracking-widest hover:border-foreground/50 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-30"
              >
                {savedMsg ? <Check className="w-3.5 h-3.5 text-[#C8B89A]" /> : <Save className="w-3.5 h-3.5" />}
                {savedMsg ? "Kaydedildi" : "Kaydet"}
              </button>
              <button
                onClick={() => setSavedPanelOpen((o) => !o)}
                className={`flex-1 border py-3 font-sans text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 ${
                  savedPanelOpen ? "border-foreground text-foreground" : "border-border/35 hover:border-foreground/50"
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                Kayıtlı{savedOutfits.length > 0 && ` (${savedOutfits.length})`}
              </button>
            </div>
          </div>

          {/* Saved outfits panel */}
          <AnimatePresence>
            {savedPanelOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="border border-border/20 divide-y divide-border/15">
                  {savedOutfits.length === 0 ? (
                    <p className="text-center py-5 font-sans text-[10px] tracking-widest uppercase text-foreground/25">
                      Henüz kombinim yok
                    </p>
                  ) : (
                    savedOutfits.map((outfit) => (
                      <div key={outfit.id} className="flex items-center gap-3 p-3 hover:bg-secondary/10 transition-colors group">
                        {/* Micro preview */}
                        <div className="flex gap-0.5 shrink-0">
                          {outfit.slots.filter((s) => s.product).slice(0, 3).map((s) => (
                            <div key={s.key} className="w-7 h-9 overflow-hidden bg-secondary/20">
                              <img src={s.product!.imageUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-sm truncate">{outfit.name}</p>
                          <p className="font-sans text-[9px] text-foreground/30 tracking-widest">
                            {outfit.slots.filter((s) => s.product).length} parça · ₺{getOutfitTotal(outfit.slots).toLocaleString("tr-TR")}
                          </p>
                        </div>
                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => loadOutfit(outfit)} className="text-foreground/40 hover:text-foreground transition-colors text-[10px] font-sans uppercase tracking-widest">Yükle</button>
                          <button onClick={() => deleteOutfit(outfit.id)} className="text-foreground/25 hover:text-[#8B1A1A] transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── RIGHT: Product browser ─── */}
        <div className="flex-1 min-w-0 flex flex-col">
          {!activeSlotKey ? (
            <div className="flex-1 flex flex-col items-center justify-center py-32 text-center">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="w-12 h-12 text-[#C8B89A]/40 mx-auto mb-5" />
              </motion.div>
              <p className="font-serif text-2xl tracking-widest text-foreground/30 mb-2">Kombine Başla</p>
              <p className="font-sans text-xs text-foreground/20 tracking-widest uppercase">Soldan bir slot seç</p>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* Browser header */}
              <div className="px-8 pt-6 pb-4 border-b border-border/20 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{activeSlot?.emoji}</span>
                  <div>
                    <p className="font-serif text-lg tracking-wide">{activeSlot?.label}</p>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-foreground/30">Ürün seç</p>
                  </div>
                </div>
                {/* Category tabs */}
                <div className="flex gap-1.5 flex-wrap">
                  {allowedCats.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 font-sans text-[10px] tracking-widest uppercase border transition-colors ${
                        (activeCategory ?? allowedCats[0]) === cat
                          ? "border-foreground text-foreground"
                          : "border-border/30 text-foreground/40 hover:border-foreground/40"
                      }`}
                    >
                      {CAT_TR[cat] ?? cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product grid */}
              <div className="flex-1 overflow-y-auto p-6">
                {isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                    {[...Array(10)].map((_, i) => (
                      <div key={i}>
                        <div className="aspect-[3/4] bg-secondary/20 animate-pulse mb-2" />
                        <div className="h-3 w-3/4 bg-secondary/15 animate-pulse" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4"
                    initial="hidden"
                    animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.04 } }, hidden: {} }}
                  >
                    {(Array.isArray(products) ? products : []).map((product) => {
                      const isSelected = slots.some((s) => s.product?.id === product.id);
                      return (
                        <motion.div
                          key={product.id}
                          variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
                          transition={{ duration: 0.4 }}
                          whileHover={{ y: -3 }}
                          onClick={() => !isSelected && assignProduct({
                            id: product.id,
                            name: product.name,
                            price: Number(product.price),
                            imageUrl: product.imageUrl,
                            categoryName: product.categoryName ?? "",
                            colors: (product.colors as string[]) ?? [],
                            sizes: product.sizes ?? [],
                          })}
                          className={`cursor-pointer relative group ${isSelected ? "opacity-40 cursor-not-allowed" : ""}`}
                        >
                          <div className="relative aspect-[3/4] overflow-hidden bg-secondary/10 mb-2">
                            <motion.img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              whileHover={{ scale: 1.05 }}
                              transition={{ duration: 0.4 }}
                            />
                            {isSelected && (
                              <div className="absolute inset-0 bg-foreground/20 flex items-center justify-center">
                                <Check className="w-6 h-6 text-white" />
                              </div>
                            )}
                            {!isSelected && (
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 bg-background/80 backdrop-blur flex items-center justify-center">
                                  <Plus className="w-4 h-4" />
                                </div>
                              </div>
                            )}
                          </div>
                          <p className="font-serif text-xs tracking-wide leading-tight truncate">{product.name}</p>
                          <p className="font-sans text-[10px] text-foreground/40 mt-0.5">
                            ₺{(Number(product.price) * 30).toLocaleString("tr-TR")}
                          </p>
                        </motion.div>
                      );
                    })}
                    {(products ?? []).length === 0 && !isLoading && (
                      <div className="col-span-full py-20 text-center">
                        <p className="font-sans text-xs text-foreground/25 tracking-widest uppercase">Bu kategoride ürün yok</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
