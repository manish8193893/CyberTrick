"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import axios from "axios";
import { useAuth } from "@/app/context/ShopContext";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const registering = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (registering) await signUp(email, password);
      else await signIn(email, password);
      router.push("/");
    } catch (reason) {
      setError(axios.isAxiosError(reason) ? reason.response?.data?.message ?? "Couldn't connect to the shop." : "Something went wrong.");
    } finally { setBusy(false); }
  }

  return (
    <section className="auth-page">
      <div className="auth-aside"><span className="eyebrow">A more considered everyday</span><p className="auth-quote">“The things we live with should make life feel a little more like <em>ours.</em>”</p><span className="auth-aside-foot">FORMA GOODS — EST. 2025</span></div>
      <div className="auth-panel"><span className="eyebrow"><span className="eyebrow-line" /> Your Forma account</span><h1>{registering ? "Come on in." : "Welcome back."}</h1><p className="auth-subtitle">{registering ? "Create an account to save the pieces you love." : "Sign in to pick up where you left off."}</p>
        <form className="auth-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete={registering ? "new-password" : "current-password"} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark auth-submit" disabled={busy}>{busy ? "One moment…" : registering ? "Create account" : "Sign in"}<span>↗</span></button>
        </form>
        <p className="auth-switch">{registering ? "Already have an account?" : "New around here?"} <Link href={registering ? "/login" : "/register"}>{registering ? "Sign in" : "Create an account"}</Link></p>
        <p className="auth-terms">By continuing, you agree to our terms and privacy policy.</p>
      </div>
    </section>
  );
}
