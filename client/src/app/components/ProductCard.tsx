"use client";

import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { useAuth, useShop } from "@/app/context/ShopContext";
import { getFinalPrice, type Product } from "@/app/types/shop";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlist } = useShop();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const saved = wishlist.some((item) => item._id === product._id);

  async function perform(action: () => Promise<void>, fallback: string) {
    setBusy(true);
    setMessage("");
    try { await action(); setMessage(fallback); }
    catch (error) {
      const text = axios.isAxiosError(error) ? error.response?.data?.message : "Please sign in first.";
      setMessage(text ?? "Please sign in first.");
    } finally { setBusy(false); }
  }

  return (
    <article className="product-card" style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}>
      <Link href={`/products/${product._id}`} className="product-visual" aria-label={`View ${product.name}`}>
        {product.imageUrl ? <img src={product.imageUrl} alt={product.name} loading="lazy" /> : <div className="product-placeholder"><span>{product.category.slice(0, 1).toUpperCase()}</span></div>}
        <span className="product-category">{product.category}</span>
        <span className={`stock-pill ${product.stock === 0 ? "out-of-stock" : ""}`}>{product.stock > 0 ? "In stock" : "Sold out"}</span>
      </Link>
      <div className="product-info">
        <div><Link href={`/products/${product._id}`} className="product-name">{product.name}</Link><p className="product-subtitle">{product.description}</p></div>
        <span className="product-price">{product.discount > 0 && <del>${Number(product.price).toFixed(2)}</del>}<strong>${getFinalPrice(product).toFixed(2)}</strong></span>
      </div>
      <div className="product-actions">
        <button className="button button-dark button-small" disabled={busy || product.stock < 1} onClick={() => user ? void perform(() => addToCart(product._id), "Added to your bag") : setMessage("Sign in to add items to your bag")}>{product.stock < 1 ? "Sold out" : "Add to bag"}</button>
        <button className={`save-button ${saved ? "is-saved" : ""}`} aria-label={saved ? "Remove from saved items" : "Save item"} title={saved ? "Remove from saved items" : "Save item"} disabled={busy} onClick={() => user ? void perform(() => toggleWishlist(product._id), saved ? "Removed from saved items" : "Saved for later") : setMessage("Sign in to save items")}>{saved ? "♥" : "♡"}</button>
      </div>
      {message && <p className="inline-feedback" role="status">{message}</p>}
    </article>
  );
}
