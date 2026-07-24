"use client";

import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  cancelAppointment,
  completeAppointment,
  confirmAppointment,
  declineAppointment,
  type AppointmentActionState,
} from "@/lib/appointments/actions";
import type { AppointmentListItem } from "@/lib/booking/types";
import { formatDateTime } from "@/lib/format/datetime";

const initialState: AppointmentActionState = {};

type AppointmentsManagerProps = {
  appointments: AppointmentListItem[];
  mode: "pending" | "all";
};

function PendingAppointmentRow({ item }: { item: AppointmentListItem }) {
  const [comment, setComment] = useState("");
  const [confirmState, confirmAction, confirmPending] = useActionState(
    confirmAppointment,
    initialState,
  );
  const [declineState, declineAction, declinePending] = useActionState(
    declineAppointment,
    initialState,
  );
  const feedback =
    confirmState.error ||
    confirmState.success ||
    declineState.error ||
    declineState.success;
  const feedbackIsError = Boolean(confirmState.error || declineState.error);

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      {feedback ? (
        <Alert variant={feedbackIsError ? "destructive" : "default"}>
          <AlertDescription>{feedback}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="font-medium">{item.client.name}</p>
          <p className="text-sm text-muted-foreground">
            {item.service?.name ?? "Service"} · {formatDateTime(item.starts_at)}
          </p>
          {item.client.email ? (
            <p className="text-xs text-muted-foreground">{item.client.email}</p>
          ) : null}
          {item.reason ? (
            <p className="text-sm">
              <span className="text-muted-foreground">Reason:</span> {item.reason}
            </p>
          ) : null}
        </div>
        <Badge variant="secondary" className="w-fit capitalize">
          {item.status}
        </Badge>
      </div>
      <div className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-end">
        <Field className="flex-1">
          <FieldLabel htmlFor={`comment-${item.id}`}>Comment to customer (optional)</FieldLabel>
          <Input
            id={`comment-${item.id}`}
            className="h-9"
            placeholder="e.g. See you then"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </Field>
        <div className="flex gap-2">
          <form action={confirmAction}>
            <input type="hidden" name="appointmentId" value={item.id} />
            <input type="hidden" name="companyComment" value={comment} />
            <Button type="submit" className="h-9" disabled={confirmPending || declinePending}>
              Confirm
            </Button>
          </form>
          <form action={declineAction}>
            <input type="hidden" name="appointmentId" value={item.id} />
            <input type="hidden" name="companyComment" value={comment} />
            <Button
              type="submit"
              variant="outline"
              className="h-9"
              disabled={confirmPending || declinePending}
            >
              Decline
            </Button>
          </form>
        </div>
      </div>
    </li>
  );
}

function ManagedAppointmentRow({ item }: { item: AppointmentListItem }) {
  const [cancelState, cancelAction, cancelPending] = useActionState(
    cancelAppointment,
    initialState,
  );
  const [completeState, completeAction, completePending] = useActionState(
    completeAppointment,
    initialState,
  );
  const feedback =
    cancelState.error || cancelState.success || completeState.error || completeState.success;
  const feedbackIsError = Boolean(cancelState.error || completeState.error);

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      {feedback ? (
        <Alert variant={feedbackIsError ? "destructive" : "default"}>
          <AlertDescription>{feedback}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-medium">{item.client.name}</p>
          <p className="text-sm text-muted-foreground">
            {item.service?.name ?? "Service"} · {formatDateTime(item.starts_at)}
          </p>
          {item.company_comment ? (
            <p className="text-xs text-muted-foreground">Note: {item.company_comment}</p>
          ) : null}
        </div>
        <Badge variant="secondary" className="w-fit capitalize">
          {item.status}
        </Badge>
      </div>
      {item.status === "confirmed" ? (
        <div className="flex flex-wrap gap-2 border-t pt-3">
          <form action={completeAction}>
            <input type="hidden" name="appointmentId" value={item.id} />
            <Button type="submit" className="h-8" disabled={completePending || cancelPending}>
              Mark completed
            </Button>
          </form>
          <form action={cancelAction}>
            <input type="hidden" name="appointmentId" value={item.id} />
            <Button
              type="submit"
              variant="outline"
              className="h-8"
              disabled={completePending || cancelPending}
            >
              Cancel appointment
            </Button>
          </form>
        </div>
      ) : null}
    </li>
  );
}

function AppointmentRow({ item }: { item: AppointmentListItem }) {
  if (item.status === "confirmed") {
    return <ManagedAppointmentRow item={item} />;
  }

  return (
    <li className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">{item.client.name}</p>
        <p className="text-sm text-muted-foreground">
          {item.service?.name ?? "Service"} · {formatDateTime(item.starts_at)}
        </p>
        {item.company_comment ? (
          <p className="text-xs text-muted-foreground">Note: {item.company_comment}</p>
        ) : null}
      </div>
      <Badge variant="secondary" className="w-fit capitalize">
        {item.status}
      </Badge>
    </li>
  );
}

export function AppointmentsManager({ appointments, mode }: AppointmentsManagerProps) {
  if (appointments.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          {mode === "pending"
            ? "No booking requests waiting for approval."
            : "No appointments yet."}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "pending" ? "Awaiting your decision" : "All appointments"}</CardTitle>
        <CardDescription>
          {mode === "pending"
            ? "Confirm or decline client-proposed times."
            : "Recent and upcoming appointments across statuses."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {appointments.map((item) =>
            mode === "pending" && item.status === "pending" ? (
              <PendingAppointmentRow key={item.id} item={item} />
            ) : (
              <AppointmentRow key={item.id} item={item} />
            ),
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
