import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import User from "../models/User";
import { cookieOptions, signToken, type AuthenticatedRequest } from "../middleware/authMiddleware";

function safeUser(user: { _id: unknown; email: string; role: string }) {
	return { id: String(user._id), email: user.email, role: user.role };
}

export async function register(req: Request, res: Response): Promise<void> {
	const email = String(req.body.email ?? "").trim().toLowerCase();
	const password = String(req.body.password ?? "");
	if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 128) {
		res.status(400).json({ message: "Enter a valid email and a password of at least 8 characters." });
		return;
	}

	const existing = await User.findOne({ email });
	if (existing) {
		res.status(409).json({ message: "An account with this email already exists." });
		return;
	}

	const passwordHash = await bcrypt.hash(password, 12);
	const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
	const user = await User.create({ email, passwordHash, role: adminEmail === email ? "admin" : "user" });
	res.cookie("token", signToken({ id: String(user._id), role: user.role }), cookieOptions());
	res.status(201).json({ user: safeUser(user) });
}

export async function login(req: Request, res: Response): Promise<void> {
	const email = String(req.body.email ?? "").trim().toLowerCase();
	const password = String(req.body.password ?? "");
	const user = await User.findOne({ email }).select("+passwordHash");
	if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
		res.status(401).json({ message: "Email or password is incorrect." });
		return;
	}
	res.cookie("token", signToken({ id: String(user._id), role: user.role }), cookieOptions());
	res.json({ user: safeUser(user) });
}

export async function currentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
	const user = await User.findById(req.user?.id);
	if (!user) {
		res.status(401).json({ message: "Account not found" });
		return;
	}
	res.json({ user: safeUser(user) });
}

export function logout(_req: Request, res: Response): void {
	res.clearCookie("token", { ...cookieOptions(), maxAge: undefined });
	res.json({ message: "Signed out" });
}
