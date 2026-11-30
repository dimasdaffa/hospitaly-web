"use client";

import { useActionState, useState } from "react";
import { ArrowRightIcon, CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { signIn } from "./actions";

export function LoginForm({ initialMessage }: { initialMessage: string }) {
  const [state, action, pending] = useActionState(signIn, { message: initialMessage });
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-6" aria-busy={pending}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <Input id="email" name="email" type="email" inputMode="email" autoComplete="username" spellCheck={false} maxLength={254} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <InputGroup>
            <InputGroupInput id="password" name="password" type={passwordVisible ? "text" : "password"} autoComplete="current-password" maxLength={1024} required />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="button" size="icon-sm" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible(!passwordVisible)}>
                {passwordVisible ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
      {state.message && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <p role="status" className="sr-only">{pending ? "Signing in…" : ""}</p>
      <Button type="submit" size="lg" disabled={pending} className="w-full justify-between">
        {pending ? "Signing in…" : "Sign in"}
        {pending ? <Spinner data-icon="inline-end" /> : <ArrowRightIcon data-icon="inline-end" />}
      </Button>
    </form>
  );
}
