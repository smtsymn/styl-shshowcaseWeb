import { useListCollections, useGetStoreSummary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Collections() {
  const { data: collections, isLoading } = useListCollections();
  const { data: summary } = useGetStoreSummary();

  return (
    <div className="min-h-screen bg-background pt-32 pb-24 px-8 md:px-12 max-w-[1600px] mx-auto perspective-container">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-8">
        <motion.h1 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-8xl font-serif uppercase tracking-[0.2em]"
        >
          Seasons
        </motion.h1>

        {summary && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="flex gap-8 text-xs font-sans uppercase tracking-[0.2em] text-muted-foreground"
          >
            <div>
              <span className="block text-foreground text-xl mb-1">{summary.totalCollections}</span>
              Collections
            </div>
            <div>
              <span className="block text-foreground text-xl mb-1">{summary.totalProducts}</span>
              Archive Pieces
            </div>
          </motion.div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-32">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-[60vh] w-full bg-secondary animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-32">
          {collections?.map((collection, i) => (
            <motion.div 
              key={collection.id}
              initial={{ opacity: 0, z: -200, scale: 0.95 }}
              whileInView={{ opacity: 1, z: 0, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="group relative h-[70vh] w-full overflow-hidden block"
            >
              <Link href={`/collections/${collection.slug}`} className="absolute inset-0 z-10">
                <span className="sr-only">View {collection.name}</span>
              </Link>

              <div className="absolute inset-0 bg-secondary">
                <img 
                  src={collection.imageUrl || `/images/collection-1.png`}
                  alt={collection.name}
                  className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110 group-hover:brightness-50"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors duration-1000" />
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 pointer-events-none">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 1 }}
                >
                  <div className="text-sm font-sans uppercase tracking-[0.4em] mb-4">
                    {collection.season} {collection.year}
                  </div>
                  <h2 className="text-5xl md:text-7xl font-serif uppercase tracking-[0.2em] mb-6">
                    {collection.name}
                  </h2>
                  <div className="inline-block border-b border-foreground pb-2 text-xs font-sans uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-500 y-4 group-hover:y-0">
                    Explore Collection
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
