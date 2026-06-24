import { Router } from "express";
import { MOCK_CATEGORIES } from "../mock";

const router = Router();

router.get("/categories", async (req, res) => {
  res.json(MOCK_CATEGORIES);
});

export default router;
