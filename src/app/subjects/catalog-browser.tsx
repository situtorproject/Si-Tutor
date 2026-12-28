"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

import { CatalogIcon } from "@/components/catalog-shell";
import { presentCartAddResult, useCart } from "@/components/cart-store";
import { formatCoursePrice, subjectTaglines, type Course, type Subject } from "@/lib/catalog";

import { IeltsPackages } from "@/components/ielts-packages";
import { ieltsPackages, ptePackages } from "@/lib/plans";

import { BannerGlobe, BannerWaves } from "./banner-art";
import styles from "./catalog.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
// Wide illustrated backgrounds prepared for each category (pastel on the left, scene on the right).
const subjectBackgrounds: Record<string, string> = {
  hsc: "/catalog/CoursesCovers/hsc-cover.jpg",
  ielts: "/catalog/CoursesCovers/ielts-cover.jpg",
  robotics: "/catalog/CoursesCovers/ai%26robotics-cover.jpg",
  mathematics: "/catalog/CoursesCovers/university-stem-cover.jpg",
  citizenship: "/catalog/CoursesCovers/australian-citizenship-cover.jpg",
  engineering: "/catalog/CoursesCovers/engineering%26technology-cover.jpg",
  business: "/catalog/CoursesCovers/ai-for-business-cover.jpg",
  pte: "/catalog/CoursesCovers/pte-cover.jpg",
};
const countIn = (catalog: readonly Course[], slug: string) => catalog.filter((course) => course.subjectSlug === slug).length
  + (slug === "ielts" ? ieltsPackages.length : slug === "pte" ? ptePackages.length : 0);

const subjectStyles: Record<string, string> = {
  hsc: styles.hsc,
  ielts: styles.ielts,
  robotics: styles.robotics,
  mathematics: styles.mathematics,
  citizenship: styles.citizenship,
  engineering: styles.engineering,
  business: styles.business,
  pte: styles.pte,
};

function getDissolveGlow(input: HTMLInputElement) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return "";

  const style = getComputedStyle(input);
  context.font = style.font || `${style.fontSize} ${style.fontFamily}`;
  const spread = Number.parseFloat(style.getPropertyValue("--glow-spread")) || 1.5;
  const gradients: string[] = [];
  let x = -input.scrollLeft;

  for (const segment of input.value.split(/(\s+)/)) {
    const width = context.measureText(segment).width;
    if (x > input.clientWidth) break;

    if (segment.trim() && x + width > 0) {
      const center = x + width / 2;
      const radius = Math.max(width * .45, 8) * spread;
      for (const [offset, scale, height, opacity] of [[0, .8, 7, .22], [.45, .55, 8, .18], [-.4, .65, 6, .16]]) {
        gradients.push(`radial-gradient(ellipse ${radius * scale}px ${height}px at ${center + radius * offset}px 100%, rgb(0 0 0 / ${opacity}), transparent)`);
      }
    }
    x += width;
  }
  return gradients.join(", ");
}

