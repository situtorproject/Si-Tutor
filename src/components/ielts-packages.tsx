import Image from "next/image";
import Link from "next/link";

import card from "@/app/subjects/catalog.module.css";
import { CatalogIcon } from "@/components/catalog-shell";
import { formatCoursePrice } from "@/lib/catalog";
import { ieltsPackages, ptePackages } from "@/lib/plans";

import styles from "./ielts-packages.module.css";
import plan from "./ielts-plan-cards.module.css";

type Exam = "ielts" | "pte";
const exams = {
  ielts: { label: "IELTS", tag: "4IELTS", Unit: "Band", packages: ieltsPackages, href: "/subjects/ielts" },
  pte: { label: "PTE", tag: "PTE", Unit: "Score", packages: ptePackages, href: "/subjects/pte" },
} as const;

const skills = ["Listening", "Reading", "Writing", "Speaking"];

/** The four skills every package covers, always shown first */
function PackageSkills({ className }: { className: string }) {
  return (
    <p className={`${className} ${styles.skillsDescription}`}>
      <span className={styles.skills}>
        {skills.map((skill) => <span key={skill}>{skill}</span>)}
      </span>
    </p>
  );
}

/** The four packages for an exam. They use the course card styles, so both kinds of card stay the same. */
export function IeltsPackages({ variant = "cards", exam = "ielts", inline = false }: { variant?: "cards" | "plans"; exam?: Exam; inline?: boolean }) {
  if (variant === "plans") return <PlanCards exam={exam} />;
  const { label, tag, Unit, packages } = exams[exam];
  const packageCards = packages.map((item) => {
    const CardWrapper = inline ? "article" : "li";
    return (
        <CardWrapper key={item.name} className={`${card.courseCard} ${styles.package}`}>
          <div className={card.courseMedia}>
            <Image src={item.cover} alt="" fill sizes="(max-width: 580px) 100vw, (max-width: 1080px) 48vw, 28vw" />
            <span className={card.courseCategory}>{tag}</span>
            <Image className={styles.badge} src="/home/ielts-tiles/best-value.webp" alt="Best value" width={520} height={146} sizes="120px" />
          </div>
          <div className={card.courseBody}>
            <p className={card.pace}><span className={card.paceIcon}><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2" /></svg></span>All 4 Skills in One Package</p>
            <h2>{item.name}</h2>
            <PackageSkills className={card.courseDescription} />
            <p className={styles.band}>Target {Unit.toLowerCase()} <strong>{item.band}</strong></p>
            <p className={`${card.courseDescription} ${styles.focus}`}>{item.focus}</p>
            <ul className={card.courseMeta} aria-label="Package information">
              <li><CatalogIcon name="book" size={14} />4 lessons</li>
              <li><CatalogIcon name="check" size={14} />90 days access</li>
            </ul>
            <p className={card.courseFooter}>
              <span className={card.footerPrice}>{formatCoursePrice(item.price).replace(" AUD", "")} <span className={card.aud}>AUD</span></span>
              <span className={card.details}>View details <CatalogIcon name="arrow" size={14} /></span>
            </p>
          </div>
        </CardWrapper>
    );
  });

  if (inline) return <>{packageCards}</>;

  return (
    <section id={`${exam}-packages`} className={styles.packages} aria-label={`${label} packages`}>
      <ul className={styles.grid}>
        {packageCards}
      </ul>
    </section>
  );
}

/** Pricing page version: the same look as the plan cards above it, with the band as the headline instead of a cover image. */
function PlanCards({ exam }: { exam: Exam }) {
  const { label, tag, Unit, packages, href } = exams[exam];
  return (
    <section id={`${exam}-packages`} className={plan.packages} aria-labelledby={`${exam}-packages-title`}>
      <h2 id={`${exam}-packages-title`} className={plan.sectionTitle}>{label}</h2>
      <ul className={plan.grid}>
        {packages.map((item) => (
          <li key={item.name} className={plan.card}>
            <span className={plan.tag}>{tag}</span>
            <h3 className={plan.name}>{item.name}</h3>
            <p className={plan.priceRow}>
              <span className={plan.price}>${item.price}</span>
              <span className={plan.unit}>AUD<small>/ package · 90 days</small></span>
            </p>
            <p className={plan.description}>{item.focus}</p>
            <hr className={plan.divider} />
            <ul className={plan.features}>
              {item.perks.map((perk) => (
                <li key={perk}><CatalogIcon name="check" size={14} /><span>{perk}</span></li>
              ))}
            </ul>
            <div className={plan.foot}>
              <p className={plan.bandText}>
                <small>Target {Unit.toLowerCase()}</small>
                <strong>{item.band}</strong>
              </p>
              <Link href={href} className={plan.cta}>
                View details <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
