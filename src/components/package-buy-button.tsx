"use client";

import { CatalogIcon } from "@/components/catalog-shell";
import { presentCartAddResult, useCart } from "@/components/cart-store";
import card from "@/app/subjects/catalog.module.css";
import { useRouter } from "next/navigation";

export function PackageBuyButton({ exam, slug }: { exam: "ielts" | "pte"; slug: string }) {
  const cart = useCart();
  const addToCart = () => presentCartAddResult(cart.addPackage(exam, slug), `package:${exam}:${slug}`);
  const router = useRouter();
  const buyNow = () => {
    const result = cart.addPackage(exam, slug);
    if (result === "full" || result === "invalid") {
      presentCartAddResult(result, `package:${exam}:${slug}`);
      return;
    }
    router.push("/cart");
  };
  return (
    <span className={card.packageBuyActions}>
      <button type="button" className={card.courseBuyNowButton} data-action="add-to-cart" onClick={addToCart}>
        <span className={card.courseBuyNowIcon}><CatalogIcon name="cart" size={16} /></span>Add to Cart
      </button>
      <button type="button" className={card.courseBuyNowButton} data-action="buy-now" onClick={buyNow}>
        <span className={card.courseBuyNowIcon}><CatalogIcon name="tag" size={16} /></span>Buy Now
      </button>
    </span>
  );
}
