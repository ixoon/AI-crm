"use client";

import Link from "next/link";
import { useActionState } from "react";

import { authSelectClassName } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestAppointment, type BookingActionState } from "@/lib/booking/actions";
import type { BookingPageData } from "@/lib/booking/types";
import { defaultBookingMinDatetime } from "@/lib/format/datetime";

import { Alert, AlertDescription } from "@/components/ui/alert";

const initialState: BookingActionState = {};

type BookingFormProps = {
  slug: string;
  booking: BookingPageData;
  viewer: "client" | "company_owner" | "company_owner_other";
  requested?: boolean;
};

export function BookingForm({ slug, booking, viewer, requested }: BookingFormProps) {
  const boundAction = requestAppointment.bind(null, slug);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  if (requested) {
    return (
      <Alert>
        <AlertDescription>
          Your request was sent. {booking.company.name} will confirm or decline by email.
          You can also check status on your{" "}
          <Link href="/account" className="font-medium text-primary underline-offset-4 hover:underline">
            account page
          </Link>
          .
        </AlertDescription>
      </Alert>
    );
  }

  if (viewer === "company_owner") {
    return (
      <Alert>
        <AlertDescription>
          This is your public booking page. Share it with customers or open the{" "}
          <Link href="/dashboard/settings" className="font-medium text-primary underline-offset-4 hover:underline">
            dashboard settings
          </Link>{" "}
          to copy the link.
        </AlertDescription>
      </Alert>
    );
  }

  if (viewer === "company_owner_other") {
    return (
      <Alert>
        <AlertDescription>
          You are signed in with a business account. Sign out and use a{" "}
          <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            customer account
          </Link>{" "}
          to book with this business.
        </AlertDescription>
      </Alert>
    );
  }

  if (booking.services.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Online booking is not available yet — this business has not published any services.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="serviceId">Service</FieldLabel>
          <select id="serviceId" name="serviceId" className={authSelectClassName} required defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            {booking.services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} ({service.duration_minutes} min)
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="startsAt">Preferred date & time</FieldLabel>
          <Input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            className="h-9"
            min={defaultBookingMinDatetime()}
            required
          />
          <p className="text-xs text-muted-foreground">
            The business will confirm or suggest another time if needed.
          </p>
        </Field>
        <Field>
          <FieldLabel htmlFor="reason">Reason for visit</FieldLabel>
          <Input
            id="reason"
            name="reason"
            className="h-9"
            placeholder="Briefly describe what you need"
            required
          />
        </Field>
      </FieldGroup>

      <Button type="submit" className="h-10 w-full" disabled={pending}>
        {pending ? "Sending request…" : "Request appointment"}
      </Button>
    </form>
  );
}
