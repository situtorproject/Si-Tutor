// Pricing plans. Every plan includes 90 days of access.
export type PlanId = "single" | "bundle" | "all-access";

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  badge: string;
  price: number;
  originalPrice?: number;
  /** Percentage taken off the combined price of the chosen courses (bundle only). */
  discountPercent?: number;
  unit: string;
  description: string;
  features: { text: string; included: boolean }[];
  cta: string;
  href: string;
};

export const plans: Plan[] = [
  {
    id: "single",
    name: "Single Course",
    tagline: "One course",
    badge: "Standard",
    price: 29,
    unit: "/ course",
    description: "For learners who want to go deep into one course they care about. Prices start at $29 and vary by course.",
    features: [
      { text: "Access to 1 course of your choice", included: true },
      { text: "90 days of access", included: true },
      { text: "Every video lesson included", included: true },
      { text: "Downloadable study files", included: true },
      { text: "Learning progress tracking", included: true },
      { text: "No discount on additional courses", included: false },
      { text: "Other courses in the same category not included", included: false },
    ],
    cta: "Enroll Now",
    href: "/subjects",
  },
  {
    id: "bundle",
    name: "3-Course Bundle",
    tagline: "Best for focused learners",
    badge: "Save 10% • Popular",
    price: 69.6,
    discountPercent: 10,
    unit: "off any 3 courses",
    description: "Choose any 3 courses and take 10% off their combined price.",
    features: [
      { text: "Choose any 3 courses (mix categories)", included: true },
      { text: "90 days of access for every course you pick", included: true },
      { text: "Every video lesson included", included: true },
      { text: "Downloadable study files", included: true },
      { text: "Learning progress tracking", included: true },
      { text: "10% off the combined price, applied automatically", included: true },
      { text: "Courses beyond your 3 picks not included", included: false },
    ],
    cta: "Get 3-Course Bundle",
    href: "/pricing/checkout/bundle",
  },
  {
    id: "all-access",
    name: "All-Access Pass",
    tagline: "Learn everything",
    badge: "Best Value",
    price: 499,
    unit: "/ all courses",
    description: "Unlock every course on SI Tutor, with no limits on categories.",
    features: [
      { text: "Every course: IELTS, PTE, HSC, University STEM, AI & Robotics, AI for Business, Engineering & Technology & more", included: true },
      { text: "90 days of access from the day you join", included: true },
      { text: "All video lessons and study files", included: true },
      { text: "Progress tracking across every course", included: true },
      { text: "New courses added during your 90 days", included: true },
      { text: "Best value if you take 5 or more courses", included: true },
    ],
    cta: "Unlock All Courses",
    href: "/pricing/checkout/all-access",
  },
];

export const bundleDiscount = 0.1;

/** Combined price of a 3-course bundle after the discount, to the cent. */
export function bundleTotal(prices: readonly number[]) {
  const sum = prices.reduce((total, price) => total + price, 0);
  return Math.round(sum * (1 - bundleDiscount) * 100) / 100;
}

export function formatAud(amount: number) {
  return `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

export function getPlan(id: string) {
  return plans.find((plan) => plan.id === id);
}

// Each package covers all four skills and includes 90 days of access.
export const ieltsPackages = [
  { slug: "ielts-foundation", name: "IELTS Foundation", band: "4.5–5.0", price: 199, focus: "Work & religious visa preparation", cover: "/catalog/ielts-foundation-package-new.jpeg", perks: ["Listening, Reading, Writing & Speaking", "AI tutor feedback on every answer", "Grammar & vocabulary builder", "Full practice tests for band 4.5–5.0"] },
  { slug: "ielts-premium", name: "IELTS Premium", band: "6.0–6.5", price: 299, focus: "Student & skilled visa preparation", cover: "/catalog/ielts-premium-package-new.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Writing Task 1 & 2 model answers", "Speaking mock interviews with feedback", "Full practice tests for band 6.0–6.5"] },
  { slug: "ielts-excellence", name: "IELTS Excellence", band: "7.0–7.5", price: 599, focus: "Skilled migration & professional careers", cover: "/catalog/ielts-excellence-package-new.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Advanced essay structure & timing drills", "Personal weak-spot study planner", "Full practice tests for band 7.0–7.5"] },
  { slug: "ielts-high-achiever", name: "IELTS High Achiever", band: "8.0–9.0", price: 999, focus: "High-level English for migration & academic excellence", cover: "/catalog/ielts-high-achiever-package-new.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Band 8+ writing & speaking strategies", "Priority AI tutor support, 24/7", "Full practice tests for band 8.0–9.0"] },
] as const;

// PTE packages: the same four tiers as IELTS, measured in PTE scores (10–90).
export const ptePackages = [
  { slug: "pte-foundation", name: "PTE Foundation", band: "30–42", price: 199, focus: "Work & visa English preparation", cover: "/catalog/pte-foundation-package-card-v2.jpeg", perks: ["Listening, Reading, Writing & Speaking", "AI tutor feedback on every answer", "Core task-type training for every section", "Full practice tests for scores 30–42"] },
  { slug: "pte-premium", name: "PTE Premium", band: "50–64", price: 299, focus: "Student & skilled visa preparation", cover: "/catalog/pte-premium-package-card-v2.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Essay and summary model answers", "Speaking mock tests with feedback", "Full practice tests for scores 50–64"] },
  { slug: "pte-excellence", name: "PTE Excellence", band: "65–78", price: 599, focus: "Skilled migration & professional careers", cover: "/catalog/pte-excellence-package-card-v2.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Advanced scoring strategies & timing drills", "Personal weak-spot study planner", "Full practice tests for scores 65–78"] },
  { slug: "pte-high-achiever", name: "PTE High Achiever", band: "79–90", price: 999, focus: "High-level English for migration & academic excellence", cover: "/catalog/pte-high-achiever-package-card-v2.jpeg", perks: ["Listening, Reading, Writing & Speaking", "Top-score speaking & writing strategies", "Priority AI tutor support, 24/7", "Full practice tests for scores 79–90"] },
] as const;
