import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { vapor, VaporError } from "@/lib/vapor";

export const adminCookie = "hospitaly_admin";

export type Admin = { name: string; role: string };

export const getAdminSession = cache(async () => {
  const token = (await cookies()).get(adminCookie)?.value;
  if (!token) redirect("/login");

  try {
    const admin = await vapor<Admin>("/api/users/me", { token });
    if (admin.role === "admin") return { admin, token };
  } catch (error) {
    if (!(error instanceof VaporError) || ![401, 403].includes(error.status)) {
      return null;
    }
  }

  redirect("/login?expired=1");
});
