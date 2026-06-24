import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Search } from "lucide-react";
import { useState } from "react";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";

export function SearchDrawer() {
  const [query, setQuery] = useState("");
  const { data: products } = useListProducts(); // Ideally would pass search query

  const filteredProducts = query
    ? products?.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="hover:text-accent transition-colors">
          <Search className="w-5 h-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md border-l border-border bg-background/95 backdrop-blur-xl p-0">
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-border/50">
            <SheetHeader>
              <SheetTitle className="text-2xl font-serif uppercase tracking-widest text-left mb-6">Search</SheetTitle>
            </SheetHeader>
            <input
              type="text"
              placeholder="SEARCH THE ARCHIVE..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent border-b border-foreground pb-2 outline-none font-sans text-sm uppercase tracking-widest placeholder:text-muted-foreground focus:border-accent transition-colors"
            />
          </div>
          
          <div className="flex-1 overflow-y-auto p-8">
            {query && filteredProducts?.length === 0 ? (
              <p className="text-muted-foreground font-sans text-sm uppercase tracking-widest">No pieces found.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {filteredProducts?.slice(0, 4).map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} className="mb-4" />
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
