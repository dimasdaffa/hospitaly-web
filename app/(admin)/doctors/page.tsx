import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PencilIcon, PlusIcon, StethoscopeIcon } from "lucide-react";
import { LoadFailure } from "@/components/appointment-states";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAdminSession } from "@/lib/admin-session";
import { vapor, VaporError } from "@/lib/vapor";

export const metadata: Metadata = { title: "Doctors" };
const pageSize = 12;
type DoctorRow = { id: string; name: string; specialty: string; status: string; experience: number };
type DoctorPage = {
  doctors: DoctorRow[];
  total: number;
};

async function loadDirectory(token: string, q: string, page: number): Promise<DoctorPage> {
  const query = new URLSearchParams({ page: String(page), limit: String(pageSize) });
  if (q) query.set("q", q);
  try {
    return await vapor(`/api/doctors/directory?${query}`, { token });
  } catch (error) {
    // Older deployments route "directory" through the doctor-ID handler.
    if (!(error instanceof VaporError) || ![404, 422].includes(error.status)) throw error;
    const search = new URLSearchParams(q ? { q } : {});
    const doctors = await vapor<DoctorRow[]>(`/api/doctors?${search}`, { token });
    return { doctors: doctors.slice((page - 1) * pageSize, page * pageSize), total: doctors.length };
  }
}

export default async function DoctorsPage({ searchParams }: PageProps<"/doctors">) {
  const session = await getAdminSession();
  if (!session) return null;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const page = typeof params.page === "string" && /^\d{1,5}$/.test(params.page)
    ? Math.min(10_000, Math.max(1, Number(params.page))) : 1;

  let result: DoctorPage;
  try {
    result = await loadDirectory(session.token, q, page);
  } catch (error) {
    if (error instanceof VaporError && [401, 403].includes(error.status)) redirect("/login?expired=1");
    return <div className="workspace-stack"><h1>Doctors</h1><LoadFailure message="The doctor directory is unavailable. Refresh to try again." /></div>;
  }

  const lastPage = Math.min(10_000, Math.max(1, Math.ceil(result.total / pageSize)));
  const href = (target: number) => `/doctors?${new URLSearchParams({ q, page: String(target) })}`;
  if (page > lastPage) redirect(href(lastPage));

  return (
    <div className="workspace-stack">
      <div className="workspace-header" data-enter>
        <div><h1>Doctors</h1><p className="text-muted-foreground">Manage the directory shown to patients.</p></div>
        <Link href="/doctors/new" className={buttonVariants()} data-slot="button">
          <PlusIcon data-icon="inline-start" /> Add doctor
        </Link>
      </div>
      <Card>
        <CardContent>
          <form action="/doctors" method="get" className="mb-4 flex flex-wrap items-end gap-2">
            <Field className="max-w-sm">
              <FieldLabel htmlFor="doctor-search">Search doctors</FieldLabel>
              <Input id="doctor-search" name="q" type="search" defaultValue={q} maxLength={120}
                placeholder="Name or specialty" />
            </Field>
            <Button type="submit" variant="outline">Search</Button>
            {q && <Link href="/doctors" className={buttonVariants({ variant: "ghost" })}>Clear</Link>}
          </form>
          {result.doctors.length ? (
            <>
              <Table>
                <TableHeader><TableRow>
                  <TableHead scope="col">Doctor</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col"><span className="sr-only">Actions</span></TableHead>
                </TableRow></TableHeader>
                <TableBody>{result.doctors.map((doctor) => (
                  <TableRow key={doctor.id}>
                    <TableCell className="whitespace-normal">
                      <span className="row-name">{doctor.name}</span>
                      <span className="row-secondary">{doctor.specialty} · {doctor.experience} yr</span>
                    </TableCell>
                    <TableCell><Badge variant="secondary" className="capitalize">{doctor.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Link href={`/doctors/${doctor.id}`} prefetch={false} data-slot="button"
                        className={buttonVariants({ variant: "ghost" })} aria-label={`Edit ${doctor.name}`}>
                        <PencilIcon data-icon="inline-start" /> Edit
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}</TableBody>
              </Table>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 text-sm text-muted-foreground">
                <p>{(page - 1) * pageSize + 1}–{(page - 1) * pageSize + result.doctors.length} of {result.total} doctors</p>
                {lastPage > 1 && <nav aria-label="Doctor directory pages" className="flex gap-2">
                  {page > 1 && <Link href={href(page - 1)} className={buttonVariants({ variant: "outline" })}>Previous</Link>}
                  {page < lastPage && <Link href={href(page + 1)} className={buttonVariants({ variant: "outline" })}>Next</Link>}
                </nav>}
              </div>
            </>
          ) : (
            <Empty>
              <EmptyHeader><EmptyMedia variant="icon"><StethoscopeIcon /></EmptyMedia>
                <EmptyTitle>{q ? "No matching doctors" : "No doctors yet"}</EmptyTitle>
                <EmptyDescription>{q ? "Try another name or specialty." : "Add a doctor to start the directory."}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
