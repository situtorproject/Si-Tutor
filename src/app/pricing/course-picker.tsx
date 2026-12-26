"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

import { formatCoursePrice, type Course, type Subject } from "@/lib/catalog";
import { bundleTotal, formatAud, type Plan } from "@/lib/plans";
import styles from "./course-picker.module.css";

export const bundleSelectionKey = "si-tutor:bundle-selection";

type Props = {
  plan: Plan;
  subjects: readonly Subject[];
  courses: readonly Course[];
  open: boolean;
  onClose: () => void;
};

export function CoursePicker({ plan, subjects, courses, open, onClose }: Props) {
  const router = useRouter();
  const bundle = plan.id === "bundle";
  const limit = bundle ? 3 : 1;
  const [selected, setSelected] = useState<string[]>([]);
  const [category, setCategory] = useState("all");
  const dialog = useRef<HTMLDivElement>(null);

  const groups = useMemo(
    () => subjects.map((subject) => ({ subject, items: courses.filter((course) => course.subjectSlug === subject.slug) })).filter((group) => group.items.length > 0),
    [subjects, courses],
  );
  const visible = category === "all" ? groups : groups.filter((group) => group.subject.slug === category);
  const picked = selected.map((slug) => courses.find((course) => course.slug === slug)).filter((course): course is Course => Boolean(course));
  const full = selected.length >= limit;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open, onClose]);

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (limit === 1) return [slug];
      return current.length >= limit ? current : [...current, slug];
    });
  }

  function proceed() {
    if (selected.length !== limit) return;
    if (bundle) {
      try { sessionStorage.setItem(bundleSelectionKey, JSON.stringify(selected)); } catch { /* selection simply will not carry over */ }
      router.push("/pricing/checkout/bundle");
    } else {
      router.push(`/courses/${selected[0]}`);
    }
  }

  const retail = picked.reduce((sum, course) => sum + course.price, 0);
  const discounted = bundleTotal(picked.map((course) => course.price));

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className={styles.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="picker-title"
            className={styles.dialog}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className={styles.head}>
              <div>
                <p className={styles.eyebrow}>{bundle ? "3-COURSE BUNDLE" : "SINGLE COURSE"}</p>
                <h2 id="picker-title">{bundle ? "Choose your 3 courses" : "Choose your course"}</h2>
                <p className={styles.sub}>
                  {bundle ? "Mix any categories. " : ""}
                  {bundle ? <strong>10% off the combined price</strong> : <strong>From ${plan.price} AUD</strong>}
                  {" · "}90 days access
                </p>
              </div>
              <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </button>
            </header>

            <div className={styles.tabs} role="tablist" aria-label="Course categories">
              {[{ slug: "all", name: "All" }, ...groups.map(({ subject }) => ({ slug: subject.slug, name: subject.name }))].map((tab) => (
                <button key={tab.slug} type="button" role="tab" aria-selected={category === tab.slug} onClick={() => setCategory(tab.slug)}>{tab.name}</button>
              ))}
            </div>

            <div className={styles.body}>
              {visible.map(({ subject, items }) => (
                <section key={subject.slug} aria-label={subject.name}>
                  <h3>{subject.name}</h3>
                  <div className={styles.grid}>
                    {items.map((course) => {
                      const checked = selected.includes(course.slug);
                      const disabled = !checked && full && limit > 1;
                      return (
                        <label key={course.slug} className={styles.course} data-checked={checked || undefined} data-disabled={disabled || undefined}>
                          <input type={limit === 1 ? "radio" : "checkbox"} name="picker-course" checked={checked} disabled={disabled} onChange={() => toggle(course.slug)} />
                          <span className={styles.thumb}>
                            <Image src={course.cover} alt="" fill sizes="64px" />
                          </span>
                          <span className={styles.info}>
                            <span className={styles.title}>{course.title}</span>
                            <span className={styles.price}>{formatCoursePrice(course.price)}</span>
                          </span>
                          <span className={styles.tick} aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="m6.5 12.5 3.6 3.6L17.5 8.7" /></svg>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            <footer className={styles.foot}>
              <div className={styles.slots} aria-live="polite">
                {Array.from({ length: limit }).map((_, index) => {
                  const course = picked[index];
                  return (
                    <span key={index} className={styles.slot} data-filled={course ? true : undefined}>
                      {course ? (
                        <>
                          <span>{course.title}</span>
                          <button type="button" onClick={() => toggle(course.slug)} aria-label={`Remove ${course.title}`}>×</button>
                        </>
                      ) : (
                        <span>{limit === 1 ? "Pick a course" : `Slot ${index + 1}`}</span>
                      )}
                    </span>
                  );
                })}
              </div>
              <div className={styles.action}>
                <p>
                  {bundle
                    ? selected.length === limit
                      ? <><s>{formatAud(retail)}</s> <strong>{formatAud(discounted)} AUD</strong> · you save {formatAud(Math.round((retail - discounted) * 100) / 100)}</>
                      : <>{selected.length} of {limit} selected{picked.length ? <> · subtotal {formatAud(retail)}</> : null}</>
                    : selected.length ? <>You pay <strong>{formatCoursePrice(picked[0]?.price ?? plan.price)}</strong></> : "Select 1 course"}
                </p>
                <button type="button" className={styles.go} disabled={selected.length !== limit} onClick={proceed}>
                  {bundle ? "Continue to checkout" : "View course"} <span aria-hidden="true">→</span>
                </button>
              </div>
              <p className={styles.note}>You can browse and choose now. You will only see the Log In prompt at checkout.</p>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
