import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-background pt-32 pb-12 px-8 md:px-12 border-t border-border">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-24">
        <div className="col-span-1 md:col-span-2">
          <Link href="/" className="text-4xl font-serif tracking-[0.3em] uppercase block mb-6">
            Noir
          </Link>
          <p className="text-muted-foreground font-sans text-sm max-w-sm">
            Avant-garde minimalism for the modern silhouette. Designed in Milan, crafted for the world.
          </p>
        </div>
        
        <div className="flex flex-col gap-4 font-sans text-sm uppercase tracking-widest">
          <h4 className="text-muted-foreground mb-4">Explore</h4>
          <Link href="/collections" className="hover:text-accent transition-colors">Collections</Link>
          <Link href="/products" className="hover:text-accent transition-colors">All Products</Link>
          <a href="#" className="hover:text-accent transition-colors">Campaigns</a>
        </div>
        
        <div className="flex flex-col gap-4 font-sans text-sm uppercase tracking-widest">
          <h4 className="text-muted-foreground mb-4">Assistance</h4>
          <a href="#" className="hover:text-accent transition-colors">Contact</a>
          <a href="#" className="hover:text-accent transition-colors">Shipping</a>
          <a href="#" className="hover:text-accent transition-colors">Returns</a>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border/50 text-xs font-sans text-muted-foreground uppercase tracking-widest">
        <p>© {new Date().getFullYear()} NOIR STUDIOS. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-foreground transition-colors">Instagram</a>
          <a href="#" className="hover:text-foreground transition-colors">Pinterest</a>
        </div>
      </div>
    </footer>
  );
}
