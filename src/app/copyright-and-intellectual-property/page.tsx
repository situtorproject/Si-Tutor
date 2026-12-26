import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/app/legal/legal-page";

export const metadata: Metadata = {
  title: "Copyright & Intellectual Property | SI Tutor",
  description: "How SI Tutor course content, branding and materials may and may not be used.",
};

const sections: LegalSection[] = [
  {
    title: "Ownership of content",
    paragraphs: ["All content on SI Tutor, including course lessons, videos, study files, practice questions, text, artwork, course covers, the SI Tutor name and logo, and the design of the website, is owned by SI Tutor or used under licence. It is protected by Australian and international copyright and intellectual property laws."],
  },
  {
    title: "What you may do",
    paragraphs: ["When you buy a course, you receive a personal, non-transferable licence to use its materials for your own study during your access period."],
    bullets: [
      "View and study course lessons and materials for your own learning.",
      "Download or print study files where a download option is provided, for your personal use only.",
      "Keep your own notes and answers you create while studying.",
    ],
  },
  {
    title: "What you may not do",
    paragraphs: ["Unless we give written permission, you must not:"],
    bullets: [
      "Copy, share, sell, resell or publish course materials, videos or study files.",
      "Share your account credentials with others, or let others access your courses.",
      "Record, screen-capture or download lessons in a way not offered by the website.",
      "Use SI Tutor content to create a competing course, product or service.",
      "Use the SI Tutor name, logo or branding in a way that suggests a connection with us.",
    ],
  },
  {
    title: "AI tutor responses",
    paragraphs: ["Explanations produced by the AI tutor are provided to support your learning. You may use them for your own study. They should not be republished as SI Tutor course content."],
  },
  {
    title: "Third-party material",
    paragraphs: ["Some materials may include content owned by others, such as exam names, past-paper references or images used under licence. These remain the property of their owners. Names such as HSC and IELTS are used only to describe what a course helps you prepare for and do not mean we are endorsed by those organisations."],
  },
  {
    title: "Breaches",
    paragraphs: ["If you use content in breach of this page, we may suspend or end your access without a refund and take further action where appropriate."],
  },
  {
    title: "Reporting a concern",
    paragraphs: ["If you believe content on SI Tutor infringes your copyright or intellectual property, please email info@situtor.com.au with details of the material and your contact information, and we will review it promptly."],
  },
];

export default function CopyrightPage() {
  return <LegalPage title="Copyright & Intellectual Property" updated="1 January 2027" introduction="This page explains who owns the content on SI Tutor and how you may use it." sections={sections} />;
}
