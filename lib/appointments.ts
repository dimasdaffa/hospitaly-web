export type Appointment = {
  id: string;
  patient: { name?: string | null; email?: string | null };
  doctor?: { name: string; specialty: string } | null;
  date: string;
  time: string;
  reason: string;
  complaints?: string | null;
  status: string;
  referenceNumber: string;
  cancellationReason?: string | null;
  cancellationNote?: string | null;
};

export const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  cancellation_requested: "Cancellation requested",
  cancelled: "Cancelled",
  completed: "Completed",
} as const;

export function statusLabel(status: string) {
  return Object.hasOwn(statusLabels, status)
    ? statusLabels[status as keyof typeof statusLabels]
    : "Unknown";
}

export const appointmentID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function clinicToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

export function visitDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(value.getTime()) ? date : new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(value);
}
