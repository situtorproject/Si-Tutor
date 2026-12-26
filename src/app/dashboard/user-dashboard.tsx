"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, CircleCheck, CirclePlay,
  Clock3, Headphones, LibraryBig, Play, Settings2,
} from "lucide-react";
import { AccountAvatar } from "@/components/account-avatar";
import { useLearningOverview } from "@/components/lesson-progress";
import type { Course } from "@/lib/catalog";
import styles from "./dashboard.module.css";
import { WeeklyWatchTime } from "./weekly-watch-time";

type Overview = ReturnType<typeof useLearningOverview>;
type Enrollment = Overview["entries"][number];
const dateFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function timeLeft(entry: Enrollment) {
  if (!entry.active) return "Expired";
  return entry.daysLeft === 1 ? "1 day left" : `${entry.daysLeft} days left`;
}

function CourseCard({ entry, compact = false }: { entry: Enrollment; compact?: boolean }) {
  const { course, current, total, completed, percent, expiry, active, lastVisited } = entry;
  const finished = total > 0 && completed === total;
  const action = !active ? "Renew access" : finished ? "Review course" : lastVisited || completed ? "Resume course" : "Start course";
  return (
    <Link className={compact ? styles.continueCard : styles.courseCard}
      href={`/courses/${course.slug}/${active ? "learn" : "checkout"}`}>
      <div className={styles.cover}>
        <Image src={course.cover} alt="" fill unoptimized={course.cover.startsWith("http")} sizes={compact ? "96px" : "(max-width: 640px) 100vw, 420px"} />
      </div>
      <div className={styles.title}>
        <h3>{course.title}</h3>
        <p>{finished ? "All lessons completed" : current?.title ?? "No lessons available yet"}</p>
      </div>
      <div className={styles.meter}>
        <div className={styles.line}>
          <span><BookOpen size={15} /> {completed} of {total} {total === 1 ? "lesson" : "lessons"} complete</span>
          <strong>{percent}%</strong>
        </div>
        <progress value={percent} max={100} aria-label={`${course.title} completion`} />
      </div>
      <div className={styles.line}>
        <div className={styles.date}>
          <span className={entry.daysLeft <= 14 ? styles.urgent : undefined}>
            <Clock3 size={15} />{timeLeft(entry)}
          </span>
          <small>{active ? "Until" : "Ended"} {dateFormat.format(expiry)}</small>
        </div>
        <span className={styles.action}>
          {active && <Play size={13} fill="currentColor" />}{action}{!active && <ArrowRight size={15} />}
        </span>
      </div>
    </Link>
  );
}

function StudyWeek({ now, activity }: Pick<Overview, "now" | "activity">) {
  const today = new Date(now);
  const visits = new Set(activity.map(({ at }) => new Date(at).toDateString()));
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (today.getDay() + 6) % 7 + index);
    return { date, studied: visits.has(date.toDateString()) };
  });
  const count = days.filter(day => day.studied).length;
  return (
    <section className={styles.panel}>
      <h2><CalendarDays size={19} />This week</h2>
      <ol className={styles.week}>
        {days.map(({ date, studied }) => (
          <li key={date.getTime()} data-studied={studied} aria-current={date.toDateString() === today.toDateString() ? "date" : undefined}>
            {date.toLocaleDateString("en-AU", { weekday: "short" })}
            <span>{date.getDate()}{studied && <Check size={12} aria-label="Studied" />}</span>
          </li>
        ))}
      </ol>
      <p>{count ? `You studied on ${count} ${count === 1 ? "day" : "days"} this week.` : "Open a lesson to log your first study day."}</p>
    </section>
  );
}

