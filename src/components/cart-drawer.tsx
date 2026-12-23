"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { formatCoursePrice } from "@/lib/catalog";
import { CartIcon } from "./cart-icon";
import { closeCart, closeMobileCartConfirm, openCart, useCart, useCartNotice, useCartOpen, useDuplicateCartItem, useMobileCartConfirm } from "./cart-store";
import styles from "./cart.module.css";

/** Cart button for the site header. */
export function CartButton() {
  const { count } = useCart();
  return (
    <button type="button" className={styles.cartButton} aria-label={count ? `Open cart, ${count} ${count === 1 ? "course" : "courses"}` : "Open cart"} onClick={openCart}>
      <CartIcon />
      {count > 0 && <span className={styles.badge} key={count}>{count}</span>}
    </button>
  );
}

/** Slide-in cart panel. Mounted once in the layout. */
export function CartDrawer() {
  const open = useCartOpen();
  const cart = useCart();
  const notice = useCartNotice();
  const duplicateItem = useDuplicateCartItem();
  const mobileConfirm = useMobileCartConfirm();
  const pathname = usePathname();
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => { closeCart(); setConfirmClear(false); }, [pathname]);
  useEffect(() => {
    if (!open || !duplicateItem) return;
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-cart-item-id="${duplicateItem.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, duplicateItem]);
  useEffect(() => {
    if (!open && !mobileConfirm) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (confirmClear) setConfirmClear(false);
      else if (mobileConfirm) closeMobileCartConfirm();
      else closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, confirmClear, mobileConfirm]);

  return (
    <>
    <div className={styles.layer} data-open={open || undefined} aria-hidden={!open}>
      <button type="button" className={styles.scrim} tabIndex={-1} aria-label="Close cart" onClick={closeCart} />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Shopping cart">
        <header className={styles.drawerHead}>
          <h2><CartIcon size={22} /> Your cart <span>{cart.count}</span></h2>
          <button type="button" className={styles.close} aria-label="Close cart" onClick={closeCart}>×</button>
        </header>
        {notice && (
          <div className={styles.cartNotice} data-phase={notice.phase} data-kind={notice.kind} role="status" aria-live="polite">
            <span className={styles.noticeMark} aria-hidden="true">{notice.kind === "already-in-cart" ? "i" : notice.kind === "cart-full" ? "!" : "✓"}</span>
            <span>{notice.kind === "course-added" ? "Course added to cart successfully." : notice.kind === "package-added" ? "Package added to cart successfully." : notice.kind === "already-in-cart" ? "This item is already in your cart." : "Your cart can hold up to 20 items."}</span>
          </div>
        )}

        {cart.count === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}><CartIcon size={34} /></span>
            <p>Your cart is empty</p>
            <small>Add a course and it will wait for you here.</small>
            <Link href="/subjects" className={styles.ghost}>Browse courses</Link>
          </div>
        ) : (
          <>
            <ul className={styles.list}>
              {cart.items.map((item) => (
                <li key={item.id} data-cart-item-id={item.id} data-duplicate-highlight={duplicateItem?.id === item.id ? duplicateItem.key : undefined}>
                  <Link href={item.kind === "course" ? `/courses/${item.slug}` : `/pricing/checkout/package/${item.exam}/${item.slug}`} className={styles.thumb}><Image src={item.cover} alt="" width={96} height={72} /></Link>
                  <div>
                    <Link href={item.kind === "course" ? `/courses/${item.slug}` : `/pricing/checkout/package/${item.exam}/${item.slug}`} className={styles.itemTitle}>{item.title}</Link>
                    <small>90 days access</small>
                    <strong>{formatCoursePrice(item.price)}</strong>
                  </div>
                  <button type="button" className={styles.remove} aria-label={`Remove ${item.title}`} onClick={() => cart.remove(item.id)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" /></svg>
                  </button>
                </li>
              ))}
            </ul>
            <footer className={styles.drawerFoot}>
              <p className={styles.subtotal}><span>Subtotal</span><strong>{formatCoursePrice(cart.total)}</strong></p>
              <Link href="/cart" className={styles.checkout}>Checkout <span aria-hidden="true">→</span></Link>
              <button type="button" className={styles.clear} aria-haspopup="dialog" onClick={() => setConfirmClear(true)}>
                Clear cart
                <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8l1-12M9 7V4h6v3" /></svg>
              </button>
            </footer>
          </>
        )}
        <AnimatePresence>
          {confirmClear && (
            <motion.div className={styles.clearConfirmLayer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onClick={() => setConfirmClear(false)}>
              <motion.section className={styles.clearConfirm} role="alertdialog" aria-modal="true" aria-labelledby="clear-cart-title" aria-describedby="clear-cart-description" initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .97 }} transition={{ duration: .24, ease: [.22, 1, .36, 1] }} onClick={(event) => event.stopPropagation()}>
                <span className={styles.clearConfirmIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" /></svg>
                </span>
                <h3 id="clear-cart-title">Clear your cart?</h3>
                <p id="clear-cart-description">This will remove all {cart.count} {cart.count === 1 ? "item" : "items"} from your cart.</p>
                <div className={styles.clearConfirmActions}>
                  <button type="button" className={styles.cancelClear} autoFocus onClick={() => setConfirmClear(false)}>Keep items</button>
                  <button type="button" className={styles.confirmClear} onClick={() => { cart.clear(); setConfirmClear(false); }}>Clear cart</button>
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
    <AnimatePresence>
      {mobileConfirm && (
        <motion.div className={styles.mobileCartConfirmLayer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
          <motion.section className={styles.clearConfirm} role="alertdialog" aria-modal="true" aria-labelledby="mobile-cart-title" aria-describedby="mobile-cart-description" initial={{ opacity: 0, y: 20, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .97 }} transition={{ duration: .28, ease: [.22, 1, .36, 1] }}>
            <span className={styles.addedConfirmIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
            </span>
            <h3 id="mobile-cart-title">{mobileConfirm === "added" ? "Added to your cart!" : mobileConfirm === "exists" ? "Already in your cart" : "Your cart is full"}</h3>
            <p id="mobile-cart-description">{mobileConfirm === "added" ? "The item was added to your cart successfully." : mobileConfirm === "exists" ? "This item is already in your cart." : "Your cart can hold up to 20 items."}</p>
            <div className={`${styles.clearConfirmActions} ${styles.clearConfirmSingleAction}`}>
              <button type="button" className={styles.acknowledgeCartConfirm} autoFocus onClick={closeMobileCartConfirm}>Confirm</button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
