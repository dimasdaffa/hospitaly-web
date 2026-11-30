"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { appointmentID } from "@/lib/appointments";
import { vapor, VaporError } from "@/lib/vapor";

export async function reviewAppointment(
  id: string,
  _previous: { message: string; needsRefresh?: boolean },
  form: FormData,
) {
  const decision = form.get("decision");
  if (!appointmentID.test(id) ||
      (decision !== "approve" && decision !== "reject" &&
       decision !== "approve_cancellation" && decision !== "decline_cancellation")) {
    return { message: "Choose a valid appointment decision." };
  }

  const session = await getAdminSession();
  if (!session) return { message: "The hospital server is unavailable. Try again in a moment." };

  const cancellation = decision === "approve_cancellation" || decision === "decline_cancellation";
  try {
    await vapor(`/api/appointments/${id}/${cancellation ? "cancellation-requests" : decision}`, {
      method: "PUT",
      token: session.token,
      body: cancellation ? { approved: decision === "approve_cancellation" } : undefined,
    });
  } catch (error) {
    if (error instanceof VaporError) {
      if ([401, 403].includes(error.status)) redirect("/login?expired=1");
      if ([404, 409].includes(error.status)) {
        return { message: "This appointment has changed. Refresh to review its latest status.", needsRefresh: true };
      }
    }
    return { message: "The decision could not be confirmed. Refresh and check its status before trying again.", needsRefresh: true };
  }

  refresh();
  return { message: "" };
}
