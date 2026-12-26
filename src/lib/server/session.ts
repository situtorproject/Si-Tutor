import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export const sessionCookieName = "si-tutor-session";
export type Session = { userId: string; expiresAt: number };

function sessionSecret() {
  // Use a dedicated secret when supplied; the Supabase service key is a safe fallback
  // because it is server-only and stable across Vercel instances.
  const secret = process.env.AUTH_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!secret || secret.length < 32) throw new Error("Set AUTH_SESSION_SECRET (at least 32 characters) or SUPABASE_SERVICE_ROLE_KEY.");
  return secret;
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function readSession(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value ?? "";
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return { token, session: null };
  try {
    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return { token, session: null };
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (!session.userId || !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) return { token, session: null };
    return { token, session };
  } catch {
    return { token, session: null };
  }
}

export function startSession(request: NextRequest, response: NextResponse, userId: string, remember: boolean) {
  const maxAge = remember ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
  const payload = Buffer.from(JSON.stringify({ userId, expiresAt: Date.now() + maxAge * 1000 })).toString("base64url");
  response.cookies.set(sessionCookieName, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge,
  });
}

export function endSession(_request: NextRequest, response: NextResponse) {
  response.cookies.set(sessionCookieName, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}
