import { Router } from "express";
import { MOCK_COLLECTIONS } from "../mock";

const router = Router();

router.get("/collections", async (req, res) => {
  res.json(MOCK_COLLECTIONS);
});

router.get("/collections/:slug", async (req, res) => {
  const collection = MOCK_COLLECTIONS.find(c => c.slug === req.params.slug);
  if (!collection) {
    res.status(404).json({ error: "Collection not found" });
    return;
  }
  res.json(collection);
});

export default router;
