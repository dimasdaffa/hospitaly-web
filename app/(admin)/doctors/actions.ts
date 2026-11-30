"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { doctorIdPattern, maxDoctorPhotoSize, type DoctorDetails } from "@/lib/doctor-details";
import { vapor, VaporError } from "@/lib/vapor";

export async function saveDoctor(id: string | null, _previous: string, form: FormData): Promise<string> {
  if (id && !doctorIdPattern.test(id)) return "This doctor profile is invalid.";
  const session = await getAdminSession();
  if (!session) return "The hospital server is unavailable. Try again in a moment.";

  const text = (key: string) => String(form.get(key) ?? "").trim();
  const name = text("name");
  const email = text("email");
  const phone = text("phone");
  const specialty = text("specialty");
  const password = form.get("password");
  const status = text("status");
  const experience = Number(text("experience"));
  const bio = text("bio");
  const license = text("license");

  if (!name || !specialty || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      name.length > 120 || specialty.length > 120 || phone.length > 40 || email.length > 254) {
    return "Enter the doctor’s name, specialty, phone number, and a valid email.";
  }
  if (!id && (typeof password !== "string" || password.trim().length < 8 || new TextEncoder().encode(password).length > 72)) {
    return "Use a password with at least 8 characters and at most 72 bytes.";
  }
  if (!Number.isInteger(experience) || experience < 0 || experience > 80) {
    return "Enter 0 to 80 years of experience.";
  }
  if (bio.length > 1000 || license.length > 120) return "Shorten the bio or license number.";

  const photo = form.get("photo");
  let photoExtension: string | undefined;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > maxDoctorPhotoSize) return "Choose a photo no larger than 3 MB.";
    const signature = new Uint8Array(await photo.slice(0, 8).arrayBuffer());
    if ([255, 216, 255].every((byte, index) => signature[index] === byte)) photoExtension = "jpg";
    if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => signature[index] === byte)) photoExtension = "png";
    if (!photoExtension) return "Choose a JPEG or PNG image.";
  }

  try {
    const current = id ? await vapor<DoctorDetails>(`/api/doctors/${id}/admin`, { token: session.token }) : null;
    if (!["active", "busy", "offline", current?.profile.status].includes(status)) return "Choose a valid status.";
    let avatarURL = form.get("removePhoto") === "on" ? "" : undefined;
    if (photo instanceof File && photoExtension) {
      const multipart = new FormData();
      multipart.set("file", photo, `doctor.${photoExtension}`);
      const uploaded = await vapor<{ url: string }>("/api/upload", {
        token: session.token, method: "POST", body: multipart,
      });
      if (!/^\/uploads\/[a-z0-9-]+\.(jpg|png)$/i.test(uploaded.url)) return "The server could not store this photo.";
      avatarURL = uploaded.url;
    }

    await vapor(id ? `/api/doctors/${id}` : "/api/doctors", {
      token: session.token,
      method: id ? "PUT" : "POST",
      body: {
        name, email, phone, specialty, status, experience, avatarURL,
        password: id ? undefined : password,
        bio: bio || undefined, license: license || undefined,
        education: current?.profile.education,
        joinDate: current?.joinDate,
        rating: current?.profile.rating ?? 0,
        totalPatients: current?.profile.totalPatients ?? 0,
      },
    });
  } catch (error) {
    if (error instanceof VaporError) {
      if ([401, 403].includes(error.status)) redirect("/login?expired=1");
      if (error.status === 404 && id) return "The doctor profile is no longer available.";
      if (error.status === 409) return "That email already belongs to an account. Use a different email.";
      if (error.status === 413) return "The photo exceeds the server’s upload limit.";
      if ([400, 422].includes(error.status)) return "The server could not accept the details. Check the doctor’s information.";
    }
    return "The save could not be confirmed. Check the doctor directory before trying again.";
  }

  revalidatePath("/doctors");
  redirect("/doctors");
}

export async function deleteDoctor(id: string, _previous: string, form: FormData): Promise<string> {
  if (!doctorIdPattern.test(id) || form.get("confirm") !== "on") return "Confirm deletion to continue.";
  const session = await getAdminSession();
  if (!session) return "The hospital server is unavailable. Try again in a moment.";

  try {
    await vapor(`/api/doctors/${id}`, { token: session.token, method: "DELETE" });
  } catch (error) {
    if (error instanceof VaporError) {
      if ([401, 403].includes(error.status)) redirect("/login?expired=1");
      if (error.status === 409) return "This doctor has linked appointments, schedules, or clinical notes. The profile was kept.";
      if (error.status !== 404) return "The deletion could not be confirmed. Check the directory and try again.";
    } else {
      return "The deletion could not be confirmed. Check the directory and try again.";
    }
  }

  revalidatePath("/doctors");
  redirect("/doctors");
}
