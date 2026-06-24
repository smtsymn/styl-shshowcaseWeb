import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useListProducts } from "@workspace/api-client-react";
import { useCart } from "@/contexts/CartContext";
import {
  X, Plus, ShoppingBag, Save, Check, Sparkles,
  RotateCcw, Trash2,
} from "lucide-react";

/* ─── Types ─── */
interface ProductItem {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  categoryName: string;
  colors: string[];
  sizes: string[];
}

interface OutfitSlot {
  key: SlotKey;
  label: string;
  categories: string[];
  product: ProductItem | null;
}

type SlotKey = "outer" | "top" | "bottom" | "shoes" | "bag";

interface SavedOutfit {
  id: string;
  name: string;
  slots: OutfitSlot[];
  createdAt: number;
}

const INITIAL_SLOTS: OutfitSlot[] = [
  { key: "outer",  label: "Dış Giyim", categories: ["Outerwear","Mont & Kaban","Ceket & Blazer"], product: null },
  { key: "top",    label: "Üst",       categories: ["T-Shirt","Gömlek","Kazak & Hırka","Sweatshirt","Elbise"], product: null },
  { key: "bottom", label: "Alt",       categories: ["Pantolon","Etek","Şort","Eşofman"], product: null },
  { key: "shoes",  label: "Ayakkabı",  categories: ["Ayakkabı"], product: null },
  { key: "bag",    label: "Çanta",     categories: ["Çanta","Accessories"], product: null },
];

const CAT_TR: Record<string, string> = {
  "T-Shirt":"T-Shirt", Gömlek:"Gömlek", Pantolon:"Pantolon", Elbise:"Elbise",
  "Mont & Kaban":"Mont & Kaban", "Kazak & Hırka":"Kazak & Hırka",
  Sweatshirt:"Sweatshirt", Eşofman:"Eşofman", "Ceket & Blazer":"Ceket & Blazer",
  Etek:"Etek", Şort:"Şort", Çanta:"Çanta", Ayakkabı:"Ayakkabı",
  "Spor Giyim":"Spor", Outerwear:"Dış Giyim", Accessories:"Aksesuar",
};

/* ─────────────────────────────────────────────
   SVG MANNEQUIN  (clip-path clothing zones)
   Viewport: 0 0 240 520
───────────────────────────────────────────── */

// Clip-path polygon strings per clothing zone (percentages)
const CLIP_PATHS: Record<SlotKey, string> = {
  // coat: shoulders + arms + torso
  outer:  "polygon(10% 19%, 90% 19%, 98% 24%, 98% 72%, 90% 72%, 90% 28%, 75% 23%, 75% 72%, 25% 72%, 25% 23%, 10% 28%, 2% 72%, 10% 72%, 10% 19%)",
  // shirt: inner torso
  top:    "polygon(25% 22%, 75% 22%, 78% 72%, 22% 72%)",
  // bottom: hips + legs
  bottom: "polygon(20% 72%, 80% 72%, 82% 90%, 62% 90%, 60% 100%, 40% 100%, 38% 90%, 18% 90%)",
  // shoes: feet
  shoes:  "polygon(18% 93%, 42% 93%, 45% 100%, 16% 100%, 55% 93%, 82% 93%, 84% 100%, 56% 100%)",
  // bag: right of figure (drawn separately)
  bag:    "polygon(85% 38%, 100% 38%, 100% 60%, 85% 60%)",
};

