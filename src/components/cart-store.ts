"use client";

import { useMemo, useSyncExternalStore } from "react";
import { courses } from "@/lib/catalog";
import { ieltsPackages, ptePackages } from "@/lib/plans";

const storageKey = "si-tutor:cart";
const changeEvent = "si-tutor:cart-change";
const maxItems = 20;
const empty = "[]";

// The drawer's open state lives outside React so any button on the site can open it.
let drawerOpen = false;
const drawerListeners = new Set<() => void>();
const setDrawer = (open: boolean) => {
  drawerOpen = open;
  drawerListeners.forEach((listener) => listener());
};
export const openCart = () => setDrawer(true);
export const closeCart = () => setDrawer(false);
export function useCartOpen() {
  return useSyncExternalStore(
    (listener) => { drawerListeners.add(listener); return () => { drawerListeners.delete(listener); }; },
    () => drawerOpen,
    () => false,
  );
}

export type CartNoticeKind = "course-added" | "package-added" | "already-in-cart" | "cart-full";
export type CartNotice = { kind: CartNoticeKind; phase: "enter" | "exit" };
let cartNotice: CartNotice | null = null;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
const noticeListeners = new Set<() => void>();
function setCartNotice(value: CartNotice | null) {
  cartNotice = value;
  noticeListeners.forEach((listener) => listener());
}
export function showCartNotice(kind: CartNoticeKind) {
  if (noticeTimer) clearTimeout(noticeTimer);
  setCartNotice({ kind, phase: "enter" });
  noticeTimer = setTimeout(() => {
    setCartNotice({ kind, phase: "exit" });
    noticeTimer = setTimeout(() => setCartNotice(null), 240);
  }, 2500);
}
export function useCartNotice() {
  return useSyncExternalStore(
    (listener) => { noticeListeners.add(listener); return () => { noticeListeners.delete(listener); }; },
    () => cartNotice,
    () => null,
  );
}

let duplicateCartItem: { id: string; key: number } | null = null;
let duplicateHighlightKey = 0;
let duplicateItemTimer: ReturnType<typeof setTimeout> | undefined;
const duplicateItemListeners = new Set<() => void>();
function setDuplicateCartItem(item: { id: string; key: number } | null) {
  duplicateCartItem = item;
  duplicateItemListeners.forEach((listener) => listener());
}
export function useDuplicateCartItem() {
  return useSyncExternalStore(
    (listener) => { duplicateItemListeners.add(listener); return () => { duplicateItemListeners.delete(listener); }; },
    () => duplicateCartItem,
    () => null,
  );
}
function highlightDuplicateCartItem(id: string) {
  if (duplicateItemTimer) clearTimeout(duplicateItemTimer);
  duplicateHighlightKey += 1;
  setDuplicateCartItem({ id, key: duplicateHighlightKey });
  duplicateItemTimer = setTimeout(() => setDuplicateCartItem(null), 2000);
}

export type MobileCartConfirmKind = "added" | "exists" | "full";
let mobileCartConfirm: MobileCartConfirmKind | null = null;
let mobileConfirmTimer: ReturnType<typeof setTimeout> | undefined;
const mobileConfirmListeners = new Set<() => void>();
export function showMobileCartConfirm(kind: MobileCartConfirmKind) {
  if (mobileConfirmTimer) clearTimeout(mobileConfirmTimer);
  mobileCartConfirm = kind;
  mobileConfirmListeners.forEach((listener) => listener());
  mobileConfirmTimer = setTimeout(closeMobileCartConfirm, 2000);
}
export function closeMobileCartConfirm() {
  if (mobileConfirmTimer) clearTimeout(mobileConfirmTimer);
  mobileConfirmTimer = undefined;
  mobileCartConfirm = null;
  mobileConfirmListeners.forEach((listener) => listener());
}
export function useMobileCartConfirm() {
  return useSyncExternalStore(
    (listener) => { mobileConfirmListeners.add(listener); return () => { mobileConfirmListeners.delete(listener); }; },
    () => mobileCartConfirm,
    () => null,
  );
}

export function presentCartAddResult(result: "added" | "exists" | "full" | "invalid", itemId?: string) {
  if (typeof window !== "undefined" && window.matchMedia("(max-width: 760px) and (pointer: coarse)").matches) {
    showMobileCartConfirm(result === "added" ? "added" : result === "exists" ? "exists" : "full");
    return;
  }
  showCartNotice(result === "added" ? "course-added" : result === "exists" ? "already-in-cart" : "cart-full");
  if (result === "exists" && itemId) highlightDuplicateCartItem(itemId);
  openCart();
}

function read() {
  try {
    return localStorage.getItem(storageKey) ?? empty;
  } catch {
    return empty;
  }
}

function write(slugs: string[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(slugs));
  } catch {
    // Storage can be unavailable (private mode); the cart then simply does not persist.
  }
  window.dispatchEvent(new Event(changeEvent));
}

function parse(snapshot: string): string[] {
  try {
    const value: unknown = JSON.parse(snapshot);
    if (Array.isArray(value)) return value.filter((id): id is string => {
      if (typeof id !== "string") return false;
      if (courses.some((course) => course.slug === id)) return true;
      const [, exam, slug] = id.split(":");
      return id.startsWith("package:") && (exam === "pte" ? ptePackages : exam === "ielts" ? ieltsPackages : []).some((item) => item.slug === slug);
    });
  } catch {
    // Ignore unreadable data.
  }
  return [];
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, read, () => empty);
  return useMemo(() => {
    const slugs = parse(snapshot);
    const items = slugs.map((id) => {
      if (id.startsWith("package:")) {
        const [, exam, slug] = id.split(":");
        const item = (exam === "pte" ? ptePackages : ieltsPackages).find((entry) => entry.slug === slug);
        return item ? { id, kind: "package" as const, exam, slug, title: item.name, cover: item.cover, price: item.price } : null;
      }
      const course = courses.find((item) => item.slug === id);
      return course ? { id, kind: "course" as const, slug: course.slug, title: course.title, cover: course.cover, price: course.price } : null;
    }).filter((item): item is NonNullable<typeof item> => item !== null);
    const total = items.reduce((sum, course) => sum + course.price, 0);
    return {
      items,
      count: items.length,
      total,
      has: (slug: string) => slugs.includes(slug),
      add: (slug: string) => {
        if (slugs.includes(slug)) return "exists" as const;
        if (slugs.length >= maxItems) return "full" as const;
        write([...slugs, slug]);
        return "added" as const;
      },
      addPackage: (exam: "ielts" | "pte", slug: string) => {
        const packageList = exam === "pte" ? ptePackages : ieltsPackages;
        const id = `package:${exam}:${slug}`;
        if (!packageList.some((item) => item.slug === slug)) return "invalid" as const;
        if (slugs.includes(id)) return "exists" as const;
        if (slugs.length >= maxItems) return "full" as const;
        write([...slugs, id]);
        return "added" as const;
      },
      remove: (id: string) => write(slugs.filter((item) => item !== id)),
      clear: () => write([]),
    };
  }, [snapshot]);
}
