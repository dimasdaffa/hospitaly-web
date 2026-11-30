import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowDownRightIcon, ArrowRightIcon, CalendarCheckIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, SearchIcon } from "lucide-react";
import { LoadFailure, NoAppointments, StatusBadge } from "@/components/appointment-states";
import { RefreshButton } from "@/components/refresh-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAdminSession } from "@/lib/admin-session";
import { type Appointment, clinicToday, statusLabels, visitDate } from "@/lib/appointments";
import { vapor, VaporError } from "@/lib/vapor";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentsPage({ searchParams }: PageProps<"/appointments">) {
  const session = await getAdminSession();
  if (!session) return null;
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const status = typeof query.status === "string" && (query.status === "today" || Object.hasOwn(statusLabels, query.status))
    ? query.status : "";
  const today = clinicToday();

  let appointments: Appointment[];
  try {
    appointments = await vapor("/api/appointments", { token: session.token });
    if (!Array.isArray(appointments)) throw new Error("Invalid appointment response");
  } catch (error) {
    if (error instanceof VaporError && [401, 403].includes(error.status)) redirect("/login?expired=1");
    return (
      <div className="workspace-stack">
        <h1>Appointments</h1>
        <LoadFailure message="The appointment list is unavailable. Refresh to try again." />
      </div>
    );
  }

  const metrics = [
    { value: "pending", label: "Pending review", icon: ClockIcon, count: appointments.filter((entry) => entry.status === "pending").length },
    { value: "cancellation_requested", label: "Cancellation requests", icon: ArrowDownRightIcon, count: appointments.filter((entry) => entry.status === "cancellation_requested").length },
    { value: "today", label: "Visits today", icon: CalendarCheckIcon, count: appointments.filter((entry) => entry.date === today && ["pending", "approved", "completed"].includes(entry.status)).length },
  ];
  const phrase = search.toLowerCase();
  const filtered = appointments.filter((entry) => {
    if (status === "today") {
      if (entry.date !== today || !["pending", "approved", "completed"].includes(entry.status)) return false;
    } else if (status && entry.status !== status) return false;
    return !phrase || [entry.patient.name, entry.patient.email, entry.doctor?.name, entry.referenceNumber]
      .some((value) => value?.toLowerCase().includes(phrase));
  });

  const pageSize = 12;
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const parsedPage = typeof query.page === "string" && /^\d+$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.min(lastPage, Math.max(1, parsedPage));
  const start = (page - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  const href = (selected: string, targetPage = 1) => {
    const params = new URLSearchParams();
    if (selected) params.set("status", selected);
    if (search) params.set("q", search);
    if (targetPage > 1) params.set("page", String(targetPage));
    return params.size ? `/appointments?${params}` : "/appointments";
  };

  return (
    <div className="workspace-stack">
      <div className="workspace-header" data-enter>
        <div>
          <h1>Appointments</h1>
          <p className="text-muted-foreground">Review patient bookings and cancellation requests.</p>
        </div>
        <RefreshButton />
      </div>
      <div className="metrics">
        {metrics.map(({ value, label, icon: Icon, count }) => (
          <Link key={value} href={href(value === status ? "" : value)} prefetch={false}
            className="metric-link" aria-current={status === value ? "true" : undefined}>
            <Card className="metric-card">
              <CardHeader>
                <CardTitle>{label}</CardTitle>
                <span className="metric-icon"><Icon aria-hidden="true" /></span>
              </CardHeader>
              <CardContent aria-label={`${count} appointments`}>{count}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <Card className="appointment-list">
        <CardHeader>
          <CardTitle><h2>Appointment list</h2></CardTitle>
          <CardDescription>Visit times are shown in Jakarta time (WIB).</CardDescription>
        </CardHeader>
        <CardContent className="min-w-0 p-0">
          <form method="get" action="/appointments" className="list-filter">
            <FieldGroup className="list-filter-fields">
              <Field>
                <FieldLabel htmlFor="appointment-search" className="sr-only">Search appointments</FieldLabel>
                <InputGroup>
                  <InputGroupInput id="appointment-search" name="q" type="search" defaultValue={search}
                    maxLength={120} placeholder="Search patients, doctors, or references" />
                  <InputGroupAddon><SearchIcon /></InputGroupAddon>
                </InputGroup>
              </Field>
              <Field>
                <FieldLabel htmlFor="appointment-status" className="sr-only">Appointment status</FieldLabel>
                <NativeSelect id="appointment-status" name="status" defaultValue={status}>
                  <NativeSelectOption value="">All statuses</NativeSelectOption>
                  <NativeSelectOption value="today">Visits today</NativeSelectOption>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            </FieldGroup>
            <Button type="submit" variant="outline">Apply filters</Button>
          </form>
          {visible.length === 0 ? <NoAppointments filtered={!!status || !!search} /> : (
            <Table className="appointments-table">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Patient</TableHead>
                  <TableHead scope="col" className="desktop-column">Doctor</TableHead>
                  <TableHead scope="col" className="desktop-column">Visit</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col"><span className="sr-only">Details</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="min-w-0 whitespace-normal">
                      <span className="row-name">{entry.patient.name || "Patient"}</span>
                      <span className="row-secondary desktop-column">{entry.patient.email || "—"}</span>
                      <span className="row-secondary mobile-column">{visitDate(entry.date)} · {entry.time}</span>
                    </TableCell>
                    <TableCell className="desktop-column whitespace-normal">
                      <span className="row-name">{entry.doctor?.name || "Doctor unavailable"}</span>
                      <span className="row-secondary">{entry.doctor?.specialty}</span>
                    </TableCell>
                    <TableCell className="desktop-column">
                      <span className="row-name">{visitDate(entry.date)}</span>
                      <span className="row-secondary tabular-nums">{entry.time}</span>
                    </TableCell>
                    <TableCell><StatusBadge status={entry.status} /></TableCell>
                    <TableCell className="text-right">
                      <Link href={`/appointments/${entry.id}`} prefetch={false} data-slot="button"
                        className={buttonVariants({ variant: "ghost" })}
                        aria-label={`View appointment for ${entry.patient.name || "patient"}`}>
                        <span className="desktop-column">View</span><ArrowRightIcon data-icon="inline-end" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {visible.length > 0 && (
            <div className="list-footer">
              <p>{start + 1}–{start + visible.length} of {filtered.length} appointments</p>
              {lastPage > 1 && (
                <nav aria-label="Appointment pages" className="flex gap-2">
                  {page > 1 && <Link href={href(status, page - 1)} prefetch={false} data-slot="button" className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Previous page"><ChevronLeftIcon /></Link>}
                  {page < lastPage && <Link href={href(status, page + 1)} prefetch={false} data-slot="button" className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Next page"><ChevronRightIcon /></Link>}
                </nav>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
