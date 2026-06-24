import { Router } from "express";
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_COLLECTIONS } from "../mock";

const router = Router();

router.get("/products/featured", async (req, res) => {
  const products = MOCK_PRODUCTS.filter(p => p.isFeatured).slice(0, 8);
  res.json(products);
});

router.get("/products/new-arrivals", async (req, res) => {
  const products = MOCK_PRODUCTS.filter(p => p.isNewArrival).slice(0, 8);
  res.json(products);
});

router.get("/products", async (req, res) => {
  const { category, collection, featured, newArrival, gender } = req.query;
  let products = [...MOCK_PRODUCTS];

  if (category) {
    const catStr = String(category);
    if (catStr === "Women" || catStr === "women") {
      products = products.filter(p => p.gender === "women");
    } else if (catStr === "Men" || catStr === "men") {
      products = products.filter(p => p.gender === "men");
    } else if (catStr === "Outerwear" || catStr === "outerwear") {
      products = products.filter(p => p.categoryName === "Mont & Kaban" || p.categoryName === "Ceket & Blazer" || p.categoryName === "Outerwear");
    } else {
      products = products.filter(p => p.categoryName === catStr);
    }
  }
  if (collection) products = products.filter(p => p.collectionName === collection);
  if (featured === "true") products = products.filter(p => p.isFeatured);
  if (newArrival === "true") products = products.filter(p => p.isNewArrival);
  if (gender) products = products.filter(p => p.gender === gender);

  res.json(products);
});

router.get("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const product = MOCK_PRODUCTS.find(p => p.id === id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.get("/store/summary", async (req, res) => {
  res.json({
    totalProducts: MOCK_PRODUCTS.length,
    totalCategories: MOCK_CATEGORIES.length,
    totalCollections: MOCK_COLLECTIONS.length,
    featuredCount: MOCK_PRODUCTS.filter(p => p.isFeatured).length,
    newArrivalCount: MOCK_PRODUCTS.filter(p => p.isNewArrival).length,
    latestCollection: MOCK_COLLECTIONS[0] ?? null,
  });
});

export default router;
