"use client";

import Link from "next/link";
import ProductForm from "@/app/components/ProductForm";
import { useAuth } from "@/app/context/ShopContext";

export default function AddProductPage() {
	const { user, authLoading } = useAuth();
	if (authLoading) return <div className="loading-state">Opening the studio…</div>;
	if (user?.role !== "admin") return <section className="empty-state admin-guard"><h1>Administrator access only.</h1><Link href="/login" className="button button-dark">Sign in</Link></section>;
	return <section className="section-wrap form-page"><Link href="/dashboard/products" className="back-link">← Back to the studio</Link><div className="form-page-heading"><span className="eyebrow"><span className="eyebrow-line" /> Add to the collection</span><h1>A new <em>favorite.</em></h1><p>Give this piece a place in the Forma collection.</p></div><ProductForm /></section>;
}
