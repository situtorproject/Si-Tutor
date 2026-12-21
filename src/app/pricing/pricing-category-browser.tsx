"use client";

import { useState } from "react";
import Link from "next/link";

import { IeltsPackages } from "@/components/ielts-packages";
import { resetPricingCardTilt, tiltPricingCard } from "@/components/pricing-card-tilt";
import type { Course, Subject } from "@/lib/catalog";

import plan from "@/components/ielts-plan-cards.module.css";
import { PricingPlans } from "./pricing-plans";
import styles from "./pricing.module.css";

function CoursePriceCard({ course }: { course: Course }) {
  return (
    <li
      className={`${plan.card} ${plan.compactCard}`}
      onPointerMove={tiltPricingCard}
      onPointerLeave={resetPricingCardTilt}
    >
      <h3 className={plan.name}>{course.title}</h3>
      <p className={plan.priceRow}>
        <span className={plan.price}>${course.price}</span>
        <span className={plan.unit}>AUD<small>/ course · 90 days</small></span>
      </p>
      <p className={plan.compactDescription}>{course.description}</p>
      <hr className={plan.divider} />
      <Link href={`/courses/${course.slug}/checkout`} className={`${plan.cta} ${plan.compactCta}`}>Buy now <span aria-hidden="true">→</span></Link>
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
    subject.slug !== "ielts" && subject.slug !== "pte" && active !== "all" && subject.slug === active);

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

      {hasIelts && <IeltsPackages variant="plans" courses={courses.filter((course) => course.subjectSlug === "ielts")} />}
      {hasPte && <IeltsPackages variant="plans" exam="pte" courses={courses.filter((course) => course.subjectSlug === "pte")} />}

      {priceGroups.map(({ subject, items }) => (
        <section key={subject.slug} className={styles.coursePriceGroup} aria-labelledby={`pricing-${subject.slug}`}>
          <h2 id={`pricing-${subject.slug}`}>{subject.name}</h2>
          <ul className={styles.coursePriceGrid}>
            {items.map((course) => <CoursePriceCard key={course.slug} course={course} />)}
          </ul>
        </section>
      ))}
    </>
  );
}
