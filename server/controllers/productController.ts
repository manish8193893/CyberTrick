import type { Request, Response } from "express";
import mongoose from "mongoose";
import Product from "../models/Product";

function productFields(body: Record<string, unknown>) {
	const fields: Record<string, unknown> = {};
	for (const key of ["name", "description", "price", "discount", "imageUrl", "category", "stock"]) {
		if (body[key] !== undefined) fields[key] = body[key];
	}
	if (fields.price !== undefined) fields.price = Number(fields.price);
	if (fields.discount !== undefined) fields.discount = Number(fields.discount);
	if (fields.stock !== undefined) fields.stock = Number(fields.stock);
	return fields;
}

export async function listProducts(req: Request, res: Response): Promise<void> {
	const search = String(req.query.search ?? "").trim();
	const category = String(req.query.category ?? "").trim();
	const filter: Record<string, unknown> = {};
	if (search) filter.$text = { $search: search };
	if (category && category !== "All") filter.category = category;
	const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100);
	res.json({ products });
}

export async function getProduct(req: Request, res: Response): Promise<void> {
	if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ message: "Product not found" }); return; }
	const product = await Product.findById(req.params.id);
	if (!product) { res.status(404).json({ message: "Product not found" }); return; }
	res.json({ product });
}

export async function createProduct(req: Request, res: Response): Promise<void> {
	const product = await Product.create(productFields(req.body));
	res.status(201).json({ product });
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
	if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ message: "Product not found" }); return; }
	const product = await Product.findByIdAndUpdate(req.params.id, productFields(req.body), { new: true, runValidators: true });
	if (!product) { res.status(404).json({ message: "Product not found" }); return; }
	res.json({ product });
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
	if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ message: "Product not found" }); return; }
	const product = await Product.findByIdAndDelete(req.params.id);
	if (!product) { res.status(404).json({ message: "Product not found" }); return; }
	res.json({ message: "Product deleted" });
}
