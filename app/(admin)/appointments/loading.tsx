import { Spinner } from "@/components/ui/spinner";

export default function LoadingAppointments() {
  return <p role="status" className="flex items-center gap-2 text-muted-foreground"><Spinner /> Loading appointments…</p>;
}
