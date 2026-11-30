import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { LoadFailure } from "@/components/appointment-states";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSession } from "@/lib/admin-session";
import { doctorIdPattern, type DoctorDetails } from "@/lib/doctor-details";
import { vapor, VaporError } from "@/lib/vapor";
import { DoctorForm } from "../doctor-form";
import { DeleteDoctorForm } from "./delete-form";

export const metadata: Metadata = { title: "Edit doctor" };

export default async function EditDoctorPage({ params }: PageProps<"/doctors/[id]">) {
  const [{ id }, session] = await Promise.all([params, getAdminSession()]);
  if (!session) return null;
  if (!doctorIdPattern.test(id)) notFound();

  let doctor: DoctorDetails;
  try {
    doctor = await vapor(`/api/doctors/${id}/admin`, { token: session.token });
  } catch (error) {
    if (error instanceof VaporError) {
      if ([401, 403].includes(error.status)) redirect("/login?expired=1");
      if (error.status === 404) notFound();
    }
    return <LoadFailure message="The doctor profile is unavailable. Refresh to try again." />;
  }

  return (
    <div className="workspace-stack max-w-3xl">
      <Link href="/doctors" data-slot="button" className={buttonVariants({ variant: "outline", className: "self-start" })}>
        <ArrowLeftIcon data-icon="inline-start" /> Back to doctors
      </Link>
      <div className="workspace-header" data-enter>
        <div><h1>Edit doctor</h1><p className="text-muted-foreground">{doctor.profile.name}</p></div>
      </div>
      <Card>
        <CardHeader><CardTitle><h2>Doctor information</h2></CardTitle></CardHeader>
        <CardContent><DoctorForm key={id} doctor={doctor} /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle><h2>Remove from directory</h2></CardTitle></CardHeader>
        <CardContent><DeleteDoctorForm id={id} name={doctor.profile.name} /></CardContent>
      </Card>
    </div>
  );
}
