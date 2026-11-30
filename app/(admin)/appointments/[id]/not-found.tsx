import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function AppointmentNotFound() {
  return (
    <div className="workspace-stack items-start">
      <h1>Appointment not found</h1>
      <p className="text-muted-foreground">This appointment is no longer available.</p>
      <Link href="/appointments" prefetch={false} data-slot="button" className={buttonVariants()}>Back to appointments</Link>
    </div>
  );
}
