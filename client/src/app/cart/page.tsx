"use client";

import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { useAuth, useShop } from "@/app/context/ShopContext";
import { getFinalPrice } from "@/app/types/shop";

export default function CartPage() {
  const { user, authLoading } = useAuth();
  const { cart, setCartQuantity, removeFromCart, storeLoading } = useShop();
  const [notice, setNotice] = useState("");
  const subtotal = cart.reduce((total, item) => total + getFinalPrice(item.product) * item.quantity, 0);

  async function changeQuantity(productId: string, quantity: number) {
    setNotice("");
    try { await setCartQuantity(productId, quantity); }
    catch (error) { setNotice(axios.isAxiosError(error) ? error.response?.data?.message ?? "Could not update quantity." : "Could not update quantity."); }
  }

  async function remove(productId: string) {
    setNotice("");
    try { await removeFromCart(productId); }
    catch { setNotice("Could not remove that item right now."); }
  }

  return (
    <section className="section-wrap cart-page">
      <div className="page-intro compact-intro"><span className="eyebrow"><span className="eyebrow-line" /> Your selection</span><h1>Your <em>bag.</em></h1><p>The good things you picked out, all in one place.</p></div>
      {authLoading || storeLoading ? <div className="loading-state"><span className="spinner" />Gathering your things…</div>
        : !user ? <div className="empty-state"><span className="empty-icon">♡</span><h3>Your bag is waiting</h3><p>Sign in to see and manage your bag.</p><Link className="button button-dark" href="/login">Sign in to your account <span>↗</span></Link></div>
        : cart.length === 0 ? <div className="empty-state"><span className="empty-icon">✳</span><h3>A little room for something good.</h3><p>Your bag is empty for now.</p><Link className="button button-dark" href="/products">Explore the collection <span>↗</span></Link></div>
        : <div className="cart-layout"><div className="cart-list"><div className="cart-list-head"><span>Piece</span><span>Quantity</span><span>Price</span></div>{cart.map(({ product, quantity }) => <article className="cart-row" key={product._id}>
          <Link className="cart-thumb" href={`/products/${product._id}`}>{product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <span>{product.category.slice(0, 1)}</span>}</Link>
          <div className="cart-product"><span className="eyebrow">{product.category}</span><Link href={`/products/${product._id}`} className="cart-product-name">{product.name}</Link><span className="cart-mobile-price">{product.discount > 0 && <del>${Number(product.price).toFixed(2)} </del>}${getFinalPrice(product).toFixed(2)}</span><button className="remove-link" onClick={() => void remove(product._id)}>Remove</button></div>
          <div className="quantity-control"><button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => void changeQuantity(product._id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => void changeQuantity(product._id, quantity + 1)}>+</button></div>
          <strong className="cart-line-price">${(getFinalPrice(product) * quantity).toFixed(2)}</strong>
        </article>)}{notice && <p className="form-error" role="alert">{notice}</p>}<Link className="underlined-link cart-back" href="/products">← Keep browsing</Link></div>
        <aside className="order-summary"><span className="eyebrow">A small recap</span><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><div className="summary-line"><span>Shipping</span><span>Calculated at checkout</span></div><div className="summary-total"><span>Total</span><strong>${subtotal.toFixed(2)}</strong></div><button className="button button-dark checkout-button" onClick={() => setNotice("Checkout isn't configured yet. Your bag is saved.")}>Continue to checkout <span>↗</span></button><p className="secure-note">♡ &nbsp; A thoughtful purchase, every time.</p>{notice && <p className="inline-feedback" role="status">{notice}</p>}</aside></div>}
    </section>
  );
}
