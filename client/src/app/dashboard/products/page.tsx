"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "@/app/services/axiosInstance";
import { useAuth } from "@/app/context/ShopContext";
import { getFinalPrice, type Product } from "@/app/types/shop";

export default function ProductDashboard() {
  const { user, authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadProducts() {
    try { const { data } = await axios.get<{ products: Product[] }>("/products"); setProducts(data.products); }
    catch { setMessage("Couldn't load products from the API."); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (user?.role === "admin") void loadProducts(); else setLoading(false); }, [user]);

  async function remove(id: string) {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    try { await axios.delete(`/products/${id}`); setProducts((current) => current.filter((product) => product._id !== id)); setMessage("Product deleted."); }
    catch { setMessage("Could not delete the product. Check your admin account."); }
  }

  if (authLoading || loading) return <div className="loading-state"><span className="spinner" />Opening the studio…</div>;
  if (!user || user.role !== "admin") return <section className="empty-state admin-guard"><span className="empty-icon">✳</span><h1>This space is for the studio.</h1><p>Sign in with an administrator account to manage the collection.</p><Link className="button button-dark" href="/login">Sign in <span>↗</span></Link></section>;

  return <section className="section-wrap dashboard-page">
    <div className="dashboard-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> Forma studio</span><h1>The <em>collection.</em></h1><p>Keep the good things coming.</p></div></div>
    {message && <p className="inline-feedback" role="status">{message}</p>}
    <div className="admin-product-list">
      <div className="admin-table-toolbar"><div><span className="eyebrow">Product inventory</span><span className="admin-count">{products.length} {products.length === 1 ? "product" : "products"}</span></div><Link className="button button-dark" href="/dashboard/products/add">Add product <span>＋</span></Link></div>
      <div className="admin-list-head"><span>Product ID</span><span>Product</span><span>Category</span><span>Price</span><span>Discount</span><span>Final price</span><span>Stock</span><span>Actions</span></div>
      {products.length ? products.map((product) => <article className="admin-product-row" key={product._id}>
        <span className="admin-product-id" title={product._id}>{product._id}</span>
        <div className="admin-item-title">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <span className="admin-thumb-placeholder">✳</span>}<strong>{product.name}</strong></div>
        <span className="admin-category">{product.category}</span>
        <span className="admin-original-price">${Number(product.price).toFixed(2)}</span>
        <span className="admin-discount">{product.discount ?? 0}%</span>
        <strong className="admin-final-price">${getFinalPrice(product).toFixed(2)}</strong>
        <span>{product.stock}</span>
        <div className="admin-row-actions"><Link className="admin-action-view" href={`/products/${product._id}`}>View</Link><Link className="admin-action-edit" href={`/dashboard/products/${product._id}/edit`}>Edit</Link><button onClick={() => void remove(product._id)}>Delete</button></div>
      </article>) : <div className="admin-empty">No products yet. Add your first piece to the collection.</div>}
    </div>
  </section>;
}
