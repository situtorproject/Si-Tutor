import Image from "next/image";
import type { ReactNode } from "react";
import { AddToCartButton } from "@/components/add-to-cart";
import { CourseAccess } from "@/components/course-access";
import type { Course } from "@/lib/catalog";
import { formatCoursePrice } from "@/lib/catalog";
import styles from "./citizenship-detail.module.css";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...line}>{children}</svg>;
}

const overview: { icon: ReactNode; text: ReactNode }[] = [
  { icon: <Icon><path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17" /></Icon>, text: "20 multiple-choice questions" },
  { icon: <Icon><circle cx="12" cy="13.5" r="7" /><path d="M12 13.5V9.5M9.5 3h5M12 3v3M18.6 6.4l1.1 1.1" /></Icon>, text: "45 minutes to complete the test" },
  { icon: <Icon><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4.5c0 3 1.5 4.5 3.7 5M16 6h3.5c0 3-1.5 4.5-3.7 5M12 13v4M8.5 20h7M10 17h4" /></Icon>, text: <>Pass mark: at least <b>75%</b> (15 out of 20 correct)</> },
  { icon: <Icon><circle cx="9" cy="8" r="3" /><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M16.5 5.2a3 3 0 0 1 0 5.6M18 14.3c1.8.7 3 2.3 3 4.7" /></Icon>, text: "5 questions about Australian values" },
  { icon: <Icon><path d="M12 3l7 3v5.5c0 4.4-3 7.7-7 9.5-4-1.8-7-5.1-7-9.5V6l7-3ZM8.8 12l2.2 2.2 4.2-4.4" /></Icon>, text: "You must answer all 5 Australian values questions correctly to pass" },
];

const art = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const topics: { title: string; icon: ReactNode; items: string[] }[] = [
  {
    title: "Australia and its People",
    icon: <Image src="/catalog/australia-map.webp" alt="" width={72} height={64} unoptimized />,
    items: ["Indigenous Australians", "Australian history", "States, territories and capital cities", "National symbols and important days"],
  },
  {
    title: "Beliefs, Rights and Freedoms",
    icon: <svg viewBox="0 0 64 64" aria-hidden="true" {...art}><path d="M32 8v44M16 54h32M18 16h28" /><path d="M18 16 8 36a10 6 0 0 0 20 0L18 16ZM46 16 36 36a10 6 0 0 0 20 0L46 16Z" fill="#45e5f5" fillOpacity=".25" /><circle cx="32" cy="8" r="2.5" /></svg>,
    items: ["Freedom of speech", "Freedom of religion", "Equality", "The rule of law", "A fair go"],
  },
  {
    title: "Government and the Law in Australia",
    icon: <svg viewBox="0 0 64 64" aria-hidden="true" {...art}><path d="M32 14V4l9 3-9 3M6 28h52L32 14 6 28ZM10 28v4h44v-4M14 36v14M25 36v14M39 36v14M50 36v14M8 52h48v5H8z" /></svg>,
    items: ["Parliament", "Prime Minister", "Governor-General", "Elections and voting", "Courts and police", "Federal, state and local government"],
  },
  {
    title: "Australian Values",
    icon: <svg viewBox="0 0 64 56" aria-hidden="true"><g fill="#45e5f5"><circle cx="32" cy="12" r="8" /><circle cx="13" cy="22" r="6.5" /><circle cx="51" cy="22" r="6.5" /><path d="M16 50c0-10 7-16 16-16s16 6 16 16Z" /><path d="M2 46c0-8 4-13 11-13 2 0 3.5.5 5 1.3C13 37 11 42 11 46Z" /><path d="M62 46c0-8-4-13-11-13-2 0-3.5.5-5 1.3C51 37 53 42 53 46Z" /></g></svg>,
    items: ["Respect for the law", "Democracy", "Equality of men and women", "Mutual respect and tolerance", "Freedom of religion and expression", "Helping the community", "Loyalty to Australia"],
  },
];

export function CitizenshipDetail({ course, subjectName }: { course: Course; subjectName: string }) {
  const files = course.lessonCount;
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <section className={styles.hero} aria-labelledby="course-title">
          <span className={styles.tag}>{subjectName}</span>
          <h1 id="course-title">{course.title}</h1>
          <p>Prepare for the Australian citizenship test with clear, focused study on government, rights, responsibilities and Australian values.</p>
        </section>

        <aside className={styles.card} aria-label="Price and course content">
          <div className={styles.cover}>
            <Image src={course.cover} alt={`${course.title} cover`} fill sizes="(max-width: 900px) 90vw, 420px" />
          </div>
          <p className={styles.price}>{formatCoursePrice(course.price)}</p>
          <div className={styles.buy}><CourseAccess slug={course.slug} cart /><AddToCartButton slug={course.slug} /></div>
          <h2>This course includes</h2>
          <ul className={styles.includes}>
            <li><Icon><circle cx="12" cy="12" r="9" /><path d="m10 8.5 6 3.5-6 3.5V8.5Z" /></Icon>{course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}</li>
            <li><Icon><path d="M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h5M9.5 15.5h5" /></Icon>{files} study {files === 1 ? "file" : "files"}</li>
            <li><Icon><path d="M4 6.5h16V20H4zM4 10.5h16M8 3.5v5M16 3.5v5M8 14h1M11.5 14h1M15 14h1M8 17h1M11.5 17h1" /></Icon>90 days access from purchase</li>
          </ul>
          <p className={styles.note}>Example price · One-time purchase per course.</p>
        </aside>

        <section className={styles.overview} aria-labelledby="test-overview">
          <h2 id="test-overview" className={styles.tab}>Overview</h2>
          <ul>
            {overview.map(({ icon, text }, index) => (
              <li key={index}><span className={styles.rowIcon}>{icon}</span><span>{text}</span></li>
            ))}
          </ul>
        </section>
      </div>

      <section className={styles.topics} aria-labelledby="main-topics">
        <h2 id="main-topics" className={styles.ribbon}><span>Main Test Topics</span></h2>
        <div className={styles.topicGrid}>
          {topics.map(({ title, icon, items }) => (
            <article key={title} className={styles.topic}>
              <span className={styles.topicIcon}>{icon}</span>
              <h3>{title}</h3>
              <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