function MannequinSVG({
  slots,
  activeKey,
  onZoneClick,
}: {
  slots: OutfitSlot[];
  activeKey: SlotKey | null;
  onZoneClick: (key: SlotKey) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Mouse parallax
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const parent = el.closest("[data-mannequin-area]") as HTMLElement | null;
    const target = parent ?? el;
    const handler = (e: MouseEvent) => {
      const rect = target.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      setTilt({ x: dy * 6, y: dx * -8 });
    };
    target.addEventListener("mousemove", handler);
    return () => target.removeEventListener("mousemove", handler);
  }, []);

  const getSlot = (k: SlotKey) => slots.find(s => s.key === k)!;

  return (
    <div
      ref={containerRef}
      className="relative mx-auto select-none"
      style={{ width: 220, height: 440, perspective: 900 }}
    >
      <motion.div
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: "spring", stiffness: 120, damping: 18, mass: 0.5 }}
        style={{ transformStyle: "preserve-3d", width: "100%", height: "100%", position: "relative" }}
      >
        {/* ── Base silhouette SVG ── */}
        <svg
          viewBox="0 0 240 520"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 0 }}
        >
          {/* Body outline – ghost/wireframe */}
          <g stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.12">
            {/* Head */}
            <ellipse cx="120" cy="42" rx="32" ry="36" />
            {/* Neck */}
            <rect x="108" y="76" width="24" height="22" rx="4" />
            {/* Left shoulder */}
            <path d="M 108 96 Q 70 94 30 110 L 26 290 Q 26 294 30 294 L 56 294 Q 60 294 60 290 L 60 118" />
            {/* Right shoulder */}
            <path d="M 132 96 Q 170 94 210 110 L 214 290 Q 214 294 210 294 L 184 294 Q 180 294 180 290 L 180 118" />
            {/* Torso */}
            <path d="M 60 96 L 60 280 Q 80 292 120 294 Q 160 292 180 280 L 180 96" />
            {/* Hip */}
            <path d="M 56 280 Q 80 298 120 300 Q 160 298 184 280 L 188 328 Q 160 340 120 342 Q 80 340 52 328 Z" />
            {/* Left leg */}
            <path d="M 52 328 Q 68 340 96 342 L 96 510 Q 96 514 92 514 L 60 514 Q 56 514 56 510 Z" />
            {/* Right leg */}
            <path d="M 188 328 Q 172 340 144 342 L 144 510 Q 144 514 148 514 L 180 514 Q 184 514 184 510 Z" />
          </g>

          {/* Subtle body fill */}
          <g fill="#ffffff" opacity="0.03">
            <ellipse cx="120" cy="42" rx="32" ry="36" />
            <rect x="108" y="76" width="24" height="22" rx="4" />
            <path d="M 30 110 L 26 290 L 60 290 L 60 96 Q 70 94 108 96 L 108 76 Q 96 80 80 90 Q 55 100 30 110 Z" />
            <path d="M 210 110 L 214 290 L 180 290 L 180 96 Q 170 94 132 96 L 132 76 Q 144 80 160 90 Q 185 100 210 110 Z" />
            <path d="M 60 96 L 60 280 Q 80 292 120 294 Q 160 292 180 280 L 180 96 Z" />
            <path d="M 56 280 Q 80 298 120 300 Q 160 298 184 280 L 188 328 Q 160 340 120 342 Q 80 340 52 328 Z" />
            <path d="M 52 328 Q 68 340 96 342 L 96 510 L 56 510 Z" />
            <path d="M 188 328 Q 172 340 144 342 L 144 510 L 184 510 Z" />
          </g>
        </svg>

        {/* ── Clothing zones (clipped product images) ── */}
        {(["outer","top","bottom","shoes"] as SlotKey[]).map((key) => {
          const slot = getSlot(key);
          return (
            <ClothingZone
              key={key}
              slotKey={key}
              slot={slot}
              active={activeKey === key}
              onClick={() => onZoneClick(key)}
              clipPath={CLIP_PATHS[key]}
            />
          );
        })}

        {/* ── Bag zone (floating to the side) ── */}
        <BagZone
          slot={getSlot("bag")}
          active={activeKey === "bag"}
          onClick={() => onZoneClick("bag")}
        />

        {/* ── Hit areas for empty slots (pulsing + icons) ── */}
        {(["outer","top","bottom","shoes","bag"] as SlotKey[]).map((key) => {
          const slot = getSlot(key);
          if (slot.product) return null;
          return (
            <EmptyZoneHint
              key={key}
              slotKey={key}
              active={activeKey === key}
              onClick={() => onZoneClick(key)}
            />
          );
        })}
      </motion.div>
    </div>
  );
}

