import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingBag, X, Minus, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

export function CartDrawer() {
  const { items, count, total, removeFromCart, updateQty } = useCart();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="relative hover:opacity-70 transition-opacity">
          <ShoppingBag className="w-5 h-5" />
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute -top-2 -right-2 w-4 h-4 bg-foreground text-background rounded-full font-sans text-[9px] flex items-center justify-center"
            >
              {count}
            </motion.span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent side="right" className="w-full sm:max-w-md border-l border-border/30 bg-background/98 backdrop-blur-xl p-0 flex flex-col">
        {/* Header */}
        <div className="px-7 py-6 border-b border-border/20 shrink-0">
          <SheetHeader>
            <SheetTitle className="font-serif text-2xl uppercase tracking-widest text-left">
              Sepet ({count})
            </SheetTitle>
          </SheetHeader>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-7 py-5">
          <AnimatePresence>
            {items.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center py-20"
              >
                <ShoppingBag className="w-12 h-12 text-foreground/15 mb-6" />
                <p className="font-sans text-xs tracking-[0.3em] uppercase text-foreground/30 mb-1">Sepetiniz boş</p>
                <p className="font-sans text-[11px] text-foreground/20 mb-8">Beğendiğiniz parçaları ekleyin</p>
                <SheetTrigger asChild>
                  <Link href="/products" className="font-sans text-[10px] tracking-[0.3em] uppercase border-b border-foreground/40 pb-px hover:border-foreground transition-colors">
                    Alışverişe Devam
                  </Link>
                </SheetTrigger>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-5">
                {items.map((item) => (
                  <motion.div
                    key={`${item.id}-${item.size}-${item.color}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex gap-4 pb-5 border-b border-border/15 last:border-0"
                  >
                    {/* Product image */}
                    <Link href={`/products/${item.id}`} className="shrink-0">
                      <div className="w-20 h-24 overflow-hidden bg-secondary/20">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link href={`/products/${item.id}`} className="font-serif text-sm tracking-wide leading-snug hover:opacity-70 transition-opacity">
                            {item.name}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-sans text-[9px] tracking-[0.2em] uppercase text-foreground/35">{item.size}</span>
                            <span className="text-foreground/20">·</span>
                            <span className="font-sans text-[9px] tracking-[0.2em] uppercase text-foreground/35">{item.color}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id, item.size, item.color)}
                          className="shrink-0 text-foreground/25 hover:text-foreground transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-auto">
                        {/* Qty */}
                        <div className="flex items-center border border-border/30">
                          <button
                            onClick={() => updateQty(item.id, item.size, item.color, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-foreground/40 hover:text-foreground transition-colors"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-7 text-center font-sans text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQty(item.id, item.size, item.color, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-foreground/40 hover:text-foreground transition-colors"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                        {/* Price */}
                        <span className="font-sans text-sm tracking-wide">
                          ₺{(item.price * 30 * item.quantity).toLocaleString("tr-TR")}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-7 py-6 border-t border-border/20 shrink-0 flex flex-col gap-4">
            <div className="flex justify-between items-baseline">
              <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-foreground/40">Ara Toplam</span>
              <span className="font-serif text-xl">₺{(total * 30).toLocaleString("tr-TR")}</span>
            </div>
            <p className="font-sans text-[9px] tracking-wide text-foreground/25 text-center">
              Kargo ve vergi ödeme adımında hesaplanır
            </p>
            <SheetTrigger asChild>
              <Link href="/checkout" className="block w-full bg-foreground text-background py-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-foreground/85 transition-colors text-center">
                Ödemeye Geç
              </Link>
            </SheetTrigger>
            <SheetTrigger asChild>
              <Link href="/products" className="block text-center font-sans text-[10px] tracking-[0.2em] uppercase text-foreground/35 hover:text-foreground transition-colors">
                Alışverişe Devam
              </Link>
            </SheetTrigger>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
