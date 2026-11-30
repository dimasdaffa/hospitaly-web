"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { maxDoctorPhotoSize, type DoctorDetails } from "@/lib/doctor-details";
import { saveDoctor } from "./actions";

const profileFields = [
  { key: "name", label: "Full name", type: "text", limit: 120, required: true },
  { key: "specialty", label: "Specialty", type: "text", limit: 120, required: true },
  { key: "email", label: "Work email", type: "email", limit: 254, required: true },
  { key: "phone", label: "Phone number", type: "tel", limit: 40, required: true },
  { key: "license", label: "License number (optional)", type: "text", limit: 120 },
] as const;

export function DoctorForm({ doctor }: { doctor?: DoctorDetails }) {
  const profile = doctor?.profile;
  const [message, dispatch, pending] = useActionState(saveDoctor.bind(null, profile?.id ?? null), "");
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const values = { name: profile?.name, specialty: profile?.specialty,
    email: doctor?.email, phone: doctor?.phone, license: profile?.license ?? undefined };
  const savedPhoto = profile?.avatarURL;
  const displayPhoto = preview || (savedPhoto && /^(https?:\/\/|\/uploads\/)/i.test(savedPhoto) ? savedPhoto : "");
  const status = profile?.status ?? "active";

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => dispatch(data));
    }} className="flex flex-col gap-5" aria-busy={pending}>
      <FieldGroup className="grid sm:grid-cols-2">
        {profileFields.map(({ key, label, type, limit, ...options }) => (
          <Field key={key}>
            <FieldLabel htmlFor={key}>{label}</FieldLabel>
            <Input id={key} name={key} type={type} maxLength={limit} defaultValue={values[key]} required={"required" in options} />
          </Field>
        ))}
        <Field>
          <FieldLabel htmlFor="experience">Years of experience</FieldLabel>
          <Input id="experience" name="experience" type="number" min={0} max={80} defaultValue={profile?.experience ?? 0} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <NativeSelect id="status" name="status" defaultValue={status}>
            <NativeSelectOption value="active">Active</NativeSelectOption>
            <NativeSelectOption value="busy">Busy</NativeSelectOption>
            <NativeSelectOption value="offline">Offline</NativeSelectOption>
            {!["active", "busy", "offline"].includes(status) && <NativeSelectOption value={status}>{status}</NativeSelectOption>}
          </NativeSelect>
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="bio">Bio (optional)</FieldLabel>
          <Textarea id="bio" name="bio" defaultValue={profile?.bio ?? ""} rows={3} maxLength={1000} />
        </Field>
        <Field className="sm:col-span-2" data-invalid={!!photoError}>
          <FieldLabel htmlFor="doctor-photo">Profile photo (optional)</FieldLabel>
          {displayPhoto && <Image src={displayPhoto} width={72} height={72} alt="Doctor profile photo"
            className="size-[72px] w-[72px] rounded-lg object-cover" unoptimized />}
          <Input id="doctor-photo" name="photo" type="file" accept="image/jpeg,image/png"
            aria-describedby="doctor-photo-help" aria-invalid={!!photoError} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file && (file.size > maxDoctorPhotoSize || !["image/jpeg", "image/png"].includes(file.type))) {
                event.currentTarget.value = "";
                setPreview("");
                setPhotoError("Choose a JPEG or PNG image up to 3 MB.");
                return;
              }
              setPreview(file ? URL.createObjectURL(file) : "");
              setPhotoError("");
            }} />
          <FieldDescription id="doctor-photo-help">{photoError || "JPEG or PNG, up to 3 MB."}</FieldDescription>
          {savedPhoto && !preview && <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="removePhoto" /> Remove current photo
          </label>}
        </Field>
        {!doctor && <Field className="sm:col-span-2">
          <FieldLabel htmlFor="doctor-password">Initial password</FieldLabel>
          <Input id="doctor-password" name="password" type="password" autoComplete="new-password"
            minLength={8} maxLength={72} aria-describedby="doctor-password-help" required />
          <FieldDescription id="doctor-password-help">Use at least 8 characters for the doctor’s account.</FieldDescription>
        </Field>}
      </FieldGroup>
      {message && <Alert variant="destructive"><CircleAlertIcon /><AlertDescription>{message}</AlertDescription></Alert>}
      <Button type="submit" disabled={pending || !!photoError} className="self-start">
        {pending && <Spinner data-icon="inline-start" />}{pending ? "Saving…" : doctor ? "Save changes" : "Add doctor"}
      </Button>
    </form>
  );
}