function SearchField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dissolve, setDissolve] = useState<{ text: string; offset: number; glow: string } | null>(null);
  const clearing = dissolve !== null && value === "";

  function clearSearch() {
    const input = inputRef.current;
    if (!input || !value) return;

    setDissolve(window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? null
      : { text: value, offset: input.scrollLeft, glow: getDissolveGlow(input) });
    onChange("");
    input.focus({ preventScroll: true });
  }

  return (
    <div className={styles.search}>
      <span className={styles.searchIcon} aria-hidden="true"><CatalogIcon name="search" size={17} /></span>
      <div className={styles["t-clear"]} data-clearing={clearing || undefined}>
        <input
          ref={inputRef}
          aria-label={label}
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            setDissolve(null);
            onChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && value && !event.nativeEvent.isComposing) {
              event.preventDefault();
              clearSearch();
            }
          }}
        />
        {clearing && (
          <>
            <span className={styles["t-clear-mirror"]} aria-hidden="true">
              <span style={{ marginLeft: -dissolve.offset }}>
                {dissolve.text}
              </span>
            </span>
            <span
              className={styles["t-clear-placeholder"]}
              aria-hidden="true"

            >
              {placeholder}
            </span>
            <span
              className={styles["t-clear-glow"]}
              aria-hidden="true"
              style={{ backgroundImage: dissolve.glow }}
              onAnimationEnd={() => setDissolve(null)}
            />
          </>
        )}
      </div>
      {value && (
        <button
          type="button"
          className={styles["t-clear-btn"]}
          aria-label="Clear search"
          onPointerDown={(event) => {
            if (document.activeElement === inputRef.current) event.preventDefault();
          }}
          onClick={clearSearch}
        >
          <span>Clear</span><span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}

function Sidebar({ subjects, catalog, activeSlug }: { subjects: readonly Subject[]; catalog: readonly Course[]; activeSlug?: string }) {
  const links = [
    { label: "All Courses", href: "/subjects", icon: "all", active: !activeSlug, count: catalog.length + ieltsPackages.length + ptePackages.length },
    ...subjects.map((subject) => ({
      label: subject.name,
      href: `/subjects/${subject.slug}`,
      icon: subject.slug,
      active: subject.slug === activeSlug,
      count: countIn(catalog, subject.slug),
    })),
  ];

  return (
    <nav className={styles.sidebar} aria-label="Course categories">
      <p className={styles.sidebarTitle}>Categories</p>
      <ul>
        {links.map(({ label, href, icon, active, count }) => (
          <li key={href}>
            <Link href={href} scroll={false} aria-current={active ? "page" : undefined} className={subjectStyles[icon]}>
              {active && <motion.span layoutId="sidebar-active" className={styles.sidebarActive} transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className={styles.sidebarIcon}>
                <CatalogIcon name={icon} size={19} />
              </span>
              <span className={styles.sidebarLabel}>{label}</span>
              <span className={styles.sidebarCount}>{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function EmptyState({ onReset, message }: { onReset?: () => void; message: string }) {
  return (
    <div className={styles.empty}>
      <p>{message}</p>
      {onReset && <button type="button" onClick={onReset}>Clear filters</button>}
    </div>
  );
}

function CatalogFrame({
  subjects,
  catalog,
  activeSlug,
  title,
  subtitle,
  wideSubtitle = false,
  search,
  children,
}: {
  subjects: readonly Subject[];
  catalog: readonly Course[];
  activeSlug?: string;
  title: string;
  subtitle: string;
  wideSubtitle?: boolean;
  search: ReactNode;
  children: ReactNode;
}) {
  const browserLayoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layout = browserLayoutRef.current;
    const toolbar = layout?.querySelector<HTMLElement>(`.${styles.courseToolbar}`);
    if (!layout || !toolbar) return;

    const alignSidebar = () => {
      const toolbarStyle = getComputedStyle(toolbar);
      const area = toolbar.parentElement;
      const rowGap = area && toolbar.closest(`.${styles.mixedGrid}`)
        ? parseFloat(getComputedStyle(area).rowGap) || 0
        : 0;
      const offset = toolbar.getBoundingClientRect().height
        + (parseFloat(toolbarStyle.marginTop) || 0)
        + (parseFloat(toolbarStyle.marginBottom) || 0)
        + rowGap;
      layout.style.setProperty("--course-sidebar-offset", `${offset}px`);
    };

    const observer = new ResizeObserver(alignSidebar);
    observer.observe(toolbar);
    alignSidebar();
    return () => observer.disconnect();
  }, [activeSlug]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        className={styles.subjectIntro}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        <div>
          <h1>{title === "IELTS Preparation" || title === "PTE Preparation" ? <><span className={styles.examTitle}>{title.split(" ")[0]}</span> Preparation</> : title}</h1>
          <p className={wideSubtitle ? styles.examPrepSubtitle : undefined}>{subtitle}</p>
        </div>
        <div className={styles.subjectSearch}>{search}</div>
      </motion.header>
      <div className={styles.catalogLayout}>
        <div className={styles.catalogMain}>
          {!activeSlug && (
            <motion.section
              className={styles.catalogBanner}
              aria-labelledby="catalog-banner-title"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease, delay: 0.1 }}
            >
              <span className={styles.bannerGlow} aria-hidden="true" />
              <BannerWaves />
              <div className={styles.bannerCopy}>
                <span className={styles.bannerTag}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16V20H4zM4 10.5h16M8 3.5v5M16 3.5v5M8 14h1M11.5 14h1M15 14h1M8 17h1M11.5 17h1" /></svg>
                  90-Day Access · Every Course
                </span>
                <h2 id="catalog-banner-title">Learn Smarter &amp; <span>Achieve More</span></h2>
                <p>
                  Enjoy 90 days of full access to all lessons and study resources, with the flexibility to learn at your own pace
                </p>
                <Link href="/pricing" className={styles.bannerCta}>
                  View Course Packages <CatalogIcon name="arrow" size={15} />
                </Link>
              </div>
              <div className={styles.bannerScene} aria-hidden="true">
                <BannerGlobe />
                <motion.div
                  className={styles.bannerArt}
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </motion.section>
          )}
          <div ref={browserLayoutRef} className={styles.browserLayout}>
            <Sidebar subjects={subjects} catalog={catalog} activeSlug={activeSlug} />
            {children}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export function SubjectBrowser({ subjects, catalog }: { subjects: readonly Subject[]; catalog: readonly Course[] }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const matchingSubjects = subjects.filter(({ name, description }) =>
    `${name} ${description}`.toLowerCase().includes(normalized),
  );

  return (
    <CatalogFrame
      subjects={subjects}
      catalog={catalog}
      title="Courses"
      subtitle="Explore every course on SI Tutor and find the right one for your goal"
      search={<SearchField value={query} onChange={setQuery} label="Search courses" placeholder="What would you like to learn today?" />}
    >
      {matchingSubjects.length > 0 ? (
        <ul className={styles.subjectGrid} aria-label="Courses">
          <AnimatePresence mode="popLayout">
            {matchingSubjects.map((subject, index) => (
              <motion.li
                key={subject.slug}
                layout
                className={subjectStyles[subject.slug]}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.55, ease, delay: 0.15 + index * 0.06 }}
              >
                <Link className={styles.subjectCard} href={`/subjects/${subject.slug}`}>
                  <Image
                    className={styles.subjectBg}
                    src={subjectBackgrounds[subject.slug] ?? subject.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 920px) 50vw, 43vw"
                  />
                  <span className={styles.subjectText}>
                    <h2>{subject.name}</h2>
                    <p>{subject.description}</p>
                  </span>
                  <span className={styles.viewCourses}>
                    View Courses <CatalogIcon name="arrow" size={15} />
                    <span className="sr-only"> ({countIn(catalog, subject.slug)} courses)</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <EmptyState onReset={() => setQuery("")} message="No courses match your search." />
      )}
    </CatalogFrame>
  );
}

function CourseCard({ course, subject, index }: { course: Course; subject: Subject; index: number }) {
  const cart = useCart();
  const router = useRouter();
  function buyNow() {
    const result = cart.add(course.slug);
    if (result === "full") {
      presentCartAddResult(result, course.slug);
      return;
    }
    router.push("/cart");
  }
  function updateCardEdgeGlow(event: ReactPointerEvent<HTMLElement>) {
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const nearestEdge = [
      { edge: "left", distance: x, glowX: 0, glowY: y },
      { edge: "right", distance: bounds.width - x, glowX: bounds.width, glowY: y },
      { edge: "top", distance: y, glowX: x, glowY: 0 },
      { edge: "bottom", distance: bounds.height - y, glowX: x, glowY: bounds.height },
    ].reduce((nearest, candidate) => candidate.distance < nearest.distance ? candidate : nearest);

    card.dataset.hoverEdge = nearestEdge.edge;
    card.style.setProperty("--edge-glow-x", `${nearestEdge.glowX}px`);
    card.style.setProperty("--edge-glow-y", `${nearestEdge.glowY}px`);
  }

  function clearCardEdgeGlow(event: ReactPointerEvent<HTMLElement>) {
    delete event.currentTarget.dataset.hoverEdge;
  }

  return (
    <motion.article
      className={styles.courseCard}
      data-subject={subject.slug}
      data-style={course.slug === "citizenship-preparation" ? "citizenship" : undefined}
      onPointerMove={updateCardEdgeGlow}
      onPointerLeave={clearCardEdgeGlow}
      layout
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, ease, delay: Math.min(index, 8) * 0.05 }}
    >
      <div className={styles.courseLink}>
        <Link href={`/courses/${course.slug}`} className={styles.courseMedia} aria-label={`View ${course.title}`}>
          <Image
            src={course.cover}
            alt=""
            fill
            sizes="(max-width: 580px) 100vw, (max-width: 1080px) 48vw, 28vw"
          />
          {!["pte", "hsc"].includes(subject.slug) && <span className={styles.courseCategory}>{subject.name}</span>}
        </Link>
        <div className={styles.courseBody}>
          <Link href={`/courses/${course.slug}`} className={styles.courseInfoLink}>
            <p className={styles.pace}><span className={styles.paceIcon}><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2" /></svg></span>{subjectTaglines[subject.slug] ?? "Complete at Your Own Pace"}</p>
            <h2>{course.title}</h2>
            <p className={styles.courseDescription}>{course.description}</p>
            <ul className={styles.courseMeta} aria-label="Course information">
              <li><CatalogIcon name="book" size={14} />{course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}</li>
              <li><CatalogIcon name="check" size={14} />90 days access</li>
            </ul>
          </Link>
          <div className={styles.courseBuyNowRow}>
            <button type="button" className={styles.courseBuyNowButton} data-action="add-to-cart" onClick={() => presentCartAddResult(cart.add(course.slug), course.slug)}><span className={styles.courseBuyNowIcon}><CatalogIcon name="cart" size={16} /></span>Add to Cart</button>
            <button type="button" className={styles.courseBuyNowButton} data-action="buy-now" onClick={buyNow}><span className={styles.courseBuyNowIcon}><CatalogIcon name="tag" size={16} /></span>Buy Now</button>
          </div>
          <p className={styles.courseFooter}>
            <span className={styles.footerPrice}>{formatCoursePrice(course.price).replace(" AUD", "")} <span className={styles.aud}>AUD</span></span>
            <Link href={`/courses/${course.slug}`} className={styles.details}>View details <CatalogIcon name="arrow" size={14} /></Link>
          </p>
        </div>
      </div>
    </motion.article>
  );
}

export function CourseBrowser({
  subjects,
  catalog,
  subject,
  courses,
}: {
  subjects: readonly Subject[];
  catalog: readonly Course[];
  subject: Subject;
  courses: readonly Course[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");
  const isIelts = subject.slug === "ielts";
  const isPte = subject.slug === "pte";
  const normalized = query.trim().toLowerCase();

  const filtered = courses.filter((course) =>
    `${course.title} ${course.description}`.toLowerCase().includes(normalized),
  );
  // IELTS and PTE also list their four packages under the courses, so they count too
  const shown = filtered.length + (isIelts ? ieltsPackages.length : isPte ? ptePackages.length : 0);
  if (sort === "price") filtered.sort((first, second) => first.price - second.price);
  if (sort === "title") filtered.sort((first, second) => first.title.localeCompare(second.title));

  return (
    <CatalogFrame
      subjects={subjects}
      catalog={catalog}
      activeSlug={subject.slug}
      title={isIelts ? "IELTS Preparation" : isPte ? "PTE Preparation" : subject.name}
      subtitle={isIelts ? "Develop your Listening, Reading, Writing and Speaking skills with AI-powered learning,\ntargeted practice and exam strategies to reach your target IELTS band score" : isPte ? "Develop your Listening, Reading, Writing and Speaking skills with AI-powered learning,\ntargeted practice and exam strategies to reach your target PTE Academic score" : subject.description}
      wideSubtitle={isIelts || isPte}
      search={<SearchField value={query} onChange={setQuery} label="Search courses" placeholder="Search courses..." />}
    >
      <section className={`${styles.courses} ${(isIelts || isPte) && view === "grid" ? styles.mixedGrid : ""}`} aria-labelledby="courses-heading">
        <div className={styles.courseArea}>
        <h2 id="courses-heading" className="sr-only">{subject.name} Courses</h2>
        <div className={styles.courseToolbar}>
          <div className={styles.filterGroup}>
            <p className={styles.results} role="status"><strong>{shown}</strong> {shown === 1 ? "course" : "courses"} found</p>
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.selectField}>
              <span>Sort by:</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Newest</option>
                <option value="price">Lowest price</option>
                <option value="title">Title A–Z</option>
              </select>
            </label>
            <div className={styles.viewControls} aria-label="Course view">
              {(["grid", "list"] as const).map((mode) => (
                <button key={mode} type="button" aria-label={`${mode === "grid" ? "Grid" : "List"} view`} aria-pressed={view === mode} onClick={() => setView(mode)}>
                  {view === mode && <motion.span layoutId="view-toggle" className={styles.viewActive} transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                  <CatalogIcon name={mode} size={17} />
                </button>
              ))}
            </div>
          </div>
        </div>
        {filtered.length ? (
          <div key={subject.slug} className={`${styles.courseGrid} ${view === "list" ? styles.courseList : ""}`}>
            <AnimatePresence mode="popLayout">
              {filtered.map((course, index) => <CourseCard key={course.slug} course={course} subject={subject} index={index} />)}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyState
            message={courses.length ? "No courses match your search." : "Courses in this category are coming soon."}
            onReset={courses.length ? () => setQuery("") : undefined}
          />
        )}
        {isIelts && <IeltsPackages inline={view === "grid"} />}
        {isPte && <IeltsPackages inline={view === "grid"} exam="pte" />}
        </div>
      </section>
    </CatalogFrame>
  );
}
