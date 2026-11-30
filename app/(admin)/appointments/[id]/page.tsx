import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon, CalendarDaysIcon, ClockIcon } from "lucide-react";
import { LoadFailure, StatusBadge } from "@/components/appointment-states";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSession } from "@/lib/admin-session";
import { type Appointment, appointmentID, visitDate } from "@/lib/appointments";
import { vapor, VaporError } from "@/lib/vapor";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Appointment details" };

export default async function AppointmentPage({ params }: PageProps<"/appointments/[id]">) {
  const [{ id }, session] = await Promise.all([params, getAdminSession()]);
  if (!session) return null;
  if (!appointmentID.test(id)) notFound();

  let entry: Appointment;
  try {
    entry = await vapor(`/api/appointments/${id}`, { token: session.token });
  } catch (error) {
    if (error instanceof VaporError) {
      if (error.status === 404) notFound();
      if ([401, 403].includes(error.status)) redirect("/login?expired=1");
    }
    return <LoadFailure message="The appointment is unavailable. Refresh to try again." />;
  }

  const cancellation = entry.status === "cancellation_requested";

  return (
    <div className="workspace-stack">
      <Link href="/appointments" prefetch={false} data-slot="button"
        className={buttonVariants({ variant: "outline", className: "self-start" })}>
        <ArrowLeftIcon data-icon="inline-start" /> Back to appointments
      </Link>
      <div className="workspace-header" data-enter>
        <div className="min-w-0">
          <h1>Appointment details</h1>
          <p className="appointment-reference">{entry.referenceNumber}</p>
        </div>
        <StatusBadge status={entry.status} />
      </div>
      <div className="detail-grid">
        <Card>
          <CardHeader>
            <CardTitle><h2>Visit information</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="detail-list">
              <div><dt>Patient</dt><dd>{entry.patient.name || "Patient"}</dd>{entry.patient.email && <dd className="detail-muted">{entry.patient.email}</dd>}</div>
              <div><dt>Doctor</dt><dd>{entry.doctor?.name || "Doctor unavailable"}</dd>{entry.doctor?.specialty && <dd className="detail-muted">{entry.doctor.specialty}</dd>}</div>
              <div>
                <dt>Schedule</dt>
                <dd className="detail-time"><CalendarDaysIcon aria-hidden="true" /> {visitDate(entry.date)}</dd>
                <dd className="detail-time"><ClockIcon aria-hidden="true" /> {entry.time} WIB</dd>
              </div>
              <div><dt>Reason for visit</dt><dd>{entry.reason || "—"}</dd></div>
              {entry.complaints && <div><dt>Additional notes</dt><dd>{entry.complaints}</dd></div>}
            </dl>
          </CardContent>
        </Card>
        <Card className="self-start">
          <CardHeader>
            <CardTitle><h2>{cancellation ? "Cancellation request" : "Booking review"}</h2></CardTitle>
            <CardDescription>
              {cancellation || entry.status === "pending"
                ? "The patient will see your decision in Hospitaly."
                : "This appointment has no decisions pending."}
            </CardDescription>
          </CardHeader>
          {(cancellation || entry.status === "pending") && (
            <CardContent className="flex flex-col gap-5">
              {cancellation && (
                <dl className="detail-list">
                  {entry.cancellationReason && <div><dt>Cancellation reason</dt><dd>{entry.cancellationReason}</dd></div>}
                  {entry.cancellationNote && <div><dt>Patient note</dt><dd>{entry.cancellationNote}</dd></div>}
                </dl>
              )}
              <ReviewForm key={entry.status} id={entry.id} cancellation={cancellation} />
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
