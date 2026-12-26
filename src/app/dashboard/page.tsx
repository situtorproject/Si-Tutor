import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublicCourses } from "@/lib/server/catalog-store";
import { UserDashboard } from "./user-dashboard";

export const metadata: Metadata = { title: "Dashboard | SI Tutor" };

export default async function DashboardPage() {
  await connection();
  return <UserDashboard catalog={await getPublicCourses()} />;
}
