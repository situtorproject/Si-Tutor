"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { courses as allCourses, formatCoursePrice, type Course } from "@/lib/catalog";
import { bundleTotal, formatAud, type PlanId } from "@/lib/plans";
import { useAuth } from "./auth-provider";
import styles from "./course-experience.module.css";

const storageKey = (userId: string) => `si-tutor:demo-purchases:${userId}`;
const changeEvent = "si-tutor:demo-purchases-change";
const empty = '{"purchases":{}}';
const methods = ["PayPal", "Stripe (card)", "Afterpay"] as const;

type DemoState = { purchases: Record<string, number> };

// An All-Access Pass is stored under this key and unlocks every course (including ones added later).
export const allAccessKey = "plan:all-access";

function readSnapshot(userId: string) {
  try {
    return localStorage.getItem(storageKey(userId)) ?? empty;
  } catch {
    return empty;
  }
}

function parseState(snapshot: string): DemoState {
  try {
    const state: DemoState = JSON.parse(snapshot);
    if (state.purchases && typeof state.purchases === "object" && !Array.isArray(state.purchases)) return state;
  } catch {
    // Use empty demo state when stored data cannot be read.
  }
  return { purchases: {} };
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}


export function useDemoAccess(slug?: string) {
  const { user, loading } = useAuth();
  const saved = parseState(useSyncExternalStore(subscribe, () => user ? readSnapshot(user.id) : empty, () => empty));
  const seeded = Object.fromEntries((user?.enrollments ?? []).map((item) => [item.courseSlug, Date.parse(item.expiresAt)]));
  // Server records (purchases, admin extensions or revocations) win over older browser-only demo purchases.
  const purchases: Record<string, number> = { ...saved.purchases, ...seeded };
  const allAccess = purchases[allAccessKey];
  if (typeof allAccess === "number" && Number.isFinite(allAccess)) {
    for (const course of allCourses) purchases[course.slug] = Math.max(purchases[course.slug] ?? 0, allAccess);
  }
  const state = { signedIn: !!user, loading, purchases, allAccessExpiry: Number.isFinite(allAccess) ? allAccess : null };
  // Courses added by an admin are not in the static list, so the All-Access Pass also covers them here.
  const value = slug ? (state.purchases[slug] ?? (Number.isFinite(allAccess) ? allAccess : undefined)) : undefined;
  const expiry = typeof value === "number" && Number.isFinite(value) ? value : null;
  const [now, setNow] = useState(() => Date.now());

  const nextExpiry = slug ? expiry : Object.values(state.purchases).reduce<number | null>((next, date) =>
    Number.isFinite(date) && date > now && (next === null || date < next) ? date : next, null);

  useEffect(() => {
    if (nextExpiry === null || nextExpiry <= now) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(nextExpiry - Date.now(), 2_147_483_647)));
    return () => window.clearTimeout(timer);
  }, [nextExpiry, now]);

  return { ...state, now, expiry, active: state.signedIn && expiry !== null && expiry > now, expired: expiry !== null && expiry <= now };
}

/** Records the demo order on the server (so admins see it) and refreshes the account's enrollments. */
async function recordOrder(body: { plan: "single" | "bundle" | "all-access" | "package"; slugs: string[]; method: string; exam?: "ielts" | "pte"; packageSlug?: string }) {
  const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "We could not complete the order.");
}

export function PackageCheckout({ exam, packageSlug, name, price }: { exam: "ielts" | "pte"; packageSlug: string; name: string; price: number }) {
  const { user, reload } = useAuth();
  const access = useDemoAccess();
  const router = useRouter();
  const [method, setMethod] = useState<(typeof methods)[number]>("Stripe (card)");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const next = `/pricing/checkout/package/${exam}/${packageSlug}`;

  if (done) return <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-900" role="status"><h2 className="text-xl font-bold">Payment successful</h2><p className="mt-1">Your {name} package is unlocked for 90 days. This was an example checkout, so no money was charged.</p><Link href="/my-courses" className={`${styles.primaryButton} mt-4`}>Go to My Learning →</Link></div>;
  if (access.loading) return <p role="status" className="mt-6 text-slate-500">Loading your account…</p>;
  if (!user) return <div className="mt-6 rounded-2xl bg-sky-50 p-5"><p className="font-semibold text-slate-900">Login to continue</p><p className="mt-1 text-sm text-slate-600">Your package will be ready at checkout after you log in.</p><Link href={`/login?next=${encodeURIComponent(next)}`} className={`${styles.primaryButton} mt-4`}>Login to pay →</Link></div>;

  return (
    <form className="mt-5" aria-busy={busy} onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        await recordOrder({ plan: "package", slugs: [], method, exam, packageSlug });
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
        {methods.map((item) => <label key={item} className="flex cursor-pointer items-center gap-3 rounded-lg border border-blue-100 p-3"><input type="radio" name="package-payment-method" checked={method === item} onChange={() => setMethod(item)} />{item}</label>)}
      </fieldset>
      <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? "Processing…" : `Simulate payment · $${price} AUD`}</button>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </form>
  );
}


