"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProductForm from "@/app/components/ProductForm";
import { useAuth } from "@/app/context/ShopContext";
import axiosInstance from "@/app/services/axiosInstance";
import type { Product } from "@/app/types/shop";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { user, authLoading } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (user?.role !== "admin") { setLoading(false); return; }
    let active = true;
    axiosInstance.get<{ product: Product }>(`/products/${id}`).then(({ data }) => { if (active) setProduct(data.product); }).catch(() => { if (active) setProduct(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, user]);
  if (authLoading || loading) return <div className="loading-state">Loading the piece…</div>;
  if (user?.role !== "admin") return <section className="empty-state admin-guard"><h1>Administrator access only.</h1><Link href="/login" className="button button-dark">Sign in</Link></section>;
  if (!product) return <section className="empty-state admin-guard"><h1>We couldn’t find that piece.</h1><Link href="/dashboard/products" className="button button-dark">Back to the studio</Link></section>;
  return <section className="section-wrap form-page"><Link href="/dashboard/products" className="back-link">← Back to the studio</Link><div className="form-page-heading"><span className="eyebrow"><span className="eyebrow-line" /> Refine the collection</span><h1>Edit this <em>piece.</em></h1><p>Make the details just right.</p></div><ProductForm product={product} /></section>;
}
