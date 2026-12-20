"use client";

import { useState } from "react";
import Link from "next/link";

import { CatalogIcon } from "@/components/catalog-shell";
import { IeltsPackages } from "@/components/ielts-packages";
import type { Course, Subject } from "@/lib/catalog";

import plan from "@/components/ielts-plan-cards.module.css";
import { PricingPlans } from "./pricing-plans";
import styles from "./pricing.module.css";

function CoursePriceCard({ course, category }: { course: Course; category: string }) {
  return (
    <li className={plan.card}>
      <span className={plan.tag}>{category}</span>
      <h3 className={plan.name}>{course.title}</h3>
      <p className={plan.priceRow}>
        <span className={plan.price}>${course.price}</span>
        <span className={plan.unit}>AUD<small>/ course · 90 days</small></span>
      </p>
      <p className={plan.description}>{course.description}</p>
      <hr className={plan.divider} />
      <ul className={plan.features}>
        <li><CatalogIcon name="check" size={14} /><span>{course.lessonCount} video lesson{course.lessonCount === 1 ? "" : "s"}</span></li>
        <li><CatalogIcon name="check" size={14} /><span>90 days access</span></li>
        <li><CatalogIcon name="check" size={14} /><span>Downloadable study files</span></li>
        <li><CatalogIcon name="check" size={14} /><span>Learning progress tracking</span></li>
      </ul>
      <div className={plan.foot}>
        <Link href={`/courses/${course.slug}`} className={plan.cta}>View details <span aria-hidden="true">→</span></Link>
      </div>
    </li>
  );
}

export function PricingCategoryBrowser({ subjects, courses }: { subjects: readonly Subject[]; courses: readonly Course[] }) {
  const [active, setActive] = useState("all");
  const groups = subjects
    .map((subject) => ({ subject, items: courses.filter((course) => course.subjectSlug === subject.slug) }))
    .filter((group) => group.items.length > 0);
  const hasIelts = active === "all" || active === "ielts";
  const hasPte = active === "all" || active === "pte";
  const priceGroups = groups.filter(({ subject }) =>
    subject.slug !== "ielts" && subject.slug !== "pte" && (active === "all" || subject.slug === active));

  return (
    <>
      <PricingPlans plans={[]} subjects={subjects} courses={courses} />

      <div className={styles.pricingCategoryTabs} role="tablist" aria-label="Pricing categories">
        {[{ slug: "all", name: "All categories", count: courses.length }, ...groups.map(({ subject, items }) => ({ slug: subject.slug, name: subject.name, count: items.length }))].map((category) => (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={active === category.slug}
            className={styles.categoryTab}
            onClick={() => setActive(category.slug)}
          >
            {category.name}
            <span>{category.count}</span>
          </button>
        ))}
      </div>

      {hasIelts && <IeltsPackages variant="plans" />}
      {hasPte && <IeltsPackages variant="plans" exam="pte" />}

      {priceGroups.map(({ subject, items }) => (
        <section key={subject.slug} className={styles.coursePriceGroup} aria-labelledby={`pricing-${subject.slug}`}>
          <h2 id={`pricing-${subject.slug}`}>{subject.name}</h2>
          <ul className={styles.coursePriceGrid}>
            {items.map((course) => <CoursePriceCard key={course.slug} course={course} category={subject.name} />)}
          </ul>
        </section>
      ))}
    </>
  );
}
