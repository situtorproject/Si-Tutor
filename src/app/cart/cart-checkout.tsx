"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/components/auth-provider";
import { useCart } from "@/components/cart-store";
import { useDemoAccess } from "@/components/course-access";
import { formatCoursePrice } from "@/lib/catalog";
import styles from "@/components/cart.module.css";

const methods = ["Stripe (card)", "PayPal", "Afterpay"] as const;

export function CartCheckout() {
  const cart = useCart();
  const { user, reload } = useAuth();
  const access = useDemoAccess();
  const [method, setMethod] = useState<(typeof methods)[number]>("Stripe (card)");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (done) {
    return (
      <div className={styles.page}>
        <div className={`${styles.panel} ${styles.success}`} role="status">
          <span className={styles.tick} aria-hidden="true">✓</span>
          <h2>Payment successful</h2>
          <p>{done} {done === 1 ? "cart item was" : "cart items were"} unlocked for 90 days. This was an example checkout, so no money was charged.</p>
          <Link href="/my-courses" className={styles.checkout}>Go to My Learning <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    );
  }

  async function pay() {
    if (busy || cart.count === 0) return;
    setBusy(true);
    setError("");
    try {
      const slugs = cart.items.filter((item) => item.kind === "course").map((item) => item.slug);
      const packages = cart.items.filter((item) => item.kind === "package").map((item) => ({ exam: item.exam, slug: item.slug }));
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "cart", slugs, packages, method }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "We could not complete the order.");
      cart.clear();
      await reload();
      setDone(cart.count);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not complete the order.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <h1>Your cart</h1>
      <p>{cart.count ? `${cart.count} ${cart.count === 1 ? "item" : "items"} ready to unlock for 90 days.` : "You have not added any courses yet."}</p>

      {cart.count === 0 ? (
        <div className={`${styles.panel} ${styles.success}`}>
          <span className={styles.emptyIcon} aria-hidden="true">🛒</span>
          <h2>Your cart is empty</h2>
          <p>Browse the courses and add the ones you like.</p>
          <Link href="/subjects" className={styles.checkout}>Browse courses <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <div className={styles.layout}>
          <section className={styles.panel} aria-label="Courses in your cart">
            <div className={styles.cartItemsHeading}>
              <h2>Cart items</h2>
              <button type="button" className={styles.pageClearButton} aria-haspopup="dialog" onClick={() => setConfirmClear(true)}>
                Clear Cart
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" /></svg>
              </button>
            </div>
            <ul className={styles.pageList}>
              {cart.items.map((item) => (
                <li key={item.id}>
                  <Link href={item.kind === "course" ? `/courses/${item.slug}` : `/pricing/checkout/package/${item.exam}/${item.slug}`} className={styles.thumb}><Image src={item.cover} alt="" width={110} height={82} /></Link>
                  <div>
                    <Link href={item.kind === "course" ? `/courses/${item.slug}` : `/pricing/checkout/package/${item.exam}/${item.slug}`} className={styles.itemTitle}>{item.title}</Link>
                    <small>{item.kind === "course" && (access.purchases[item.slug] ?? 0) > access.now ? "Already active · access will be extended" : "90 days access"}</small>
                  </div>
                  <strong>{formatCoursePrice(item.price)}</strong>
                  <button type="button" className={styles.remove} aria-label={`Remove ${item.title}`} onClick={() => cart.remove(item.id)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <aside className={styles.panel} aria-label="Order summary">
            <h2>Order summary</h2>
            <p className={styles.row}><span>Items ({cart.count})</span><strong>{formatCoursePrice(cart.total)}</strong></p>
            <p className={`${styles.row} ${styles.totalRow}`}><span>Total</span><strong>{formatCoursePrice(cart.total)}</strong></p>

            {!user ? (
              <>
                <Link href={`/login?next=${encodeURIComponent("/cart")}`} className={`${styles.checkout} ${styles.payButton}`}>Login to pay</Link>
                <p className={styles.note}>Your cart is saved. Once you log in you will come back here.</p>
              </>
            ) : (
              <>
                <h2 style={{ marginTop: 20 }}>Payment method</h2>
                {methods.map((item) => (
                  <label key={item} className={styles.method}>
                    <input type="radio" name="cart-method" checked={method === item} onChange={() => setMethod(item)} />
                    {item}
                  </label>
                ))}
                <button type="button" className={`${styles.checkout} ${styles.payButton}`} disabled={busy} onClick={pay}>
                  {busy ? "Processing…" : `Simulate purchase · ${formatCoursePrice(cart.total)}`}
                </button>
                <p className={styles.note}>Example checkout. No money will be charged.</p>
              </>
            )}
            {error && <p role="alert" className={styles.error}>{error}</p>}
          </aside>
        </div>
      )}

      <AnimatePresence>
        {confirmClear && (
          <motion.div className={styles.pageClearLayer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onClick={() => setConfirmClear(false)}>
            <motion.section className={styles.clearConfirm} role="alertdialog" aria-modal="true" aria-labelledby="page-clear-cart-title" aria-describedby="page-clear-cart-description" initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .97 }} transition={{ duration: .24, ease: [.22, 1, .36, 1] }} onClick={(event) => event.stopPropagation()}>
              <span className={styles.clearConfirmIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" /></svg>
              </span>
              <h3 id="page-clear-cart-title">Clear your cart?</h3>
              <p id="page-clear-cart-description">This will remove all {cart.count} {cart.count === 1 ? "item" : "items"} from your cart.</p>
              <div className={styles.clearConfirmActions}>
                <button type="button" className={styles.cancelClear} autoFocus onClick={() => setConfirmClear(false)}>Keep items</button>
                <button type="button" className={styles.confirmClear} onClick={() => { cart.clear(); setConfirmClear(false); }}>Clear cart</button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
