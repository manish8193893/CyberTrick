import { Router } from "express";
import { addCartItem, getCart, removeCartItem, updateCartItem } from "../controllers/cartController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();
router.use(requireAuth);
router.get("/", getCart);
router.post("/", addCartItem);
router.patch("/:productId", updateCartItem);
router.delete("/:productId", removeCartItem);
export default router;