export function CourseAccess({ slug, cart = false }: { slug: string; cart?: boolean }) {
  const access = useDemoAccess(slug);
  const base = `/courses/${slug}`;
  const checkout = base + "/checkout";
  const href = access.active ? base + "/learn" : access.signedIn ? checkout : `/login?next=${encodeURIComponent(checkout)}`;
  const label = access.active ? "Continue Learning" : cart ? (access.expired ? "Buy Again" : "Buy Course") : !access.signedIn ? "Login to buy" : access.expired ? "Buy Again" : "Buy this course";
  const showCart = cart && !access.active;
  return (
    <div className="my-3">
      <Link className={styles.primaryButton} href={href}>
        {showCart && <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2.5l2.2 10.5h10.3L20.5 7H6.3M9.5 19.5h.01M17 19.5h.01" /></svg>}
        {label}
        {showCart && <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>}
      </Link>
      {access.active && access.expiry && <p className="mt-2 text-sm">Access until {new Date(access.expiry).toLocaleDateString("en-AU")}</p>}
      {access.expired && <p className="mt-2 text-sm">Access expired</p>}
    </div>
  );
}

export function DemoCheckout({ course }: { course: Course }) {
  const { user, reload } = useAuth();
  const access = useDemoAccess(course.slug);
  const router = useRouter();
  const [method, setMethod] = useState<(typeof methods)[number]>("Stripe (card)");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!access.signedIn || access.active) return <CourseAccess slug={course.slug} />;

  return (
    <form className="mt-5" aria-busy={busy} onSubmit={async (event) => {
      event.preventDefault();
      if (!user || busy) return;
      setBusy(true);
      setError("");
      try {
        await recordOrder({ plan: "single", slugs: [course.slug], method });
        await reload();
        router.push(`/courses/${course.slug}/learn`);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We could not complete the order.");
        setBusy(false);
      }
    }}>
      <p className="text-lg font-bold">{formatCoursePrice(course.price)} · 90 days of access</p>
      <p className="mt-2 text-sm text-slate-600">Example checkout. No money will be charged.</p>
      <fieldset className="my-5 grid gap-2">
        <legend className="mb-2 font-semibold">Payment method</legend>
        {methods.map((item) => (
          <label key={item} className="flex cursor-pointer items-center gap-3 rounded-lg border border-blue-100 p-3">
            <input type="radio" name="payment-method" value={item} checked={method === item} onChange={() => setMethod(item)} />
            {item}
          </label>
        ))}
      </fieldset>
      <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? "Processing…" : "Simulate purchase"}</button>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </form>
  );
}

// Courses picked in the pricing pop-up carry over to checkout (kept in this tab only).
function readSavedBundle(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem("si-tutor:bundle-selection") ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((slug): slug is string => allCourses.some((course) => course.slug === slug)).slice(0, 3);
  } catch {
    return [];
  }
}

