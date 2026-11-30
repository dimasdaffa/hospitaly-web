import { CalendarDaysIcon, CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { RefreshButton } from "@/components/refresh-button";
import { statusLabel } from "@/lib/appointments";

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="secondary" data-appointment-status={status}>
      <span aria-hidden="true" className="status-dot" />
      {statusLabel(status)}
    </Badge>
  );
}

export function NoAppointments({ filtered }: { filtered: boolean }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><CalendarDaysIcon /></EmptyMedia>
        <EmptyTitle>{filtered ? "No matching appointments" : "No appointments yet"}</EmptyTitle>
        <EmptyDescription>
          {filtered ? "Try a different status or search term." : "New patient bookings will appear here."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function LoadFailure({ message }: { message: string }) {
  return (
    <div className="flex max-w-lg flex-col items-start gap-4">
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Couldn’t load data</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      <RefreshButton />
    </div>
  );
}
