import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { connectDatabase } from "./config/db";
import authRoutes from "./routes/authRoutes";
import cartRoutes from "./routes/cartRoutes";
import productRoutes from "./routes/productRoutes";
import wishlistRoutes from "./routes/wishlistRoutes";

const app = express();
const allowedOrigin = process.env.CLIENT_URL ?? "http://localhost:3000";

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
	if (error?.name === "ValidationError" || error?.name === "CastError") {
		res.status(400).json({ message: "Please check the submitted data." });
		return;
	}
	if (error?.code === 11000) {
		res.status(409).json({ message: "That record already exists." });
		return;
	}
	console.error(error);
	res.status(500).json({ message: "Something went wrong. Please try again." });
};
app.use(errorHandler);

const port = Number(process.env.PORT ?? 8000);
connectDatabase()
	.then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
	.catch((error: unknown) => {
		console.error("Could not start API:", error);
		process.exit(1);
	});
