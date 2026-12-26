import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CourseCheckoutEntry } from "@/components/course-checkout-entry";
import { getPublicCourse } from "@/lib/server/catalog-store";

export default async function CheckoutPage({ params }: { params: Promise<{ course: string }> }) {
  await connection();
  const course = await getPublicCourse((await params).course);
  if (!course) notFound();
  return <CourseCheckoutEntry key={course.slug} slug={course.slug} />;
}
