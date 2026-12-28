import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";

export interface AuthenticatedRequest extends Request {
	user?: { id: string; role: "user" | "admin" };
}

export function signToken(user: { id: string; role: string }): string {
	const secret = process.env.JWT_SECRET;
	if (!secret) throw new Error("JWT_SECRET is required");
	return jwt.sign({ role: user.role }, secret, { subject: user.id, expiresIn: "7d" });
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
	const token = req.cookies?.token;
	const secret = process.env.JWT_SECRET;
	if (!token || !secret) {
		res.status(401).json({ message: "Please sign in to continue" });
		return;
	}

	try {
		const payload = jwt.verify(token, secret) as jwt.JwtPayload;
		if (!payload.sub || (payload.role !== "user" && payload.role !== "admin")) throw new Error("Invalid token");
		req.user = { id: payload.sub, role: payload.role };
		next();
	} catch {
		res.clearCookie("token", cookieOptions());
		res.status(401).json({ message: "Your session has expired. Please sign in again." });
	}
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
	if (req.user?.role !== "admin") {
		res.status(403).json({ message: "Administrator access is required" });
		return;
	}
	next();
}

export function cookieOptions() {
	return {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax" as const,
		path: "/",
		maxAge: 7 * 24 * 60 * 60 * 1000,
	};
}
