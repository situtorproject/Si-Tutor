import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PackageCheckout } from "@/components/course-access";
import { ieltsPackages, ptePackages } from "@/lib/plans";

export default async function PackagePaymentPage({ params }: { params: Promise<{ exam: string; packageSlug: string }> }) {
  await connection();
  const { exam: examParam, packageSlug } = await params;
  if (examParam !== "ielts" && examParam !== "pte") notFound();
  const exam = examParam;
  const item = (exam === "ielts" ? ieltsPackages : ptePackages).find((pkg) => pkg.slug === packageSlug);
  if (!item) notFound();

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-14">
      <section className="rounded-2xl border border-blue-100 bg-white p-5 text-slate-900 shadow-[0_24px_50px_-32px_rgba(15,23,42,0.35)] sm:p-8">
        <Link className="text-sm font-semibold text-blue-800" href="/pricing">← Back to pricing</Link>
        <p className="mt-5 text-xs font-bold tracking-[0.18em] text-sky-700">PAYMENT</p>
        <h1 className="mt-2 text-3xl font-extrabold">{item.name}</h1>
        <p className="mt-2 text-slate-600">{item.focus}</p>
        <PackageCheckout exam={exam} packageSlug={item.slug} name={item.name} price={item.price} />
      </section>
    </main>
  );
}

export function generateStaticParams() {
  return [
    ...ieltsPackages.map((pkg) => ({ exam: "ielts", packageSlug: pkg.slug })),
    ...ptePackages.map((pkg) => ({ exam: "pte", packageSlug: pkg.slug })),
  ];
}
