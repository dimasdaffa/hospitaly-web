import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSession } from "@/lib/admin-session";
import { DoctorForm } from "../doctor-form";

export const metadata: Metadata = { title: "Add doctor" };

export default async function NewDoctorPage() {
  if (!await getAdminSession()) return null;

  return (
    <div className="workspace-stack max-w-3xl">
      <Link href="/doctors" data-slot="button" className={buttonVariants({ variant: "outline", className: "self-start" })}>
        <ArrowLeftIcon data-icon="inline-start" /> Back to doctors
      </Link>
      <div className="workspace-header" data-enter>
        <div><h1>Add doctor</h1><p className="text-muted-foreground">Create a doctor account and directory profile.</p></div>
      </div>
      <Card>
        <CardHeader><CardTitle><h2>Doctor information</h2></CardTitle></CardHeader>
        <CardContent><DoctorForm /></CardContent>
      </Card>
    </div>
  );
}
