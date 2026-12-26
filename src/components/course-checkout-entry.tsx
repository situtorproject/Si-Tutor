"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { presentCartAddResult, useCart } from "./cart-store";
import { useDemoAccess } from "./course-access";
import styles from "./course-experience.module.css";

/** Keep older checkout links connected to the shared cart. */
export function CourseCheckoutEntry({ slug }: { slug: string }) {
  const cart = useCart();
  const access = useDemoAccess(slug);
  const router = useRouter();
  const handled = useRef(false);
  useEffect(() => {
    if (access.loading || handled.current) return;
    handled.current = true;
    if (access.active) { router.replace(`/courses/${slug}/learn`); return; }
    const result = cart.add(slug);
    if (result === "full") presentCartAddResult(result, slug);
    router.replace("/cart");
  }, [access.loading, access.active, cart, router, slug]);
  return <main id="main-content" className={styles.main}><p role="status">Opening checkout…</p><Link href="/cart" className={styles.primaryButton}>Continue to cart</Link></main>;
}
