import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { LearningRoom } from "@/components/course-learning";
import { getSubject } from "@/lib/catalog";
import { getPublicCourse } from "@/lib/server/catalog-store";
import styles from "@/components/classroom.module.css";

export default async function LearnPage({ params }: { params: Promise<{ course: string }> }) {
  const { course: slug } = await params;
  await connection();
  const course = await getPublicCourse(slug);
  if (!course) notFound();

  const subject = getSubject(course.subjectSlug);
  if (!subject) notFound();

  return (
    <main id="main-content" tabIndex={-1} className={styles.room}>
      <Link className={styles.back} href="/dashboard"><ArrowLeft size={17} /> Back to dashboard</Link>
      <LearningRoom course={course} subject={subject} />
    </main>
  );
}

