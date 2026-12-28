import type { Response } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart";
import Product from "../models/Product";
import type { AuthenticatedRequest } from "../middleware/authMiddleware";

async function loadCart(userId: string) {
	const cart = await Cart.findOne({ user: userId }).populate("items.product");
	return cart ?? { items: [] };
}

export async function getCart(req: AuthenticatedRequest, res: Response): Promise<void> {
	res.json({ cart: await loadCart(req.user!.id) });
}

export async function addCartItem(req: AuthenticatedRequest, res: Response): Promise<void> {
	const { productId } = req.body as { productId?: string };
	const quantity = Math.floor(Number(req.body.quantity ?? 1));
	if (!productId || !mongoose.isValidObjectId(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
		res.status(400).json({ message: "Choose a valid product and quantity." }); return;
	}
	const product = await Product.findById(productId);
	if (!product) { res.status(404).json({ message: "Product not found" }); return; }
	if (product.stock < quantity) { res.status(409).json({ message: "Not enough stock available." }); return; }

	const cart = await Cart.findOneAndUpdate({ user: req.user!.id }, { $setOnInsert: { user: req.user!.id } }, { upsert: true, new: true });
	const existing = cart.items.find((item) => String(item.product) === productId);
	if (existing) {
		if (existing.quantity + quantity > product.stock) { res.status(409).json({ message: "Quantity exceeds available stock." }); return; }
		existing.quantity += quantity;
	} else {
		cart.items.push({ product: new mongoose.Types.ObjectId(productId), quantity });
	}
	await cart.save();
	res.json({ cart: await loadCart(req.user!.id) });
}

export async function updateCartItem(req: AuthenticatedRequest, res: Response): Promise<void> {
	const quantity = Math.floor(Number(req.body.quantity));
	if (!mongoose.isValidObjectId(req.params.productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
		res.status(400).json({ message: "Quantity must be between 1 and 99." }); return;
	}
	const product = await Product.findById(req.params.productId);
	if (!product || product.stock < quantity) { res.status(409).json({ message: "Quantity exceeds available stock." }); return; }
	const cart = await Cart.findOne({ user: req.user!.id });
	const item = cart?.items.find((entry) => String(entry.product) === req.params.productId);
	if (!cart || !item) { res.status(404).json({ message: "Cart item not found" }); return; }
	item.quantity = quantity;
	await cart.save();
	res.json({ cart: await loadCart(req.user!.id) });
}

export async function removeCartItem(req: AuthenticatedRequest, res: Response): Promise<void> {
	if (!mongoose.isValidObjectId(req.params.productId)) { res.status(400).json({ message: "Invalid product" }); return; }
	const cart = await Cart.findOne({ user: req.user!.id });
	if (cart) {
		cart.items = cart.items.filter((item) => String(item.product) !== req.params.productId);
		await cart.save();
	}
	res.json({ cart: await loadCart(req.user!.id) });
}
