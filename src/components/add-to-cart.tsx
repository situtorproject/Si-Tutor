"use client";

import { CartIcon } from "./cart-icon";
import { presentCartAddResult, useCart } from "./cart-store";
import { useDemoAccess } from "./course-access";
import styles from "./cart.module.css";

/** "Add to cart" button for a course page. Shows "In cart" with a link to the cart once added. */
export function AddToCartButton({ slug }: { slug: string }) {
  const cart = useCart();
  const access = useDemoAccess(slug);
  if (access.active) return null;
  const inCart = cart.has(slug);
  return (
    <button type="button" className={styles.addButton} data-in-cart={inCart || undefined} onClick={() => presentCartAddResult(inCart ? "exists" : cart.add(slug), slug)}>
      <CartIcon size={18} />
      {inCart ? "In cart · View cart" : "Add to cart"}
    </button>
  );
}
