import type { Response } from "express";
import mongoose from "mongoose";
import Product from "../models/Product";
import Wishlist from "../models/Wishlist";
import type { AuthenticatedRequest } from "../middleware/authMiddleware";

export async function getWishlist(req: AuthenticatedRequest, res: Response): Promise<void> {
	const wishlist = await Wishlist.findOne({ user: req.user!.id }).populate("products");
	res.json({ products: wishlist?.products ?? [] });
}

export async function addWishlistItem(req: AuthenticatedRequest, res: Response): Promise<void> {
	const productId = String(req.body.productId ?? "");
	if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId }))) {
		res.status(404).json({ message: "Product not found" }); return;
	}
	await Wishlist.findOneAndUpdate(
		{ user: req.user!.id },
		{ $setOnInsert: { user: req.user!.id }, $addToSet: { products: productId } },
		{ upsert: true, new: true },
	);
	const wishlist = await Wishlist.findOne({ user: req.user!.id }).populate("products");
	res.json({ products: wishlist?.products ?? [] });
}

export async function removeWishlistItem(req: AuthenticatedRequest, res: Response): Promise<void> {
	if (!mongoose.isValidObjectId(req.params.productId)) { res.status(400).json({ message: "Invalid product" }); return; }
	await Wishlist.updateOne({ user: req.user!.id }, { $pull: { products: req.params.productId } });
	const wishlist = await Wishlist.findOne({ user: req.user!.id }).populate("products");
	res.json({ products: wishlist?.products ?? [] });
}
