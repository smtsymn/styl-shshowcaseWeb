import { useGetCollection, useListProducts } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/product/ProductCard";

export default function CollectionDetail() {
  const { slug } = useParams();
  
  const { data: collection, isLoading: isCollectionLoading } = useGetCollection(slug || "", {
    query: { enabled: !!slug, queryKey: ['collection', 'get', slug] }
  });
  
  const { data: products, isLoading: isProductsLoading } = useListProducts({ collection: slug }, {
    query: { enabled: !!slug, queryKey: ['products', 'listByCol', slug] }
  });

  if (isCollectionLoading) {
    return <div className="min-h-screen bg-background pt-32 animate-pulse" />;
  }

  if (!collection) {
    return <div className="min-h-screen flex items-center justify-center font-serif text-2xl">Collection not found.</div>;
  }

  return (
    <div className="min-h-screen bg-background perspective-container">
      {/* Hero */}
      <section className="relative h-[80vh] flex flex-col items-center justify-center overflow-hidden">
        <motion.div 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0"
        >
          <img 
            src={collection.imageUrl || "/images/collection-1.png"}
            alt={collection.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </motion.div>
        
        <div className="relative z-10 text-center flex flex-col items-center">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 1 }}
          >
            <div className="text-sm font-sans uppercase tracking-[0.4em] mb-4">
              {collection.season} {collection.year}
            </div>
            <h1 className="text-5xl md:text-8xl font-serif uppercase tracking-[0.2em] mb-6">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="max-w-lg mx-auto font-serif text-xl text-muted-foreground">
                {collection.description}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-32 px-8 md:px-12 max-w-[1600px] mx-auto">
        <div className="flex justify-between items-center mb-16 border-b border-border/50 pb-8">
          <h2 className="text-2xl font-serif uppercase tracking-[0.2em]">The Pieces</h2>
          <span className="text-sm font-sans uppercase tracking-widest text-muted-foreground">
            {products?.length || 0} items
          </span>
        </div>

        {isProductsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-secondary animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 gap-y-16">
            {(Array.isArray(products) ? products : []).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
