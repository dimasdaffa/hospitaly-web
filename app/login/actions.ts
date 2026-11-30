"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { type Admin, adminCookie } from "@/lib/admin-session";
import { vapor, VaporError } from "@/lib/vapor";

export async function signIn(
  _previous: { message: string },
  form: FormData,
) {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string" ||
      !email.trim() || !password || email.length > 254 || password.length > 1024) {
    return { message: "Enter your email address and password." };
  }

  let session: { token: string; user: Admin };
  try {
    session = await vapor("/api/auth/login", { method: "POST", body: { email: email.trim(), password } });
  } catch (error) {
    if (error instanceof VaporError) {
      if ([400, 401, 422].includes(error.status)) return { message: "Check your email and password, then try again." };
      if (error.status === 429) return { message: "Too many attempts. Wait a moment before signing in again." };
    }
    return { message: "The hospital server is unavailable. Try again in a moment." };
  }

  if (session.user?.role !== "admin") return { message: "Sign in with a Hospitaly administrator account." };
  if (typeof session.token !== "string" || !session.token) {
    return { message: "The hospital server could not start your session. Try again." };
  }

  (await cookies()).set(adminCookie, session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
  redirect("/appointments");
}

export async function signOut() {
  (await cookies()).delete(adminCookie);
  redirect("/login");
}
