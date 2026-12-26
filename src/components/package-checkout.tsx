"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "./auth-provider";
import { useDemoAccess } from "./course-access";
import styles from "./course-experience.module.css";

const paymentMethods = ["PayPal", "Stripe (card)", "Afterpay"] as const;

export default function PackageCheckout({ exam, packageSlug, name, price }: {
  exam: "ielts" | "pte";
  packageSlug: string;
  name: string;
  price: number;
}) {
  const { user, reload } = useAuth();
  const access = useDemoAccess();
  const [method, setMethod] = useState<(typeof paymentMethods)[number]>("Stripe (card)");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const next = `/pricing/checkout/package/${exam}/${packageSlug}`;

  if (done) return <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-900" role="status"><h2 className="text-xl font-bold">Payment successful</h2><p className="mt-1">Your {name} package is unlocked for 90 days. This was an example checkout, so no money was charged.</p><Link href="/my-courses" className={`${styles.primaryButton} mt-4`}>Go to My Learning →</Link></div>;
  if (access.loading) return <p role="status" className="mt-6 text-slate-500">Loading your account…</p>;
  if (!user) return <div className="mt-6 rounded-2xl bg-sky-50 p-5"><p className="font-semibold text-slate-900">Log In to continue</p><p className="mt-1 text-sm text-slate-600">Log In to your account to continue checkout with this package.</p><Link href={`/login?next=${encodeURIComponent(next)}`} className={`${styles.primaryButton} mt-4`}>Log In to pay →</Link></div>;

  return (
    <form className="mt-5" aria-busy={busy} onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: "package", slugs: [], method, exam, packageSlug }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error ?? "We could not complete the order.");
        await reload();
        setDone(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We could not complete the order.");
      } finally {
        setBusy(false);
      }
    }}>
      <p className="text-lg font-bold">${price} AUD · 90 days of access</p>
      <p className="mt-2 text-sm text-slate-600">Example checkout. No money will be charged.</p>
      <fieldset className="my-5 grid gap-2">
        <legend className="mb-2 font-semibold">Payment method</legend>
        {paymentMethods.map((item) => <label key={item} className="flex cursor-pointer items-center gap-3 rounded-lg border border-blue-100 p-3"><input type="radio" name="package-payment-method" checked={method === item} onChange={() => setMethod(item)} />{item}</label>)}
      </fieldset>
      <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? "Processing…" : `Simulate payment · $${price} AUD`}</button>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </form>
  );
}
