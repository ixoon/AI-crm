"use client";

import Link from "next/link";
import { ArrowLeft, Download, Phone, Trash2, UserRound } from "lucide-react";
import { useActionState, useState } from "react";

import { ClientFormFields } from "@/components/dashboard/client-form-fields";
import { ClientTimeline } from "@/components/dashboard/client-timeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  addClientNote,
  deleteClientRecord,
  logClientCall,
  logClientVisit,
  updateClientRecord,
  type ClientActionState,
} from "@/lib/clients/actions";
import type { Client, TimelineEntry } from "@/lib/clients/types";
import { formatDateTime } from "@/lib/format/datetime";
import { cn } from "@/lib/utils";

const initialState: ClientActionState = {};

const textareaClassName = cn(
  "flex min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30",
);

type ClientDetailManagerProps = {
  client: Client;
  timeline: TimelineEntry[];
  industry?: string | null;
};

function ActivityStat({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value ? formatDateTime(value) : "Not recorded"}</p>
    </div>
  );
}

export function ClientDetailManager({ client, timeline, industry }: ClientDetailManagerProps) {
  const [updateState, updateAction, updatePending] = useActionState(updateClientRecord, initialState);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteClientRecord, initialState);
  const [callState, callAction, callPending] = useActionState(logClientCall, initialState);
  const [visitState, visitAction, visitPending] = useActionState(logClientVisit, initialState);
  const [noteState, noteAction, notePending] = useActionState(addClientNote, initialState);
  const [callNote, setCallNote] = useState("");
  const [visitNote, setVisitNote] = useState("");
  const [timelineNote, setTimelineNote] = useState("");

  const feedback =
    updateState.error || updateState.success
      ? updateState
      : deleteState.error || deleteState.success
        ? deleteState
        : callState.error || callState.success
          ? callState
          : visitState.error || visitState.success
            ? visitState
            : noteState;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard/clients"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 w-fit")}
        >
          <ArrowLeft className="size-3.5" />
          Back to clients
        </Link>
        <a
          href={`/api/pdf/${client.id}`}
          download
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 w-fit")}
        >
          <Download className="size-3.5" />
          Download PDF
        </a>
      </div>

      {feedback.error || feedback.success ? (
        <Alert variant={feedback.error ? "destructive" : "default"}>
          <AlertDescription>{feedback.error ?? feedback.success}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{client.name}</CardTitle>
          <CardDescription>Contact profile and activity summary.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <ActivityStat label="Last call" value={client.last_call_at} />
          <ActivityStat label="Last visit" value={client.last_visit_at} />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Record outreach and add timeline notes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={callAction} className="space-y-3 rounded-xl border p-4">
              <input type="hidden" name="clientId" value={client.id} />
              <input type="hidden" name="content" value={callNote} />
              <Field>
                <FieldLabel htmlFor="call-note">Log phone call</FieldLabel>
                <textarea
                  id="call-note"
                  className={textareaClassName}
                  placeholder="Optional call summary"
                  value={callNote}
                  onChange={(event) => setCallNote(event.target.value)}
                />
              </Field>
              <Button type="submit" className="h-9" disabled={callPending}>
                <Phone className="size-3.5" />
                {callPending ? "Saving…" : "Log call now"}
              </Button>
            </form>

            <form action={visitAction} className="space-y-3 rounded-xl border p-4">
              <input type="hidden" name="clientId" value={client.id} />
              <input type="hidden" name="content" value={visitNote} />
              <Field>
                <FieldLabel htmlFor="visit-note">Log visit</FieldLabel>
                <textarea
                  id="visit-note"
                  className={textareaClassName}
                  placeholder="Optional visit summary"
                  value={visitNote}
                  onChange={(event) => setVisitNote(event.target.value)}
                />
              </Field>
              <Button type="submit" className="h-9" disabled={visitPending}>
                <UserRound className="size-3.5" />
                {visitPending ? "Saving…" : "Log visit now"}
              </Button>
            </form>

            <form action={noteAction} className="space-y-3 rounded-xl border p-4">
              <input type="hidden" name="clientId" value={client.id} />
              <Field>
                <FieldLabel htmlFor="timeline-note">Add note</FieldLabel>
                <textarea
                  id="timeline-note"
                  name="content"
                  className={textareaClassName}
                  placeholder="Internal note for the timeline"
                  value={timelineNote}
                  onChange={(event) => setTimelineNote(event.target.value)}
                  required
                />
              </Field>
              <Button type="submit" variant="outline" className="h-9" disabled={notePending}>
                {notePending ? "Adding…" : "Add note"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <ClientTimeline entries={timeline} />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Edit client</CardTitle>
            <CardDescription>Update contact details, notes, and custom fields.</CardDescription>
          </div>
          <form action={deleteAction}>
            <input type="hidden" name="clientId" value={client.id} />
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="h-8 text-destructive hover:text-destructive"
              disabled={deletePending}
            >
              <Trash2 className="size-3.5" />
              Delete client
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          <form action={updateAction} className="space-y-4">
            <input type="hidden" name="clientId" value={client.id} />
            <ClientFormFields client={client} industry={industry} />
            <Button type="submit" className="h-9" disabled={updatePending}>
              {updatePending ? "Saving…" : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
