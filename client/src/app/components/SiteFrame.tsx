"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth, useShop } from "@/app/context/ShopContext";

function MainNavigation() {
  const { user } = useAuth();
  const { cartCount, wishlist } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/products", label: "Shop" },
    { href: "/wishlist", label: `Saved${wishlist.length ? ` · ${wishlist.length}` : ""}` },
    { href: "/cart", label: `Bag${cartCount ? ` · ${cartCount}` : ""}` },
  ];

  return (
    <>
      <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? "Close" : "Menu"}</button>
      <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
        {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className={pathname === link.href ? "active" : ""}>{link.label}</Link>)}
        {user?.role === "admin" && <Link href="/dashboard/products" onClick={() => setMenuOpen(false)} className={pathname.startsWith("/dashboard") ? "active" : ""}>Studio</Link>}
      </nav>
    </>
  );
}

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.push("/");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <div className="announcement">Complimentary shipping on orders over $75 <span>✦</span> Thoughtfully made, made to last</div>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Forma home"><span className="brand-mark">f.</span> forma<span className="brand-dot">.</span></Link>
        <Suspense fallback={<nav className="main-nav" aria-label="Main navigation"><Link href="/products">Shop</Link><Link href="/wishlist">Saved</Link><Link href="/cart">Bag</Link></nav>}>
          <MainNavigation />
        </Suspense>
        <div className="header-account">
          {user ? <><span className="account-email">{user.email}</span><button className="text-button" onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button></> : <Link className="account-link" href="/login">Sign in <span aria-hidden="true">↗</span></Link>}
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <Link href="/" className="brand footer-brand"><span className="brand-mark">f.</span> forma<span className="brand-dot">.</span></Link>
        <p>Everyday objects, considered.</p>
        <span>© {year ?? ""} Forma Goods</span>
      </footer>
    </>
  );
}