function OverviewRail({ user, entries, now, activity }: Omit<Overview, "loading">) {
  if (!user) return null;
  const active = entries.filter(entry => entry.active);
  const soon = active.filter(entry => entry.daysLeft <= 14).sort((a, b) => a.expiry - b.expiry);
  const completed = entries.filter(entry => entry.total > 0 && entry.total === entry.completed).length;
  const lessons = entries.reduce((sum, entry) => sum + entry.completed, 0);

  return (
    <aside id="my-summary" tabIndex={-1} className={styles.rail} aria-label="Your learning summary">
      <section className={styles.panel}>
        <Link href="/my-account" className={styles.profile} aria-label="My account">
          <AccountAvatar user={user} />
          <div><h2>{user.firstName} {user.lastName}</h2><p>{user.level}</p></div>
          <Settings2 size={19} />
        </Link>
        <dl className={styles.stats}>
          <div><dt>My courses</dt><dd>{entries.length}</dd></div>
          <div><dt>Active</dt><dd>{active.length}</dd></div>
          <div><dt>Completed</dt><dd>{completed}</dd></div>
        </dl>
        <p className={styles.lessons}><CircleCheck size={17} />{lessons} {lessons === 1 ? "lesson" : "lessons"} completed</p>
      </section>
      {soon.length > 0 && (
        <section className={styles.panel}>
          <h2 className={styles.urgent}><Clock3 size={18} />Expiring soon ({soon.length})</h2>
          {soon.slice(0, 3).map(entry => (
            <Link key={entry.course.slug} className={styles.deadline} href={`/courses/${entry.course.slug}/learn`}>
              {entry.course.title}<span>{timeLeft(entry)}</span>
            </Link>
          ))}
          {soon.length > 3 && <a className={styles.link} href="#dashboard-courses">View courses <ArrowRight size={15} /></a>}
        </section>
      )}
      <StudyWeek now={now} activity={activity} />
      <WeeklyWatchTime userId={user.id} now={now} />
      <section className={styles.panel}>
        <h2><Clock3 size={19} />Recent activity</h2>
        {activity.length ? (
          <ol className={styles.activity}>
            {activity.slice(0, 4).map(({ course, lesson, kind, at }) => (
              <li key={`${course.slug}-${lesson.id}-${at}-${kind}`}>
                {kind === "completed" ? <CircleCheck size={18} /> : <CirclePlay size={18} />}
                <div>
                  <strong>{course.title}</strong>
                  <p>{kind === "completed" ? "Completed" : "Opened"} · {lesson.title}</p>
                  <time dateTime={new Date(at).toISOString()}>{timeFormat.format(at)}</time>
                </div>
              </li>
            ))}
          </ol>
        ) : <p>Your recent lessons will appear here when you start learning.</p>}
      </section>
      <a href="mailto:info@situtor.com.au" className={styles.link}><Headphones size={17} />Contact support</a>
    </aside>
  );
}

export function UserDashboard({ catalog }: { catalog: Course[] }) {
  const [showAll, setShowAll] = useState(false);
  const overview = useLearningOverview(catalog);
  const { user, entries, loading } = overview;
  if (loading || !user) return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <section className={styles.empty}>
        <LibraryBig size={38} />
        <h1>My dashboard</h1>
        {loading ? <p role="status">Loading your courses…</p> : (
          <>
            <p>Log in to see your courses and pick up where you left off.</p>
            <Link className={styles.action} href="/login?next=/dashboard">Log in <ArrowRight size={16} /></Link>
          </>
        )}
      </section>
    </main>
  );

  const unfinished = entries.filter(entry => entry.active && entry.completed < entry.total);
  const recent = unfinished.filter(entry => entry.lastVisited || entry.completed).slice(0, 2);
  const featured = recent.length ? recent : unfinished.slice(0, entries.length >= 4 ? 2 : 1);
  const remaining = entries.filter(entry => !featured.includes(entry));
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.welcome}>
        <div className={styles.headingRow}>
          <p>My dashboard</p>
          <a href="#my-summary" className={styles.summaryLink}>My summary <ArrowDown size={15} aria-hidden="true" /></a>
        </div>
        <h1>Welcome back, <span>{user.firstName}</span></h1>
      </header>
      <div className={styles.layout}>
        <div className={styles.library}>
          {featured.length > 0 && (
            <section>
              <div className={styles.heading}>
                <h2>{recent.length ? "Continue learning" : "Start learning"}</h2>
              </div>
              <div className={styles.grid} data-single={entries.length === 1}>
                {featured.map(entry => <CourseCard key={entry.course.slug} entry={entry} compact={featured.length > 1 && remaining.length > 0} />)}
              </div>
            </section>
          )}
          {remaining.length > 0 && (
            <section id="dashboard-courses">
              <div className={styles.heading}>
                <h2>My courses</h2>
                {remaining.length > 6 && <button type="button" className={styles.link} aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>{showAll ? "Show less" : "View all"} <ArrowRight size={16} /></button>}
              </div>
              <div className={`${styles.grid} ${styles.libraryGrid}`}>
                {(showAll ? remaining : remaining.slice(0, 6)).map(entry => <CourseCard key={entry.course.slug} entry={entry} />)}
              </div>
            </section>
          )}
          {!entries.length && (
            <section className={styles.empty}>
              <LibraryBig size={38} />
              <h2>Start your first course</h2>
              <p>Choose a course and get 90 days to study. Your lessons, progress and access dates will appear here.</p>
              <Link className={styles.action} href="/subjects">Explore courses <ArrowRight size={16} /></Link>
            </section>
          )}
          {entries.length > 0 && <p className={styles.note}>Standard course access lasts 90 days from purchase. Progress and activity are saved in this browser.</p>}
        </div>
        <OverviewRail {...overview} />
      </div>
    </main>
  );
}
