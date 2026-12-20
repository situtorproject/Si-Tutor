"use client";

import Link from "next/link";
import { useState } from "react";

import { formatCoursePrice, type Course, type Subject } from "@/lib/catalog";
import styles from "./pricing.module.css";

const plural = (count: number) => `${count} ${count === 1 ? "course" : "courses"}`;

export function CategoryPrices({
  subjects,
  courses,
  selectedSlug,
  showTabs = true,
}: {
  subjects: readonly Subject[];
  courses: readonly Course[];
  selectedSlug?: string;
  showTabs?: boolean;
}) {
  const [active, setActive] = useState("all");
  const selected = selectedSlug ?? active;
  const groups = subjects
    .map((subject) => ({ subject, items: courses.filter((course) => course.subjectSlug === subject.slug) }))
    .filter((group) => group.items.length > 0);
  const visible = selected === "all" ? groups : groups.filter((group) => group.subject.slug === selected);

  return (
    <>
      {showTabs && (
        <div className={styles.categoryTabs} role="tablist" aria-label="Course categories">
          {[{ slug: "all", name: "All categories", count: courses.length }, ...groups.map(({ subject, items }) => ({ slug: subject.slug, name: subject.name, count: items.length }))].map((tab) => (
            <button key={tab.slug} type="button" role="tab" aria-selected={active === tab.slug} className={styles.categoryTab} onClick={() => setActive(tab.slug)}>
              {tab.name}
              <span>{tab.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className={styles.categoryGroups}>
        {visible.map(({ subject, items }) => (
          <section key={subject.slug} className={styles.categoryGroup} aria-labelledby={`prices-${subject.slug}`}>
            <header>
              <h3 id={`prices-${subject.slug}`}>{subject.name}</h3>
              <span>{plural(items.length)}</span>
            </header>
            <ul>
              {items.map((course) => (
                <li key={course.slug}>
                  <Link href={`/courses/${course.slug}`}>
                    <span>{course.title}</span>
                    <strong>{formatCoursePrice(course.price)}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
