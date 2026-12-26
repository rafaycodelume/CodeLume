import { NextResponse } from "next/server";
import {
  SESSION_COOKIE, SESSION_SECONDS, sameOrigin, allowAuthAttempt, registerUser,
  loginUser, createSession, getSession, revokeSession
} from "../../../lib/auth";
import { moveGuestRecords } from "../../../lib/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (data, status = 200) => NextResponse.json(data, {
  status, headers: { "Cache-Control": "no-store" }
});
const cookieOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === "production",
  sameSite: "lax", path: "/", maxAge: SESSION_SECONDS
};
const guestId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request) {
  try {
    const user = await getSession(request.cookies.get(SESSION_COOKIE)?.value);
    const response = reply({ user: user ? { email: user.email } : null });
    if (!user && request.cookies.get(SESSION_COOKIE)) response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch { return reply({ error: "Account service unavailable." }, 503); }
}
export async function POST(request) {
  if (!sameOrigin(request)) return reply({ error: "Invalid request origin." }, 403);
  let body;
  try { body = await request.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const { mode, password } = body || {};
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!["register", "login"].includes(mode) || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" || password.length < 10 || password.length > 128) {
    return reply({ error: "Enter a valid email and a password of 10–128 characters." }, 400);
  }
  try {
    const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
    if (!await allowAuthAttempt("ip:" + ip, 40) || !await allowAuthAttempt("email:" + email, 12)) {
      return reply({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    }
    const user = mode === "register" ? await registerUser(email, password) : await loginUser(email, password);
    if (!user) return reply({ error: mode === "register" ? "An account with this email already exists." : "Email or password is incorrect." }, 401);
    const guest = request.headers.get("x-client-id") || "";
    if (guestId.test(guest)) await moveGuestRecords(guest, "user:" + user.id);
    await revokeSession(request.cookies.get(SESSION_COOKIE)?.value);
    const token = await createSession(user);
    const response = reply({ user: { email: user.email } });
    response.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return response;
  } catch { return reply({ error: "Account service unavailable. Please try again." }, 503); }
}
export async function DELETE(request) {
  if (!sameOrigin(request)) return reply({ error: "Invalid request origin." }, 403);
  try {
    await revokeSession(request.cookies.get(SESSION_COOKIE)?.value);
    const response = reply({ user: null });
    response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch { return reply({ error: "Could not sign out. Please try again." }, 503); }
}
