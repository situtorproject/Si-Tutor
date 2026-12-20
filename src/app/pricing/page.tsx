import type { Metadata } from "next";

import { connection } from "next/server";

import { subjects } from "@/lib/catalog";
import { getPublicCourses } from "@/lib/server/catalog-store";
import { PricingCategoryBrowser } from "./pricing-category-browser";
import styles from "./pricing.module.css";

export const metadata: Metadata = { title: "Pricing | SI Tutor" };

export default async function PricingPage() {
  await connection();
  const courses = await getPublicCourses();
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>
        <PricingCategoryBrowser subjects={subjects} courses={courses} />
      </div>
    </main>
  );
}
