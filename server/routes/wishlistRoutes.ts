import { Router } from "express";
import { addWishlistItem, getWishlist, removeWishlistItem } from "../controllers/wishlistController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();
router.use(requireAuth);
router.get("/", getWishlist);
router.post("/", addWishlistItem);
router.delete("/:productId", removeWishlistItem);
export default router;
