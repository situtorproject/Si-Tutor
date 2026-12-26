import { NextRequest, NextResponse } from "next/server";
import { allAccessSlug, type PaymentMethod, type PlanKind } from "@/lib/admin-types";
import { nextOrderId, updateAdminData } from "@/lib/server/admin-store";
import { getPublicCourses } from "@/lib/server/catalog-store";
import { readSession } from "@/lib/server/session";
import { findUser, setEnrollment } from "@/lib/server/user-repository";
import { bundleDiscount, bundleTotal, getPlan, ieltsPackages, ptePackages } from "@/lib/plans";

export const runtime = "nodejs";

const methods: Record<string, PaymentMethod> = { "PayPal": "PayPal", "Stripe (card)": "Stripe", "Stripe": "Stripe", "Afterpay": "Afterpay" };

/** Demo checkout: records the order for the admin area and grants access. Prices come from the server, not the browser. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "This request is not allowed." }, { status: 403 });
  const { session } = readSession(request);
  const user = session ? await findUser(session.userId) : null;
  if (!user) return NextResponse.json({ error: "Please Log In again." }, { status: 401 });

  try {
    const body = await request.json() as { plan?: string; slugs?: unknown; packages?: unknown; method?: string; exam?: string; packageSlug?: string };
    const plan = (["single", "bundle", "all-access", "cart", "package"].includes(body.plan ?? "") ? body.plan : "single") as PlanKind;
    const method = methods[body.method ?? ""] ?? "Stripe";
    const catalog = await getPublicCourses();
    const slugs = Array.isArray(body.slugs) ? [...new Set(body.slugs.filter((slug): slug is string => typeof slug === "string"))] : [];
    const chosen = slugs.map((slug) => catalog.find((course) => course.slug === slug)).filter((course) => course !== undefined);

    let items: { slug: string; title: string; price: number }[];
    let total: number;
    if (plan === "single") {
      if (chosen.length !== 1) return NextResponse.json({ error: "Choose one course." }, { status: 400 });
      items = [{ slug: chosen[0].slug, title: chosen[0].title, price: chosen[0].price }];
      total = chosen[0].price;
    } else if (plan === "bundle") {
      if (chosen.length !== 3) return NextResponse.json({ error: "Choose exactly 3 courses." }, { status: 400 });
      total = bundleTotal(chosen.map((course) => course.price));
      items = chosen.map((course) => ({ slug: course.slug, title: course.title, price: Math.round(course.price * (1 - bundleDiscount) * 100) / 100 }));
      // Keep the line items adding up to the total after rounding.
      const gap = Math.round((total - items.reduce((sum, item) => sum + item.price, 0)) * 100) / 100;
      items[items.length - 1].price = Math.round((items[items.length - 1].price + gap) * 100) / 100;
    } else if (plan === "package") {
      const exam = body.exam === "pte" ? "pte" : body.exam === "ielts" ? "ielts" : null;
      const packages = exam === "pte" ? ptePackages : exam === "ielts" ? ieltsPackages : [];
      const selectedPackage = packages.find((item) => item.slug === body.packageSlug);
      if (!exam || !selectedPackage) return NextResponse.json({ error: "Choose a valid course package." }, { status: 400 });
      const packageCourses = catalog.filter((course) => course.subjectSlug === exam);
      if (packageCourses.length !== 4) return NextResponse.json({ error: "This package is currently unavailable." }, { status: 400 });
      total = selectedPackage.price;
      const share = Math.round((total / packageCourses.length) * 100) / 100;
      items = packageCourses.map((course, index) => ({
        slug: course.slug,
        title: `${selectedPackage.name} · ${course.title}`,
        price: index === packageCourses.length - 1 ? Math.round((total - share * (packageCourses.length - 1)) * 100) / 100 : share,
      }));
    } else if (plan === "cart") {
      const packageSelections = Array.isArray(body.packages) ? body.packages.filter((entry): entry is { exam: "pte" | "ielts"; slug: string } =>
        typeof entry === "object" && entry !== null && "exam" in entry && "slug" in entry &&
        ((entry as { exam?: unknown }).exam === "pte" || (entry as { exam?: unknown }).exam === "ielts") && typeof (entry as { slug?: unknown }).slug === "string",
      ) : [];
      if (chosen.length + packageSelections.length < 1 || chosen.length + packageSelections.length > 20) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
      items = chosen.map((course) => ({ slug: course.slug, title: course.title, price: course.price }));
      for (const selection of packageSelections) {
        const packages = selection.exam === "pte" ? ptePackages : ieltsPackages;
        const selectedPackage = packages.find((item) => item.slug === selection.slug);
        const packageCourses = catalog.filter((course) => course.subjectSlug === selection.exam);
        if (!selectedPackage || packageCourses.length !== 4) return NextResponse.json({ error: "A course package in your cart is unavailable." }, { status: 400 });
        const share = Math.round((selectedPackage.price / packageCourses.length) * 100) / 100;
        items.push(...packageCourses.map((course, index) => ({
          slug: course.slug,
          title: `${selectedPackage.name} · ${course.title}`,
          price: index === packageCourses.length - 1 ? Math.round((selectedPackage.price - share * (packageCourses.length - 1)) * 100) / 100 : share,
        })));
      }
      total = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100;
    } else {
      total = getPlan("all-access")!.price;
      items = [{ slug: allAccessSlug, title: "All-Access Pass", price: total }];
    }

    const expires = new Date();
    expires.setDate(expires.getDate() + 90);
    for (const item of items) {
      const current = user.enrollments.find((entry) => entry.courseSlug === item.slug)?.expiresAt;
      const keep = current && Date.parse(current) > expires.getTime() ? current : expires.toISOString();
      await setEnrollment(user.id, item.slug, keep);
    }

    const order = await updateAdminData((data) => {
      const created = {
        id: nextOrderId(data.orders), createdAt: new Date().toISOString(), studentId: user.id,
        studentName: `${user.firstName} ${user.lastName}`, studentEmail: user.email, plan, items, total, method,
        // Afterpay orders wait for an admin to confirm the payment.
        status: method === "Afterpay" ? "pending" as const : "paid" as const,
      };
      data.orders.unshift(created);
      return created;
    });
    return NextResponse.json({ order, user: await findUser(user.id) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We could not complete the order. Please try again." }, { status: 500 });
  }
}
