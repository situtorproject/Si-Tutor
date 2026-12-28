"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "framer-motion";

import type { Course, Subject } from "@/lib/catalog";
import { formatCoursePrice } from "@/lib/catalog";
import { ieltsPackages } from "@/lib/plans";
import styles from "./home.module.css";


const ease = [0.22, 1, 0.36, 1] as const;

function Arrow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

/* ─────────── Hero ─────────── */

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section ref={ref} className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroCopy}>
        <h1 id="home-title" className={styles.title}>
          {["The Future of", "Intelligent Learning"].map((line, index) => (
            <span key={line} className={styles.line}>
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease, delay: 0.1 + index * 0.1 }}
              >
                {line === "Intelligent Learning" ? <span className={styles.heroAccent}>{line}</span> : line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className={styles.lead} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.4 }}>
          Explore IELTS, PTE, HSC, University STEM, AI &amp; Robotics, AI for Business, Engineering &amp; Technology, and Australian Citizenship courses with personalised learning powered by AI, interactive practice and progress tracking, all in one place
        </motion.p>
        <motion.div className={styles.ctas} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.5 }}>
          <Link href="/subjects" className={styles.primary}>
            Explore Courses <span className={styles.ctaArrow}><Arrow /></span>
          </Link>
          <Link href="/pricing" className={styles.secondary}>View Pricing</Link>
        </motion.div>
      </div>

      <motion.div className={styles.heroVisual} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease, delay: 0.15 }}>
        <motion.div className={styles.heroFrame} style={{ y: imageY }} aria-hidden="true" />

        <div className={styles.subjectPopouts} aria-hidden="true">
          <Image src="/home/subject-panels/hsc.png" alt="" width={1600} height={900} className={`${styles.subjectPanel} ${styles.subjectHsc}`} />
          <Image src="/home/subject-panels/ielts-australia.png" alt="" width={1600} height={900} className={`${styles.subjectPanel} ${styles.subjectIelts}`} />
          <Image src="/home/subject-panels/robotics.png" alt="" width={1600} height={900} className={`${styles.subjectPanel} ${styles.subjectRobotics}`} />
          <Image src="/home/subject-panels/mathematics.png" alt="" width={1600} height={900} className={`${styles.subjectPanel} ${styles.subjectMaths}`} />
          <Image src="/home/subject-panels/citizenship.png" alt="" width={1600} height={900} className={`${styles.subjectPanel} ${styles.subjectCitizenship}`} />
          <Image src="/home/subject-panels/engineering.png" alt="" width={1659} height={948} className={`${styles.subjectPanel} ${styles.subjectEngineering}`} />
        </div>
        <div className={styles.heroPopout} aria-hidden="true">
          <Image src="/home/hero-robot-popout.png" alt="" fill sizes="(max-width: 960px) 55vw, 400px" className={styles.heroPopoutImage} />
        </div>


      </motion.div>
    </section>
  );
}

/* ─────────── Categories ─────────── */

const categoryPosters: Record<string, string> = {
  hsc: "/home/category-posters/Edited-Poster/hsc-background-card-V1.png",
  ielts: "/home/category-posters/Edited-Poster/ielts-background-card-V3.png",
  robotics: "/home/category-posters/Edited-Poster/ai-robotics-background-card-V1.png",
  mathematics: "/home/category-posters/Edited-Poster/university-stem-background-card-V1.png",
  engineering: "/home/category-posters/Edited-Poster/engineering-technology-background-card-V1.png",
  citizenship: "/home/category-posters/Edited-Poster/australian-citizenship-background-card-V1.png",
  business: "/home/category-posters/Edited-Poster/ai-for-business-background-card-V1.png",
  pte: "/home/category-posters/Edited-Poster/pte-background-card-V1.png",
};
const categoryTitleLines: Record<string, readonly string[]> = {
  mathematics: ["University", "STEM"],
  robotics: ["AI", "& Robotics"],
  engineering: ["Engineering &", "Technology"],
  business: ["AI for", "Business"],
  citizenship: ["Australian", "Citizenship"],
};
// Tilts a category card toward the pointer (--rx / --ry), flat again on leave.
function tiltCard(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
}

function resetTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

function Categories({ subjects, courseCounts }: { subjects: readonly Subject[]; courseCounts: Record<string, number> }) {
  const gridRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const displayedSubjects = [...subjects];
  const businessIndex = displayedSubjects.findIndex((subject) => subject.slug === "business");
  const engineeringIndex = displayedSubjects.findIndex((subject) => subject.slug === "engineering");
  if (businessIndex >= 0 && engineeringIndex >= 0) {
    [displayedSubjects[businessIndex], displayedSubjects[engineeringIndex]] = [
      displayedSubjects[engineeringIndex],
      displayedSubjects[businessIndex],
    ];
  }

  // The card crossing the middle of the screen is named under the sticky title.
  useEffect(() => {
    const items = gridRef.current?.querySelectorAll<HTMLElement>("li[data-index]");
    if (!items?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const current = displayedSubjects[active];

  return (
    <section className={`${styles.section} ${styles.categorySection}`} id="subjects" aria-labelledby="subjects-title">
      <motion.div className={styles.sectionHead} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <h2 id="subjects-title">Choose <span className={styles.highlight}>Categories</span></h2>
        <p>Explore courses on SI Tutor and find the right one for your goal.</p>
        {current && (
          <div className={styles.categoryNow} aria-hidden="true">
            <span className={styles.categoryNowCount}>
              {String(active + 1).padStart(2, "0")}<small> / {String(displayedSubjects.length).padStart(2, "0")}</small>
            </span>
            <span key={current.slug} className={styles.categoryNowName}>
              <Arrow size={18} /> {current.name}
            </span>
          </div>
        )}
      </motion.div>

      <ul className={styles.categoryGrid} ref={gridRef}>
        {displayedSubjects.map((subject, index) => {
          const count = courseCounts[subject.slug] ?? 0;
          return (
            <motion.li
              key={subject.slug}
              className={styles.categoryItem}
              data-slug={subject.slug}
              data-index={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease, delay: index * 0.08 }}
            >
              <Link
                href={`/subjects/${subject.slug}`}
                className={styles.categoryCard}
                aria-label={`View ${subject.name} courses`}
                onPointerMove={tiltCard}
                onPointerLeave={resetTilt}
                onPointerEnter={() => setActive(index)}
              >
                <span className={styles.categoryVisual} data-category={subject.slug}>
                  <Image
                    className={styles.categoryPoster}
                    src={categoryPosters[subject.slug] ?? subject.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 116vw, (max-width: 1099px) 58vw, 39vw"
                  />
                  <span className={styles.categoryPosterTitle}>
                    {(categoryTitleLines[subject.slug] ?? [subject.name]).map((line) => <span key={line}>{line}</span>)}
                  </span>
                </span>
                <span className={styles.categoryAction}>
                  View Courses
                  <span className={styles.categoryArrow}><Arrow size={18} /></span>
                </span>
                <span className={styles.categoryInfo} aria-hidden="true">
                  <span><strong>{subject.name}</strong></span>
                  <span className={styles.categoryInfoGo}>Explore <Arrow size={15} /></span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

/* ─────────── How it works ─────────── */

const steps = [
  { title: "Pick a Course", text: "Browse categories and choose a course that matches your goal", image: "/home/steps/pick-subject.png" },
  { title: "Learn with AI", text: "Short lessons, study files and an AI tutor that explains every step", image: "/home/steps/learn-ai.png" },
  { title: "Track Progress", text: "See what you have mastered and jump back into your next lesson", image: "/home/steps/track-progress.png" },
];
function HowItWorks() {
  return (
    <section className={`${styles.section} ${styles.fullBand} ${styles.howSection}`} aria-labelledby="how-title">
      <div className={styles.howCard}>
      <motion.div className={styles.sectionHead} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <p className={styles.eyebrow}>HOW IT WORKS</p>
        <h2 id="how-title">Three Simple Steps to Academic Success</h2>
      </motion.div>
      <ol className={styles.steps}>
        <motion.span
          className={styles.stepLine}
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.2, ease, delay: 0.2 }}
        />
        {steps.map((step, index) => (
          <motion.li
            key={step.title}
            className={styles.step}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease, delay: 0.15 + index * 0.15 }}
          >
            <span className={styles.stepIcon}>
              <Image src={step.image} alt="" width={160} height={160} />
              <em>0{index + 1}</em>
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </motion.li>
        ))}
      </ol>
      </div>
    </section>
  );
}

/* ─────────── Popular courses ─────────── */

// Feeds the pointer position to CSS (--mx / --my) for the card spotlight.
function trackPointer(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - box.left}px`);
  card.style.setProperty("--my", `${event.clientY - box.top}px`);
}

type FeaturedCourse = Course & { href?: string };

function PopularCourses({ courses, subjectNames }: { courses: readonly FeaturedCourse[]; subjectNames: Record<string, string> }) {
  return (
    <section className={`${styles.section} ${styles.fullBand} ${styles.featuredSection}`} aria-labelledby="popular-title">
      <motion.div className={`${styles.sectionHead} ${styles.sectionHeadRow}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
        <div>
          <p className={styles.eyebrow}>FEATURED</p>
          <h2 id="popular-title">Featured Courses</h2>
        </div>
        <Link href="/subjects" className={styles.textLink}>See all Courses <Arrow size={15} /></Link>
      </motion.div>
      <div className={styles.courseRow}>
        {courses.map((course, index) => (
          <motion.article
            key={course.slug}
            className={styles.courseCard}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease, delay: index * 0.08 }}
            onPointerMove={trackPointer}
          >
            <Link href={course.href ?? `/courses/${course.slug}`}>
              <span className={styles.courseMedia}>
                <Image src={course.cover} alt="" fill sizes="(max-width: 640px) 80vw, 300px" />
                <span className={styles.courseTag}>{subjectNames[course.subjectSlug]}</span>
              </span>
              <span className={styles.courseBody}>
                {course.href && (
                  <span className={`${styles.courseRating} ${styles.courseHighlight}`}>
                    <span aria-hidden="true">✦</span> Best Value <small>· All 4 sections</small>
                  </span>
                )}
                <strong>{course.title}</strong>
                <span className={styles.courseFoot}>
                  <span>{formatCoursePrice(course.price)}</span>
                  <span className={styles.courseGo} aria-hidden="true"><Arrow size={14} /></span>
                </span>
              </span>
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

/* ─────────── CTA band & footer ─────────── */

function CtaBand() {
  return (
    <motion.section
      className={`${styles.cta} ${styles.fullBand}`}
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease }}
    >
      <div className={styles.ctaArtwork}>
        <div className={styles.promoCopy}>
          <span className={styles.promoBadge}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 1.8 4.8 13h5.7l-.8 9.2L19.2 10h-5.8l-.2-8.2Z" /></svg>
            Special Offer
          </span>
          <h2>IELTS <span>Complete Package</span></h2>
          <p>Master all 4 IELTS sections with a structured, AI-powered learning program, practice tests, and personal progress tracking</p>
          <strong className={styles.promoTagline}>Learn Anytime · Anywhere · At Your Own Pace</strong>
        </div>

        <div className={styles.promoSections} aria-label="Includes all four IELTS sections">
          <Link href="/courses/ielts-listening" className={`${styles.promoSection} ${styles.promoListening}`} aria-label="Open IELTS Listening"><img className={styles.promoTileArt} src="/home/ielts-tiles/listening.webp" alt="" aria-hidden="true" width={480} height={458} loading="lazy" /><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 26v-3a17 17 0 0 1 34 0v3M7 25h6v13H9a2 2 0 0 1-2-2V25Zm34 0h-6v13h4a2 2 0 0 0 2-2V25ZM20 31v7m4-10v13m4-17v20m4-15v10" /></svg><strong>Listening</strong></Link>
          <Link href="/courses/ielts-speaking" className={`${styles.promoSection} ${styles.promoSpeaking}`} aria-label="Open IELTS Speaking"><img className={styles.promoTileArt} src="/home/ielts-tiles/speaking.webp" alt="" aria-hidden="true" width={480} height={458} loading="lazy" /><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="5" width="14" height="25" rx="7" /><path d="M11 22a13 13 0 0 0 26 0M24 35v8m-8 0h16M21 12h6m-6 6h6" /></svg><strong>Speaking</strong></Link>
          <Link href="/courses/ielts-reading" className={`${styles.promoSection} ${styles.promoReading}`} aria-label="Open IELTS Reading"><img className={styles.promoTileArt} src="/home/ielts-tiles/reading.webp" alt="" aria-hidden="true" width={480} height={458} loading="lazy" /><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12c-6-5-13-5-19-3v29c7-2 13-2 19 3m0-29c6-5 13-5 19-3v29c-7-2-13-2-19 3V12Zm-13 3c4-.4 7 .2 10 2m-10 5c4-.4 7 .2 10 2m16-9c-4-.4-7 .2-10 2m10 5c-4-.4-7 .2-10 2" /></svg><strong>Reading</strong></Link>
          <Link href="/courses/ielts-writing" className={`${styles.promoSection} ${styles.promoWriting}`} aria-label="Open IELTS Writing"><img className={styles.promoTileArt} src="/home/ielts-tiles/writing.webp" alt="" aria-hidden="true" width={480} height={458} loading="lazy" /><svg viewBox="0 0 48 48" aria-hidden="true"><path d="m8 34 4 7 7-4L39 17l-7-7L12 30l-4 4Zm21-20 7 7M7 42h34" /></svg><strong>Writing</strong></Link>
        </div>

        <div className={styles.promoDeal}>
          <span className={styles.bestValue}><img className={styles.badgeArt} src="/home/ielts-tiles/best-value-final.png" alt="" aria-hidden="true" width={520} height={146} loading="lazy" /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 4 4 5-7 5 7 4-4-2 12H5L3 7Zm2 15h14" /></svg><strong>Best Value</strong></span>
          <h3>{ieltsPackages[0].name}</h3>
          <div className={styles.promoPrice}><strong>${ieltsPackages[0].price}</strong><span>AUD</span></div>
          <span className={styles.packageDeal}><img className={styles.badgeArt} src="/home/ielts-tiles/package-deal.webp" alt="" aria-hidden="true" width={520} height={252} loading="lazy" /><span className={styles.badgeText}>Package Deal</span></span>
        </div>

        <div className={styles.ctaButtons}>
          <Link href="/pricing#ielts-packages" className={styles.primary}>
            View IELTS Packages <span className={styles.ctaArrow}><Arrow /></span>
          </Link>
          <Link href="/signup" className={styles.ghostLight}>Create Free Account</Link>
        </div>
      </div>
    </motion.section>
  );
}

export function HomeExperience({
  subjects,
  popular,
  courseCounts,
}: {
  subjects: readonly Subject[];
  popular: readonly FeaturedCourse[];
  courseCounts: Record<string, number>;
}) {
  const subjectNames = Object.fromEntries(subjects.map((subject) => [subject.slug, subject.name]));

  // Marks each section while it is on screen; Set 3 CSS uses data-shown for its staged reveal.
  // The mark is cleared once a section is fully off screen, so the reveal plays again on return.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("#home main section");
    const show = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) (entry.target as HTMLElement).dataset.shown = "";
        }
      },
      { threshold: 0, rootMargin: "0px 0px -20% 0px" },
    );
    const reset = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) delete (entry.target as HTMLElement).dataset.shown;
      }
    });
    sections.forEach((section) => {
      show.observe(section);
      reset.observe(section);
    });
    return () => {
      show.disconnect();
      reset.disconnect();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.page} id="home">
        <div className={styles.glow} aria-hidden="true" />
        <main id="main-content" tabIndex={-1}>
          <div className={`${styles.inner} ${styles.heroInner}`}>
            <Hero />
          </div>
          <Categories subjects={subjects} courseCounts={courseCounts} />
          <div className={styles.inner}>
            <HowItWorks />
            <PopularCourses courses={popular} subjectNames={subjectNames} />
            <CtaBand />
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
