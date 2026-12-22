"use client";

import { useState } from "react";
import { IeltsPackages } from "@/components/ielts-packages";
import type { Course, Subject } from "@/lib/catalog";
import { ieltsPackages, ptePackages } from "@/lib/plans";

import { PricingPlans } from "./pricing-plans";
import styles from "./pricing.module.css";

export function PricingCategoryBrowser({ subjects, courses }: { subjects: readonly Subject[]; courses: readonly Course[] }) {
  const [active, setActive] = useState("all");
  const groups = subjects
    .map((subject) => ({ subject, items: courses.filter((course) => course.subjectSlug === subject.slug) }))
    .filter((group) => group.items.length > 0);
  const hasIelts = active === "all" || active === "ielts";
  const hasPte = active === "all" || active === "pte";
  const pricingCount = (slug: string, courseCount: number) => courseCount + (slug === "ielts" ? ieltsPackages.length : slug === "pte" ? ptePackages.length : 0);
  const allPricingCount = courses.length + ieltsPackages.length + ptePackages.length;

  return (
    <>
      <PricingPlans plans={[]} subjects={subjects} courses={courses} />

      <div className={styles.pricingCategoryTabs} role="tablist" aria-label="Pricing categories">
        {[{ slug: "all", name: "All categories", count: allPricingCount }, ...groups.map(({ subject, items }) => ({ slug: subject.slug, name: subject.name, count: pricingCount(subject.slug, items.length) }))].map((category) => (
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

    </>
  );
}
