"use client";

import Link from "next/link";
import ProductCatalog from "@/app/components/ProductCatalog";
import { useAuth } from "@/app/context/ShopContext";

export default function ProductsPage() {
    const { user } = useAuth();

    return (
        <section className="section-wrap catalog-page">
            <div className="products-page-heading">
                <div className="page-intro"><span className="eyebrow"><span className="eyebrow-line" /> The collection</span><h1>Useful things.<br /><em>Better days.</em></h1><p>A rotating collection of objects picked for their function, feeling, and staying power.</p></div>
                {user?.role === "admin" && <Link className="button button-dark products-add-button" href="/dashboard/products/add">Add product <span>＋</span></Link>}
            </div>
            <ProductCatalog />
        </section>
    );
}
