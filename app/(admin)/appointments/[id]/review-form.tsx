"use client";

import { useActionState } from "react";
import { CheckIcon, CircleAlertIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { reviewAppointment } from "./actions";

export function ReviewForm({ id, cancellation }: { id: string; cancellation: boolean }) {
  const [state, action, pending] = useActionState(reviewAppointment.bind(null, id), {
    message: "", needsRefresh: false,
  });

  return (
    <form action={action} className="flex flex-col items-start gap-4" aria-busy={pending}>
      {state.message && (
        <Alert variant="destructive">
          <CircleAlertIcon /><AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {state.needsRefresh ? <Button type="button" variant="outline" onClick={() => window.location.reload()}>Refresh appointment</Button> : (
        <div className="review-buttons">
          <Button type="submit" name="decision" value={cancellation ? "approve_cancellation" : "approve"} disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : <CheckIcon data-icon="inline-start" />}
            {cancellation ? "Approve cancellation" : "Approve booking"}
          </Button>
          <Button type="submit" variant="outline" name="decision" value={cancellation ? "decline_cancellation" : "reject"} disabled={pending}>
            <XIcon data-icon="inline-start" />
            {cancellation ? "Decline cancellation" : "Reject booking"}
          </Button>
        </div>
      )}
    </form>
  );
}
