import { cookies } from "next/headers";

const SESSION_COOKIE = "admin_session";

export async function validateCredentials(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  return email === adminEmail && password === adminPassword;
}

export async function createSession() {
  const sessionCookie = await cookies();
  sessionCookie.set(SESSION_COOKIE, "authenticated", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export async function getSession() {
  const sessionCookie = await cookies();
  return sessionCookie.get(SESSION_COOKIE)?.value === "authenticated";
}

export async function destroySession() {
  const sessionCookie = await cookies();
  sessionCookie.delete(SESSION_COOKIE);
}
