"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import axiosInstance from "@/app/services/axiosInstance";
import { useAuth, useShop } from "@/app/context/ShopContext";
import { getFinalPrice, type Product } from "@/app/types/shop";

export default function ProductDetailPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const { addToCart, toggleWishlist, wishlist } = useShop();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");
    const saved = wishlist.some((item) => item._id === product?._id);

    useEffect(() => {
        let active = true;
        axiosInstance.get<{ product: Product }>(`/products/${params.id}`)
            .then(({ data }) => { if (active) setProduct(data.product); })
            .catch(() => { if (active) setProduct(null); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [params.id]);

    async function act(action: () => Promise<void>, success: string) {
        setBusy(true); setNotice("");
        try { await action(); setNotice(success); }
        catch (error) { setNotice(axios.isAxiosError(error) ? error.response?.data?.message ?? "Please sign in first." : "Please sign in first."); }
        finally { setBusy(false); }
    }

    if (loading) return <div className="loading-state detail-loading"><span className="spinner" />Finding this piece…</div>;
    if (!product) return <section className="empty-state detail-not-found"><span className="empty-icon">✳</span><h1>We can’t find that piece.</h1><Link className="button button-dark" href="/products">Back to the collection</Link></section>;

    return (
        <section className="section-wrap detail-page">
            <Link href="/products" className="back-link">← Back to the collection</Link>
            <div className="detail-layout"><div className="detail-visual">{product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <div className="product-placeholder detail-placeholder"><span>{product.category.slice(0, 1)}</span></div>}<span className="detail-stamp">F—FORM<br />OBJECTS FOR LIVING</span></div>
                <div className="detail-copy"><span className="eyebrow"><span className="eyebrow-line" /> {product.category}</span><h1>{product.name}</h1><strong className="detail-price">{product.discount > 0 && <del>${Number(product.price).toFixed(2)}</del>} ${getFinalPrice(product).toFixed(2)}</strong><p className="detail-description">{product.description}</p><p className="detail-stock"><span className={product.stock ? "stock-dot" : "stock-dot sold"} />{product.stock ? `${product.stock} available` : "Currently unavailable"}</p>
                    <div className="detail-actions"><button className="button button-dark" disabled={busy || product.stock < 1} onClick={() => user ? void act(() => addToCart(product._id), "Added to your bag") : router.push("/login")}>{product.stock ? "Add to bag" : "Sold out"}<span>↗</span></button><button className={`detail-save ${saved ? "is-saved" : ""}`} disabled={busy} onClick={() => user ? void act(() => toggleWishlist(product._id), saved ? "Removed from saved items" : "Saved for later") : router.push("/login")}>{saved ? "♥ Saved" : "♡ Save for later"}</button></div>
                    {notice && <p className="inline-feedback" role="status">{notice}</p>}<div className="detail-note"><span>✳</span><p>Picked with care. Made for everyday living, and all the little moments in between.</p></div><div className="detail-footnote"><span>Considered design</span><span>Made to be kept</span></div>
                </div></div>
        </section>
    );
}
