import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AdminRole, StudentLevel, UserProfile } from "@/lib/auth-types";

type ProfileRow = {
  auth_user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role_id: number;
  admin_role: AdminRole | null;
  level: StudentLevel;
  country: string;
  learning_goal: string;
  interests: string[];
  avatar: UserProfile["avatar"] | null;
  created_at: string;
};

type EnrollmentRow = { user_id: string; course_slug: string; expires_at: string };

export class AuthError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new AuthError("Supabase is not configured. Add the project URL and publishable key.", 503);
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

function adminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new AuthError("Supabase server access is not configured. Add the server secret key to the server environment.", 503);
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

function toProfile(row: ProfileRow, enrollments: EnrollmentRow[] = []): UserProfile {
  const admin = row.role_id === 2;
  return {
    id: row.auth_user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    ...(row.avatar ? { avatar: row.avatar } : {}),
    role: admin ? "admin" : "student",
    ...(admin && row.admin_role ? { adminRole: row.admin_role } : {}),
    level: row.level,
    country: row.country,
    learningGoal: row.learning_goal,
    interests: row.interests ?? [],
    createdAt: row.created_at,
    enrollments: enrollments.map((entry) => ({ courseSlug: entry.course_slug, expiresAt: entry.expires_at })),
  };
}

async function readProfile(id: string): Promise<UserProfile | null> {
  const db = adminClient();
  const { data, error } = await db.from("profiles").select("*").eq("auth_user_id", id).maybeSingle();
  if (error) throw new AuthError("We could not load your account from Supabase.", 503);
  if (!data) return null;
  const { data: enrollments, error: enrollmentError } = await db.from("enrollments").select("user_id,course_slug,expires_at").eq("user_id", id);
  if (enrollmentError) throw new AuthError("We could not load course access from Supabase.", 503);
  return toProfile(data as ProfileRow, (enrollments ?? []) as EnrollmentRow[]);
}

export async function findUser(id: string) {
  return readProfile(id);
}

export async function authenticateUser(email: string, password: string) {
  const { data, error } = await publicClient().auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.message.toLowerCase().includes("google")) {
      throw new AuthError("This account uses Google sign-in. Please continue with Google.", 401);
    }
    throw new AuthError("The email or password is incorrect. Please try again.", 401);
  }
  const user = await readProfile(data.user.id);
  if (!user) throw new AuthError("Your account profile is still being prepared. Please try again shortly.", 503);
  return user;
}

export async function createUser(input: Pick<UserProfile, "firstName" | "lastName" | "email" | "level"> & { password: string }) {
  const { data, error } = await adminClient().auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { firstName: input.firstName, lastName: input.lastName, level: input.level },
  });
  if (error || !data.user) {
    const message = error?.message.toLowerCase() ?? "";
    if (message.includes("already") || message.includes("registered") || message.includes("unique")) {
      throw new AuthError("An account with this email already exists. Please Log In instead.", 409);
    }
    throw new AuthError("Supabase could not create this account. Please try again.", 503);
  }
  const user = await readProfile(data.user.id);
  if (!user) throw new AuthError("Supabase created your login but did not create the profile. Check that the profile migration is installed.", 503);
  return user;
}

/** Find the account linked to a verified Google identity, linking or creating one as needed. */
export async function findOrCreateGoogleUser(input: { googleId: string; email: string; firstName: string; lastName: string }) {
  const db = adminClient();
  const { data: existing, error: lookupError } = await db.from("profiles").select("auth_user_id").ilike("email", input.email).maybeSingle();
  if (lookupError) throw new AuthError("We could not look up this Google account.", 503);
  if (existing) {
    const user = await readProfile(existing.auth_user_id as string);
    if (user) return user;
  }
  const { data, error } = await db.auth.admin.createUser({
    email: input.email,
    email_confirm: true,
    user_metadata: { firstName: input.firstName || "Learner", lastName: input.lastName, level: "Lifelong learner", googleId: input.googleId },
  });
  if (error || !data.user) {
    throw new AuthError("We could not create your Google account in Supabase.", error?.message.toLowerCase().includes("already") ? 409 : 503);
  }
  const user = await readProfile(data.user.id);
  if (!user) throw new AuthError("Supabase did not create the profile for this Google account.", 503);
  return user;
}

export async function updateUserProfile(id: string, profile: Pick<UserProfile, "firstName" | "lastName" | "avatar">) {
  const db = adminClient();
  const update = { first_name: profile.firstName, last_name: profile.lastName, ...(profile.avatar === undefined ? {} : { avatar: profile.avatar }) };
  const { error } = await db.from("profiles").update(update).eq("auth_user_id", id);
  if (error) throw new AuthError("We could not update your account. Please try again.", 503);
  const user = await readProfile(id);
  if (!user) throw new AuthError("Please Log In again.", 401);
  return user;
}

export async function changeUserPassword(id: string, currentPassword: string, password: string) {
  const db = adminClient();
  const { data: userData, error: userError } = await db.auth.admin.getUserById(id);
  const email = userData.user?.email;
  if (userError || !email) throw new AuthError("Please Log In again.", 401);
  const { error: verifyError } = await publicClient().auth.signInWithPassword({ email, password: currentPassword });
  if (verifyError) throw new AuthError("Your current password is incorrect.", 400);
  const { error } = await db.auth.admin.updateUserById(id, { password });
  if (error) throw new AuthError("We could not update your password. Please try again.", 503);
  const profile = await readProfile(id);
  if (!profile) throw new AuthError("Please Log In again.", 401);
  return profile;
}

export async function listUsers() {
  const db = adminClient();
  const { data, error } = await db.from("profiles").select("*").order("created_at", { ascending: false });
  if (error) throw new AuthError("We could not load registered accounts.", 503);
  const ids = (data ?? []).map((row) => (row as ProfileRow).auth_user_id);
  const { data: enrollments, error: enrollmentError } = ids.length
    ? await db.from("enrollments").select("user_id,course_slug,expires_at").in("user_id", ids)
    : { data: [], error: null };
  if (enrollmentError) throw new AuthError("We could not load course access.", 503);
  return (data ?? []).map((row) => toProfile(row as ProfileRow, (enrollments ?? []).filter((e) => (e as EnrollmentRow).user_id === (row as ProfileRow).auth_user_id) as EnrollmentRow[]));
}

export async function setEnrollment(userId: string, courseSlug: string, expiresAt: string | null) {
  const db = adminClient();
  const result = expiresAt
    ? await db.from("enrollments").upsert({ user_id: userId, course_slug: courseSlug, expires_at: expiresAt }, { onConflict: "user_id,course_slug" })
    : await db.from("enrollments").delete().eq("user_id", userId).eq("course_slug", courseSlug);
  if (result.error) throw new AuthError("We could not update course access.", 503);
}

export async function setAdminRole(email: string, adminRole: AdminRole | null) {
  const db = adminClient();
  const { data: profile, error: lookupError } = await db.from("profiles").select("auth_user_id").ilike("email", email.trim()).maybeSingle();
  if (lookupError) throw new AuthError("We could not find that account.", 503);
  if (!profile) throw new AuthError("No account uses that email. Ask them to Sign Up first.", 404);
  const { error } = await db.from("profiles").update({ role_id: adminRole ? 2 : 1, admin_role: adminRole }).eq("auth_user_id", profile.auth_user_id);
  if (error) throw new AuthError("We could not update admin access.", 503);
}