/* ── A single clothing zone overlay ── */
function ClothingZone({
  slotKey, slot, active, onClick, clipPath,
}: {
  slotKey: SlotKey;
  slot: OutfitSlot;
  active: boolean;
  onClick: () => void;
  clipPath: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="absolute inset-0 w-full h-full"
      style={{ clipPath, zIndex: ZONE_Z[slotKey] }}
      whileTap={{ scale: 0.99 }}
    >
      <AnimatePresence>
        {slot.product && (
          <motion.div
            key={slot.product.id}
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full relative overflow-hidden"
          >
            <img
              src={slot.product.imageUrl}
              alt={slot.product.name}
              className="w-full h-full object-cover"
              style={{ objectPosition: IMG_FOCUS[slotKey] }}
            />
            <div
              className={`absolute inset-0 transition-colors duration-300 ${
                active ? "bg-white/10" : "bg-transparent hover:bg-white/5"
              }`}
            />
            {active && (
              <div className="absolute inset-0 border-2 border-white/60 pointer-events-none" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

const ZONE_Z: Record<SlotKey, number> = { outer: 4, top: 3, bottom: 2, shoes: 2, bag: 5 };
const IMG_FOCUS: Record<SlotKey, string> = {
  outer: "center 15%", top: "center 20%", bottom: "center 60%",
  shoes: "center 90%", bag: "center center",
};

/* ── Bag zone – floating to the right ── */
function BagZone({ slot, active, onClick }: { slot: OutfitSlot; active: boolean; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={`absolute overflow-hidden transition-all duration-300 ${
        active ? "ring-2 ring-white/60" : "ring-1 ring-white/15 hover:ring-white/35"
      }`}
      style={{ right: -56, top: "36%", width: 48, height: 56, zIndex: 5 }}
    >
      <AnimatePresence>
        {slot.product ? (
          <motion.div
            key={slot.product.id}
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <img src={slot.product.imageUrl} alt="" className="w-full h-full object-cover" />
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            animate={{ opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="w-full h-full flex items-center justify-center bg-white/4 text-lg"
          >
            👜
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ── Pulsing hint for empty zones ── */
const ZONE_CENTERS: Record<SlotKey, { top: string; left: string }> = {
  outer:  { top: "38%", left: "50%" },
  top:    { top: "45%", left: "50%" },
  bottom: { top: "72%", left: "50%" },
  shoes:  { top: "93%", left: "30%" },
  bag:    { top: "38%", left: "92%" },
};
const ZONE_ICONS: Record<SlotKey, string> = {
  outer: "🧥", top: "👕", bottom: "👖", shoes: "👟", bag: "👜",
};

function EmptyZoneHint({ slotKey, active, onClick }: {
  slotKey: SlotKey; active: boolean; onClick: () => void;
}) {
  const pos = ZONE_CENTERS[slotKey];
  if (slotKey === "bag") return null; // BagZone handles its own empty state
  return (
    <motion.button
      onClick={onClick}
      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5"
      style={{ top: pos.top, left: pos.left, zIndex: 10 }}
      animate={active ? { opacity: 1 } : { opacity: [0.3, 0.6, 0.3] }}
      transition={active ? {} : { duration: 2.5, repeat: Infinity, delay: slotKey === "top" ? 0.4 : slotKey === "bottom" ? 0.8 : 0 }}
    >
      <span className="text-xl">{ZONE_ICONS[slotKey]}</span>
      {active && (
        <motion.span
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-sans text-[8px] tracking-widest uppercase text-white bg-black/60 px-1.5 py-0.5"
        >
          seç
        </motion.span>
      )}
    </motion.button>
  );
}

/* ─────────────────────────────────────────────
   PRODUCT BROWSER CARD
───────────────────────────────────────────── */
function ProductBrowserCard({ product, isSelected, onClick }: {
  product: ProductItem;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={isSelected ? undefined : onClick}
      className={`cursor-pointer group relative ${isSelected ? "opacity-40 cursor-not-allowed" : ""}`}
    >
      <div className="relative overflow-hidden aspect-[3/4] bg-white/5 mb-1.5">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {isSelected ? (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Check className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 bg-white/90 flex items-center justify-center">
              <Plus className="w-3.5 h-3.5 text-black" />
            </div>
          </div>
        )}
      </div>
      <p className="font-serif text-[11px] leading-tight truncate text-white/80">{product.name}</p>
      <p className="font-sans text-[10px] text-white/35 mt-0.5">
        ₺{Math.round(product.price * 30).toLocaleString("tr-TR")}
      </p>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export function FloatingOutfitBuilder() {
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<OutfitSlot[]>(() =>
    INITIAL_SLOTS.map(s => ({ ...s }))
  );
  const [activeSlotKey, setActiveSlotKey] = useState<SlotKey | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [outfitName, setOutfitName] = useState("Kombenim");
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [savedMsg, setSavedMsg] = useState(false);
  const [addedAll, setAddedAll] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("noir_outfits_v3");
      if (raw) setSavedOutfits(JSON.parse(raw));
    } catch {}
  }, []);

  const persistOutfits = useCallback((outfits: SavedOutfit[]) => {
    setSavedOutfits(outfits);
    localStorage.setItem("noir_outfits_v3", JSON.stringify(outfits));
  }, []);

  const activeSlot = slots.find(s => s.key === activeSlotKey);
  const allowedCats = activeSlot?.categories ?? [];
  const fetchCat = activeCategory ?? allowedCats[0] ?? null;

  const { data: products, isLoading } = useListProducts(
    fetchCat ? { category: fetchCat } : {},
    { query: { enabled: open && !!fetchCat, queryKey: ['products', 'list', fetchCat] } }
  );

  const selectSlot = (key: SlotKey) => {
    setActiveSlotKey(prev => {
      if (prev === key) return null;
      const slot = INITIAL_SLOTS.find(s => s.key === key);
      setActiveCategory(slot?.categories[0] ?? null);
      return key;
    });
  };

  const assignProduct = useCallback((product: ProductItem) => {
    if (!activeSlotKey) return;
    setSlots(prev => {
      const updated = prev.map(s => s.key === activeSlotKey ? { ...s, product } : s);
      // auto-advance to next empty slot
      const idx = updated.findIndex(s => s.key === activeSlotKey);
      const rest = [...updated.slice(idx + 1), ...updated.slice(0, idx)];
      const next = rest.find(s => !s.product && s.key !== activeSlotKey);
      if (next) {
        setTimeout(() => {
          setActiveSlotKey(next.key);
          setActiveCategory(next.categories[0] ?? null);
        }, 0);
      } else {
        setTimeout(() => setActiveSlotKey(null), 0);
      }
      return updated;
    });
  }, [activeSlotKey]);

  const removeProduct = (key: SlotKey) => {
    setSlots(prev => prev.map(s => s.key === key ? { ...s, product: null } : s));
  };

  const reset = () => {
    setSlots(INITIAL_SLOTS.map(s => ({ ...s, product: null })));
    setActiveSlotKey(null);
    setSavedMsg(false);
  };

  const save = () => {
    const filled = slots.filter(s => s.product);
    if (!filled.length) return;
    const outfit: SavedOutfit = {
      id: Date.now().toString(),
      name: outfitName || "Kombenim",
      slots: JSON.parse(JSON.stringify(slots)),
      createdAt: Date.now(),
    };
    persistOutfits([outfit, ...savedOutfits].slice(0, 12));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const loadOutfit = (outfit: SavedOutfit) => {
    setSlots(outfit.slots.map(s => ({ ...s })));
    setActiveSlotKey(null);
    setShowSaved(false);
  };

  const deleteOutfit = (id: string) => {
    persistOutfits(savedOutfits.filter(o => o.id !== id));
  };

  const addAllToCart = () => {
    slots.forEach(slot => {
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

  const filledCount = slots.filter(s => s.product).length;
  const total = slots.reduce((sum, slot) => {
    if (!slot.product) return sum;
    const p = parseFloat(String(slot.product.price));
    return sum + (isNaN(p) ? 0 : p * 30);
  }, 0);

  return (
    <>
      {/* ── Floating bubble ── */}
      <motion.button
        onClick={() => setOpen(true)}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-7 right-7 z-40 w-14 h-14 rounded-full bg-foreground text-background shadow-2xl flex items-center justify-center"
        title="Kombin Oluşturucu"
      >
        <Sparkles className="w-5 h-5" />
        {filledCount > 0 && (
          <motion.span
            key={filledCount}
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#C8B89A] text-black rounded-full font-sans text-[9px] font-bold flex items-center justify-center"
          >
            {filledCount}
          </motion.span>
        )}
      </motion.button>

      {/* ── Overlay panel ── */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-4 md:inset-6 z-50 bg-[#080808] border border-white/8 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/8 shrink-0">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-[#C8B89A]" />
                  <span className="font-serif text-base uppercase tracking-[0.2em]">Kombin Oluşturucu</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowSaved(o => !o)}
                    className={`font-sans text-[10px] tracking-[0.25em] uppercase px-3 py-1.5 border transition-colors ${showSaved ? "border-white/50 text-white" : "border-white/15 text-white/40 hover:border-white/35"}`}
                  >
                    Kayıtlılar{savedOutfits.length > 0 ? ` (${savedOutfits.length})` : ""}
                  </button>
                  <button onClick={() => setOpen(false)} className="text-white/40 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 flex min-h-0">

                {/* ── LEFT: 3D Mannequin ── */}
                <div
                  className="w-72 xl:w-80 shrink-0 border-r border-white/8 flex flex-col overflow-hidden"
                  data-mannequin-area
                >
                  {/* Name input */}
                  <div className="px-5 pt-4 pb-3 shrink-0">
                    <input
                      value={outfitName}
                      onChange={e => setOutfitName(e.target.value)}
                      className="w-full bg-transparent border-b border-white/15 pb-1 font-serif text-sm tracking-wide text-white focus:outline-none focus:border-white/50 transition-colors placeholder:text-white/20"
                      placeholder="Kombene isim ver…"
                    />
                  </div>

                  {/* Mannequin visualization */}
                  <div className="flex-1 flex items-center justify-center py-4 relative overflow-hidden">
                    {/* Ambient glow behind mannequin */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(200,184,154,0.06) 0%, transparent 70%)",
                      }}
                    />
                    <MannequinSVG
                      slots={slots}
                      activeKey={activeSlotKey}
                      onZoneClick={selectSlot}
                    />
                  </div>

                  {/* Slot list + controls */}
                  <div className="shrink-0 border-t border-white/8">
                    {/* Slot list */}
                    <div className="px-4 py-2 flex flex-col gap-1">
                      {slots.map(s => (
                        <button
                          key={s.key}
                          onClick={() => selectSlot(s.key)}
                          className={`flex items-center gap-2.5 px-3 py-1.5 transition-colors text-left ${
                            activeSlotKey === s.key
                              ? "bg-white/8 text-white"
                              : "hover:bg-white/4 text-white/50"
                          }`}
                        >
                          <span className="text-sm">
                            {s.key === "outer" ? "🧥" : s.key === "top" ? "👕" : s.key === "bottom" ? "👖" : s.key === "shoes" ? "👟" : "👜"}
                          </span>
                          <span className="font-sans text-[10px] tracking-widest uppercase flex-1">{s.label}</span>
                          {s.product ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-sans text-[9px] text-[#C8B89A] truncate max-w-[90px]">{s.product.name}</span>
                              <button
                                onClick={e => { e.stopPropagation(); removeProduct(s.key); }}
                                className="text-white/20 hover:text-white/60 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <Plus className="w-3 h-3 opacity-30" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Summary + actions */}
                    <div className="px-4 pt-2 pb-4 border-t border-white/8">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex gap-1.5 items-center">
                          {slots.map(s => (
                            <div
                              key={s.key}
                              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${s.product ? "bg-[#C8B89A]" : "bg-white/15"}`}
                            />
                          ))}
                          <span className="font-sans text-[9px] text-white/25 ml-1 uppercase tracking-widest">{filledCount}/5</span>
                        </div>
                        <span className="font-serif text-lg text-[#C8B89A]">
                          {total > 0 ? `₺${Math.round(total).toLocaleString("tr-TR")}` : "—"}
                        </span>
                      </div>

                      <motion.button
                        onClick={addAllToCart}
                        disabled={!filledCount}
                        whileTap={{ scale: 0.97 }}
                        className="w-full bg-white text-black py-2.5 font-sans text-[10px] tracking-[0.3em] uppercase flex items-center justify-center gap-1.5 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-white/90 transition-colors mb-2"
                      >
                        <AnimatePresence>
                          {addedAll ? (
                            <motion.span key="done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5" />Eklendi!
                            </motion.span>
                          ) : (
                            <motion.span key="add" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5">
                              <ShoppingBag className="w-3.5 h-3.5" />Sepete Ekle
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      <div className="flex gap-2">
                        <button
                          onClick={save}
                          disabled={!filledCount}
                          className="flex-1 border border-white/15 py-2 font-sans text-[9px] tracking-widest uppercase flex items-center justify-center gap-1 text-white/50 hover:text-white hover:border-white/40 transition-colors disabled:opacity-25"
                        >
                          {savedMsg ? <><Check className="w-3 h-3 text-[#C8B89A]" />Kaydedildi</> : <><Save className="w-3 h-3" />Kaydet</>}
                        </button>
                        <button
                          onClick={reset}
                          className="flex-1 border border-white/15 py-2 font-sans text-[9px] tracking-widest uppercase flex items-center justify-center gap-1 text-white/50 hover:text-white hover:border-white/40 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />Sıfırla
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── RIGHT: Product browser or saved outfits ── */}
                <AnimatePresence>
                  {showSaved ? (
                    <motion.div
                      key="saved"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      className="flex-1 overflow-y-auto p-6"
                    >
                      <p className="font-sans text-[10px] tracking-[0.4em] uppercase text-white/30 mb-6">Kayıtlı Kombinler</p>
                      {savedOutfits.length === 0 ? (
                        <div className="py-20 text-center">
                          <Save className="w-8 h-8 text-white/10 mx-auto mb-4" />
                          <p className="font-sans text-[10px] tracking-widest uppercase text-white/20">Henüz kayıtlı kombiniz yok</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                          {savedOutfits.map(outfit => (
                            <div key={outfit.id} className="border border-white/10 p-4 hover:border-white/25 transition-colors group">
                              <div className="flex gap-1 mb-3">
                                {outfit.slots.filter(s => s.product).slice(0, 4).map(s => (
                                  <div key={s.key} className="flex-1 aspect-square overflow-hidden bg-white/5">
                                    <img src={s.product!.imageUrl} alt="" className="w-full h-full object-cover" />
                                  </div>
                                ))}
                              </div>
                              <p className="font-serif text-sm text-white/80 mb-1">{outfit.name}</p>
                              <p className="font-sans text-[10px] text-white/30">
                                {outfit.slots.filter(s => s.product).length} parça · ₺{Math.round(outfit.slots.reduce((t, s) => t + (s.product ? parseFloat(String(s.product.price)) * 30 : 0), 0)).toLocaleString("tr-TR")}
                              </p>
                              <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => loadOutfit(outfit)} className="flex-1 border border-white/15 py-1.5 font-sans text-[9px] tracking-widest uppercase text-white/50 hover:text-white transition-colors">
                                  Yükle
                                </button>
                                <button onClick={() => deleteOutfit(outfit.id)} className="border border-white/10 px-3 py-1.5 text-white/25 hover:text-white/60 transition-colors">
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ) : activeSlotKey ? (
                    <motion.div
                      key={`browser-${activeSlotKey}`}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      className="flex-1 flex flex-col min-h-0"
                    >
                      {/* Category tabs */}
                      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/8 shrink-0 overflow-x-auto">
                        <span className="font-sans text-[10px] tracking-widest uppercase text-white/25 shrink-0 mr-1">
                          {activeSlot?.label}:
                        </span>
                        {allowedCats.map(cat => (
                          <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`shrink-0 px-3 py-1.5 font-sans text-[10px] tracking-widest uppercase border transition-colors ${
                              (activeCategory ?? allowedCats[0]) === cat
                                ? "border-white/60 text-white bg-white/5"
                                : "border-white/15 text-white/35 hover:border-white/35"
                            }`}
                          >
                            {CAT_TR[cat] ?? cat}
                          </button>
                        ))}
                      </div>

                      {/* Grid */}
                      <div className="flex-1 overflow-y-auto p-5">
                        {isLoading ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-3">
                            {[...Array(18)].map((_, i) => (
                              <div key={i}>
                                <div className="aspect-[3/4] bg-white/5 animate-pulse mb-1.5" />
                                <div className="h-2.5 w-3/4 bg-white/5 animate-pulse mb-1" />
                                <div className="h-2 w-1/2 bg-white/3 animate-pulse" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-3">
                            {(Array.isArray(products) ? products : []).map(p => (
                              <ProductBrowserCard
                                key={p.id}
                                product={{
                                  id: p.id,
                                  name: p.name,
                                  price: parseFloat(String(p.price)) || 0,
                                  imageUrl: p.imageUrl,
                                  categoryName: p.categoryName ?? "",
                                  colors: (p.colors as string[]) ?? [],
                                  sizes: (p.sizes as string[]) ?? [],
                                }}
                                isSelected={slots.some(s => s.product?.id === p.id)}
                                onClick={() => assignProduct({
                                  id: p.id,
                                  name: p.name,
                                  price: parseFloat(String(p.price)) || 0,
                                  imageUrl: p.imageUrl,
                                  categoryName: p.categoryName ?? "",
                                  colors: (p.colors as string[]) ?? [],
                                  sizes: (p.sizes as string[]) ?? [],
                                })}
                              />
                            ))}
                            {!isLoading && !products?.length && (
                              <div className="col-span-full py-16 text-center">
                                <p className="font-sans text-[10px] uppercase tracking-widest text-white/20">Ürün bulunamadı</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex-1 flex flex-col items-center justify-center gap-5 text-center p-8"
                    >
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Sparkles className="w-10 h-10 text-[#C8B89A]/25 mx-auto" />
                      </motion.div>
                      <div>
                        <p className="font-serif text-2xl tracking-widest text-white/20 mb-2">Kombin Oluştur</p>
                        <p className="font-sans text-[10px] text-white/15 tracking-[0.3em] uppercase">
                          Soldaki mankene tıkla veya slot seç
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 w-full max-w-xs">
                        {slots.map(s => (
                          <button
                            key={s.key}
                            onClick={() => selectSlot(s.key)}
                            className="flex items-center gap-3 px-4 py-2 border border-white/8 hover:border-white/25 transition-colors group text-left"
                          >
                            <span className="text-base opacity-40 group-hover:opacity-100 transition-opacity">
                              {s.key === "outer" ? "🧥" : s.key === "top" ? "👕" : s.key === "bottom" ? "👖" : s.key === "shoes" ? "👟" : "👜"}
                            </span>
                            <span className="font-sans text-[10px] tracking-widest uppercase text-white/25 group-hover:text-white/60 transition-colors flex-1">{s.label}</span>
                            {s.product ? (
                              <span className="font-sans text-[9px] text-[#C8B89A] truncate max-w-[100px]">{s.product.name}</span>
                            ) : (
                              <Plus className="w-3 h-3 text-white/15 group-hover:text-white/40 transition-colors" />
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
