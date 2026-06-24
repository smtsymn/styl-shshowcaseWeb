import { motion } from "framer-motion";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
  className?: string;
}

export function ProductCard({ product, index = 0, className }: ProductCardProps) {
  const price = Number(product.price);
  const originalPrice = product.originalPrice ? Number(product.originalPrice) : null;
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group block w-full relative", className)}
    >
      <Link href={`/products/${product.id}`} className="block">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary/20">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {product.hoverImageUrl && (
            <img
              src={product.hoverImageUrl}
              alt={`${product.name} alternatif`}
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-0 bg-black/8 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.badge && (
              <span className="bg-background/90 backdrop-blur text-foreground font-sans text-[9px] tracking-widest uppercase px-2.5 py-1">
                {product.badge}
              </span>
            )}
            {discount && (
              <span className="bg-[#8B1A1A] text-white font-sans text-[9px] tracking-widest uppercase px-2.5 py-1">
                -%{discount}
              </span>
            )}
          </div>

          {/* Quick size hint on hover */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="absolute bottom-0 left-0 right-0 bg-background/90 backdrop-blur py-2.5 px-3 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
              {product.sizes.slice(0, 5).map((s) => (
                <span key={s} className="font-sans text-[9px] tracking-[0.2em] uppercase text-foreground/60">{s}</span>
              ))}
              {product.sizes.length > 5 && <span className="font-sans text-[9px] text-foreground/30">+{product.sizes.length - 5}</span>}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-3.5 flex flex-col gap-1">
          <h3 className="font-serif text-sm tracking-wide leading-snug">{product.name}</h3>
          {product.categoryName && (
            <p className="font-sans text-[9px] tracking-[0.25em] uppercase text-foreground/35">{product.categoryName}</p>
          )}
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <span className="font-sans text-sm tracking-wide">
              ₺{(price * 30).toLocaleString("tr-TR")}
            </span>
            {originalPrice && (
              <span className="font-sans text-xs text-foreground/35 line-through">
                ₺{(originalPrice * 30).toLocaleString("tr-TR")}
              </span>
            )}
          </div>
          {/* Color dots */}
          {product.colors && product.colors.length > 1 && (
            <div className="flex gap-1.5 mt-1">
              {product.colors.slice(0, 5).map((c) => {
                const hex = ({ Black:"#0A0A0A",White:"#FFFFFF",Charcoal:"#36454F",Camel:"#C19A6B",Stone:"#C8B89A",Ivory:"#F5F0E8","Deep Navy":"#1a1f3c","Off-White":"#FAF8F3",Graphite:"#474747",Navy:"#003153",Tan:"#D2B48C",Brown:"#7B3F00" } as Record<string,string>)[c] ?? "#888";
                return <span key={c} className="w-2.5 h-2.5 rounded-full border border-border/20 shrink-0" style={{ backgroundColor: hex }} />;
              })}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
