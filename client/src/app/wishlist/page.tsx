"use client";

import Link from "next/link";
import { useAuth, useShop } from "@/app/context/ShopContext";
import ProductCard from "@/app/components/ProductCard";

export default function WishlistPage() {
    const { user, authLoading } = useAuth();
    const { wishlist, storeLoading } = useShop();
    return (
        <section className="section-wrap catalog-page">
            <div className="page-intro compact-intro"><span className="eyebrow"><span className="eyebrow-line" /> Kept close</span><h1>Your <em>saved things.</em></h1><p>The pieces you like enough to come back to.</p></div>
            {authLoading || storeLoading ? <div className="loading-state"><span className="spinner" />Finding your saved pieces…</div>
                : !user ? <div className="empty-state"><span className="empty-icon">♡</span><h3>Keep your favorites close</h3><p>Sign in to see the pieces you saved.</p><Link className="button button-dark" href="/login">Sign in <span>↗</span></Link></div>
                : wishlist.length ? <div className="product-grid">{wishlist.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}</div>
                : <div className="empty-state"><span className="empty-icon">♡</span><h3>Nothing saved just yet.</h3><p>Tap the little heart on anything that catches your eye.</p><Link className="button button-dark" href="/products">Find a favorite <span>↗</span></Link></div>}
        </section>
    );
}
