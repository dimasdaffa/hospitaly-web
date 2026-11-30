"use client";

import { useActionState } from "react";
import { CircleAlertIcon, Trash2Icon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { deleteDoctor } from "../actions";

export function DeleteDoctorForm({ id, name }: { id: string; name: string }) {
  const [message, action, pending] = useActionState(deleteDoctor.bind(null, id), "");

  return (
    <details className="flex flex-col">
      <summary className={buttonVariants({ variant: "destructive", className: "cursor-pointer [&::-webkit-details-marker]:hidden" })}>
        <Trash2Icon data-icon="inline-start" /> Delete doctor profile
      </summary>
      <form action={action} className="mt-4 flex flex-col items-start gap-3" aria-busy={pending}>
        <p className="text-sm text-muted-foreground">
          Remove {name} from the directory? The login account will still exist. Profiles linked to appointments,
          schedules, or clinical notes are protected.
        </p>
        {message && <Alert variant="destructive"><CircleAlertIcon /><AlertDescription>{message}</AlertDescription></Alert>}
        <Button type="submit" name="confirm" value="on" variant="destructive" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}{pending ? "Deleting…" : "Confirm deletion"}
        </Button>
      </form>
    </details>
  );
}
