"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { useLearningOverview } from "@/components/lesson-progress";
import { subjects, type Course } from "@/lib/catalog";

import styles from "./my-courses.module.css";

type LibraryEntry = ReturnType<typeof useLearningOverview>["entries"][number];

function CourseCard({ entry, featured = false }: { entry: LibraryEntry; featured?: boolean }) {
  const { course, expiry, active, completed, total, percent: progress, daysLeft } = entry;
  const href = `/courses/${course.slug}/${active ? "learn" : "checkout"}`;
  const action = !active ? "Renew access" : total && completed === total ? "Review course" :
    entry.lastVisited || completed ? "Continue learning" : "Start course";
  const subject = subjects.find((item) => item.slug === course.subjectSlug);
  const date = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric" }).format(expiry);

  return (
    <li className={`${styles.courseCard} ${featured ? styles.featuredCard : ""}`}>
      <Link className={styles.coverLink} href={href} aria-label={`${active ? "Open" : "Renew"} ${course.title}`}>
        <Image src={course.cover} alt="" fill unoptimized={course.cover.startsWith("http")} sizes={featured ? "(max-width: 700px) 100vw, 45vw" : "(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw"} className={styles.cover} />
      </Link>
      <div className={styles.cardBody}>
        {featured && <p className={styles.featuredEyebrow}>{action.toUpperCase()}</p>}
        <div className={styles.cardTopline}>
          <span className={styles.subject}>{subject?.name ?? "Course"}</span>
          <span className={active ? styles.activeBadge : styles.expiredBadge}>{active ? "Active" : "Access ended"}</span>
        </div>
        <h2><Link href={href}>{course.title}</Link></h2>
        <p className={styles.cardDescription}>{course.description}</p>
        <div className={styles.progressHeading}>
          <span>Learning progress</span>
          <strong>{progress}%</strong>
        </div>
        <progress className={styles.progress} max={100} value={progress} aria-label={`${course.title} learning progress`} />
        <p className={styles.lessonCount}>{completed} of {total} {total === 1 ? "lesson" : "lessons"} completed</p>
        <div className={styles.cardFooter}>
          <div className={styles.accessDate}>
            <span>{active ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left` : "Access ended"}</span>
            <strong>{date}</strong>
          </div>
          <Link className={styles.courseAction} href={href}>
            {action}<span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </li>
  );
}

export function MyCoursesDashboard({ catalog: courses }: { catalog: Course[] }) {
  const { logout, user: signedInUser } = useAuth();
  const { entries: purchased, user, loading } = useLearningOverview(courses);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  if (loading) return <main id="main-content" tabIndex={-1} className={styles.page}><p role="status" className={styles.loading}>Loading your courses…</p></main>;

  if (!user) return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon} aria-hidden="true">◫</span>
        <p className={styles.eyebrow}>YOUR LEARNING SPACE</p>
        <h1>My Courses</h1>
        <p>Log In to see your courses and pick up where you left off.</p>
        <Link className={styles.primaryLink} href="/login?next=/my-courses">Log In <span aria-hidden="true">↗</span></Link>
        <Link className={styles.secondaryTextLink} href="/subjects">Browse courses</Link>
      </div>
    </main>
  );

  const activeCount = purchased.filter(entry => entry.active).length;
  const expiredCount = purchased.length - activeCount;
  const featured = purchased.find(entry => entry.active && entry.completed < entry.total) ?? purchased.find(entry => entry.active);
  const remaining = purchased.filter(entry => entry !== featured);

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>YOUR LEARNING SPACE</p>
          <h1>My Courses<span>.</span></h1>
          <p className={styles.greeting}>Welcome back, <strong>{user.firstName} {user.lastName}</strong> <span aria-hidden="true">·</span> {user.level}</p>
        </div>
        <Link className={styles.browseLink} href="/subjects">Browse courses <span aria-hidden="true">↗</span></Link>
      </div>

      <p className={styles.summary} aria-label="Course summary">
        <strong>{activeCount}</strong> active {activeCount === 1 ? "course" : "courses"}
        <span aria-hidden="true">·</span>
        <strong>{purchased.length}</strong> in your library
        {expiredCount > 0 && <><span aria-hidden="true">·</span><strong>{expiredCount}</strong> access ended</>}
      </p>

      {featured && (
        <section className={styles.featuredSection} aria-labelledby="featured-heading">
          <h2 id="featured-heading" className={styles.visuallyHidden}>Featured course</h2>
          <ul className={styles.featuredList}>
            <CourseCard entry={featured} featured />
          </ul>
        </section>
      )}

      <div className={styles.sectionHeading}>
        <div><p className={styles.eyebrow}>ALL YOUR COURSES</p><h2>{featured ? "Your other courses" : "Your library"}</h2></div>
        <span>{remaining.length} {remaining.length === 1 ? "course" : "courses"}</span>
      </div>

      {remaining.length ? (
        <ul className={styles.courseGrid}>
          {remaining.map(entry => <CourseCard key={entry.course.slug} entry={entry} />)}
        </ul>
      ) : !featured ? (
        <div className={styles.emptyLibrary}>
          <span className={styles.emptyIcon} aria-hidden="true">◫</span>
          <h3>Your library is ready for its first course.</h3>
          <p>Explore courses and choose one that sparks your curiosity.</p>
          <Link className={styles.primaryLink} href="/subjects">Explore courses <span aria-hidden="true">↗</span></Link>
        </div>
      ) : <p className={styles.allCaughtUp}>Your other courses will appear here.</p>}

      <div className={styles.pageFooter}>
        <span>Learning looks good on you. Keep going.</span>
        {signedInUser && <button type="button" disabled={loggingOut} onClick={async () => {
          setLoggingOut(true);
          setError("");
          try { await logout(); }
          catch { setError("Unable to log out. Please try again."); }
          finally { setLoggingOut(false); }
        }}>{loggingOut ? "Logging out…" : "Log out"}</button>}
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </main>
  );
}
