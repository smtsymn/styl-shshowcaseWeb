import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Cursor } from "@/components/layout/Cursor";
import { CartProvider } from "@/contexts/CartContext";
import Home from "@/pages/Home";
import Collections from "@/pages/Collections";
import CollectionDetail from "@/pages/CollectionDetail";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Checkout from "@/pages/Checkout";
// import { FloatingOutfitBuilder } from "@/components/outfit/FloatingOutfitBuilder";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/collections" component={Collections} />
      <Route path="/collections/:slug" component={CollectionDetail} />
      <Route path="/products" component={Products} />
      <Route path="/products/:id" component={ProductDetail} />
      <Route path="/checkout" component={Checkout} />
      <Route>
        <div className="min-h-screen flex items-center justify-center text-2xl font-serif">
          404 — Sayfa Bulunamadı
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Cursor />
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Navbar />
          <main className="pt-0 min-h-screen">
            <Router />
          </main>
          <Footer />
          {/* <FloatingOutfitBuilder /> */}
        </WouterRouter>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
