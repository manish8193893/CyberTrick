"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "@/app/services/axiosInstance";
import type { Product } from "@/app/types/shop";
import ProductCard from "./ProductCard";

export default function ProductCatalog({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios.get<{ products: Product[] }>("/products")
      .then(({ data }) => { if (active) setProducts(data.products); })
      .catch(() => { if (active) setError("We couldn't load the collection. Check that the shop API is running."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))], [products]);
  const filtered = products.filter((product) => {
    const matchesText = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (category === "All" || product.category === category);
  });
  const shown = featuredOnly ? filtered.slice(0, 4) : filtered;

  return (
    <>
      {!featuredOnly && <div className="catalog-tools">
        <label className="search-field"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the collection" aria-label="Search products" /></label>
        <div className="category-filters" aria-label="Filter by category">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "filter-chip selected" : "filter-chip"}>{item}</button>)}</div>
      </div>}
      {loading ? <div className="loading-state"><span className="spinner" />Finding the good stuff…</div>
        : error ? <div className="empty-state"><span className="empty-icon">!</span><p>{error}</p></div>
        : shown.length ? <div className="product-grid">{shown.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}</div>
        : <div className="empty-state"><span className="empty-icon">✳</span><h3>No pieces found</h3><p>Try a different search or category.</p></div>}
    </>
  );
}
