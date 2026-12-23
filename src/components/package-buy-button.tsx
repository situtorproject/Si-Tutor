"use client";

import { CatalogIcon } from "@/components/catalog-shell";
import { presentCartAddResult, useCart } from "@/components/cart-store";
import card from "@/app/subjects/catalog.module.css";

export function PackageBuyButton({ exam, slug }: { exam: "ielts" | "pte"; slug: string }) {
  const cart = useCart();
  return (
    <button type="button" className={card.courseBuyNowButton} onClick={() => presentCartAddResult(cart.addPackage(exam, slug), `package:${exam}:${slug}`)}>
      <span className={card.courseBuyNowIcon}><CatalogIcon name="cart" size={16} /></span>Buy Now
    </button>
  );
}
