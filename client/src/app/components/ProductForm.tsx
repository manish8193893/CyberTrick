"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import axios from "axios";
import axiosInstance from "@/app/services/axiosInstance";
import { getFinalPrice, type Product } from "@/app/types/shop";

const emptyValues = { name: "", description: "", price: "", discount: "0", imageUrl: "", category: "Home", stock: "0" };

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [values, setValues] = useState(product ? {
    name: product.name,
    description: product.description,
    price: String(product.price),
    discount: String(product.discount ?? 0),
    imageUrl: product.imageUrl ?? "",
    category: product.category,
    stock: String(product.stock),
  } : emptyValues);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const payload = { ...values, price: Number(values.price), discount: Number(values.discount), stock: Number(values.stock) };
    try {
      if (product) await axiosInstance.patch(`/products/${product._id}`, payload);
      else await axiosInstance.post("/products", payload);
      router.push("/dashboard/products"); router.refresh();
    } catch (reason) {
      setError(axios.isAxiosError(reason) ? reason.response?.data?.message ?? "Couldn't save this product." : "Couldn't save this product.");
    } finally { setBusy(false); }
  }

  return <form className="product-form" onSubmit={submit}>
    <label>Product name<input required maxLength={120} value={values.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Studio ceramic vessel" /></label>
    <label>Description<textarea required maxLength={4000} rows={5} value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="What makes this piece special?" /></label>
    <div className="form-two-columns"><label>Price (USD)<input type="number" required min="0" step="0.01" value={values.price} onChange={(event) => update("price", event.target.value)} placeholder="0.00" /></label><label>Discount (%)<input type="number" required min="0" max="100" step="1" value={values.discount} onChange={(event) => update("discount", event.target.value)} /></label></div>
    <div className="price-preview"><span>Final price</span><strong>${getFinalPrice({ price: Number(values.price) || 0, discount: Number(values.discount) || 0 }).toFixed(2)}</strong><span>after discount</span></div>
    <label>Stock quantity<input type="number" required min="0" step="1" value={values.stock} onChange={(event) => update("stock", event.target.value)} /></label>
    <div className="form-two-columns"><label>Category<input required maxLength={80} value={values.category} onChange={(event) => update("category", event.target.value)} placeholder="Home, Objects, Living…" /></label><label>Image URL <span className="optional-label">(optional)</span><input type="url" maxLength={2048} value={values.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} placeholder="https://…" /></label></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-actions"><button className="button button-dark" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Add product"}<span>↗</span></button><button type="button" className="button button-light" onClick={() => router.back()}>Cancel</button></div>
  </form>;
}