/** Demo checkout for the 3-Course Bundle and the All-Access Pass. No money is charged. */
export function PlanCheckout({ plan, price }: { plan: Exclude<PlanId, "single">; price: number }) {
  const { user, reload } = useAuth();
  const access = useDemoAccess();
  const router = useRouter();
  const [method, setMethod] = useState<(typeof methods)[number]>("Stripe (card)");
  const [selected, setSelected] = useState<string[]>(readSavedBundle);
  const [error, setError] = useState("");
  const bundle = plan === "bundle";
  const next = `/pricing/checkout/${plan}`;

  if (access.loading) return <p role="status" className="mt-6 text-slate-500">Loading your account…</p>;
  if (!access.signedIn) {
    return (
      <div className="mt-6 rounded-2xl bg-sky-50 p-5">
        <p className="font-semibold text-slate-900">Login to continue</p>
        <p className="mt-1 text-sm text-slate-600">Your plan is saved to your SI Tutor account.</p>
        <Link className="mt-4 inline-flex rounded-full bg-sky-200 px-5 py-2.5 text-sm font-bold text-sky-950 hover:bg-sky-300" href={`/login?next=${encodeURIComponent(next)}`}>Login</Link>
      </div>
    );
  }

  const total = bundle ? bundleTotal(selected.map((slug) => allCourses.find((course) => course.slug === slug)?.price ?? 0)) : price;
  const retail = selected.reduce((sum, slug) => sum + (allCourses.find((course) => course.slug === slug)?.price ?? 0), 0);
  const allActive = access.allAccessExpiry !== null && access.allAccessExpiry > access.now;
  const toggle = (slug: string) => setSelected((current) =>
    current.includes(slug) ? current.filter((item) => item !== slug) : current.length >= 3 ? current : [...current, slug]);

  return (
    <form className="mt-6" onSubmit={async (event) => {
      event.preventDefault();
      if (!user) return;
      if (bundle && selected.length !== 3) {
        setError("Choose exactly 3 courses for your bundle.");
        return;
      }
      try {
        await recordOrder({ plan, slugs: bundle ? selected : [], method });
        await reload();
        router.push("/my-courses");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We could not complete the order.");
      }
    }}>
      {allActive && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Your All-Access Pass is active until {new Date(access.allAccessExpiry!).toLocaleDateString("en-AU")}.</p>}
      {bundle && (
        <fieldset className="mb-6">
          <legend className="mb-3 flex w-full items-center justify-between font-semibold text-slate-900">
            Choose 3 courses
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900" aria-live="polite">{selected.length} of 3 selected</span>
          </legend>
          <div className="grid max-h-[420px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {allCourses.map((course) => {
              const checked = selected.includes(course.slug);
              const owned = (access.purchases[course.slug] ?? 0) > access.now;
              return (
                <label key={course.slug} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${checked ? "border-sky-400 bg-sky-50" : "border-slate-200 hover:border-sky-200"} ${!checked && selected.length >= 3 ? "opacity-50" : ""}`}>
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-sky-600" checked={checked} disabled={!checked && selected.length >= 3} onChange={() => toggle(course.slug)} />
                  <span>
                    <span className="block font-medium text-slate-900">{course.title}</span>
                    {owned && <span className="text-xs text-emerald-700">Already active · access will be extended</span>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      <fieldset className="mb-6 grid gap-2">
        <legend className="mb-2 font-semibold text-slate-900">Payment method</legend>
        {methods.map((item) => (
          <label key={item} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${method === item ? "border-sky-400 bg-sky-50" : "border-slate-200"}`}>
            <input type="radio" className="accent-sky-600" name="payment-method" value={item} checked={method === item} onChange={() => setMethod(item)} />
            {item}
          </label>
        ))}
      </fieldset>
      <button type="submit" className="w-full rounded-full bg-gradient-to-r from-sky-200 to-sky-300 px-6 py-3.5 text-sm font-bold text-sky-950 shadow-[0_14px_28px_-14px_rgba(14,165,233,0.7)] transition hover:-translate-y-0.5 disabled:opacity-60" disabled={bundle && selected.length !== 3}>
        Simulate purchase · {bundle && selected.length !== 3 ? "choose 3 courses" : formatAud(total)}
      </button>
      {bundle && selected.length === 3 && <p className="mt-2 text-center text-xs text-emerald-700">Worth {formatAud(retail)} · you save {formatAud(Math.round((retail - total) * 100) / 100)} (10% off)</p>}
      <p className="mt-3 text-center text-xs text-slate-500">Example checkout. No money will be charged. Access lasts 90 days.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </form>
  );
}

export function DemoLibrary({ courses }: { courses: Pick<Course, "slug" | "title">[] }) {
  const { user, logout } = useAuth();
  const { signedIn, purchases, loading } = useDemoAccess();
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  if (loading) return <p role="status">Loading your courses…</p>;
  if (!signedIn) return <Link className={styles.primaryButton} href="/login?next=/my-courses">Login</Link>;

  const purchased = courses.filter(({ slug }) => purchases[slug]);
  return (
    <>
      {user && <p className="my-4 text-slate-600">Welcome, <strong className="text-slate-900">{user.firstName} {user.lastName}</strong> · {user.level}</p>}
      {purchased.length ? (
        <ul className="my-4 grid gap-4">
          {purchased.map(({ slug, title }) => (
            <li key={slug} className="rounded-xl border border-blue-100 p-4">
              <Link className="font-bold hover:underline" href={`/courses/${slug}`}>{title}</Link>
              <CourseAccess slug={slug} />
            </li>
          ))}
        </ul>
      ) : <p className="my-4">Choose a course to start your demo library.</p>}
      <div className="flex flex-wrap items-center gap-4">
        <Link className={styles.outlineButton} href="/subjects">Browse Courses</Link>
        <button type="button" className={styles.outlineButton} disabled={loggingOut} onClick={async () => {
          setLoggingOut(true);
          try {
            await logout();
          } catch {
            setError("Unable to clear the demo login in this browser.");
          } finally {
            setLoggingOut(false);
          }
        }}>{loggingOut ? "Logging out…" : "Log Out"}</button>
      </div>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </>
  );
}
