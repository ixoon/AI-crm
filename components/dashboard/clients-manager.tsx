"use client";

import Link from "next/link";
import { ArrowRight, Search, Trash2 } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ClientFormFields } from "@/components/dashboard/client-form-fields";
import {
  createClientRecord,
  deleteClientRecord,
  type ClientActionState,
} from "@/lib/clients/actions";
import type { ClientListItem } from "@/lib/clients/types";
import { formatDate } from "@/lib/format/datetime";
import { cn } from "@/lib/utils";

const initialState: ClientActionState = {};

type ClientsManagerProps = {
  clients: ClientListItem[];
  industry?: string | null;
};

function formatLastActivity(iso: string | null): string {
  return iso ? formatDate(iso) : "—";
}

export function ClientsManager({ clients, industry }: ClientsManagerProps) {
  const [createState, createAction, createPending] = useActionState(createClientRecord, initialState);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteClientRecord, initialState);
  const [query, setQuery] = useState("");

  const filteredClients = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return clients;
    }
    return clients.filter((client) => {
      const haystack = [client.name, client.email, client.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [clients, query]);

  const feedback = createState.error || createState.success ? createState : deleteState;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add client</CardTitle>
          <CardDescription>
            Store contact details, notes, and industry-specific custom fields.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {feedback.error || feedback.success ? (
            <Alert variant={feedback.error ? "destructive" : "default"} className="mb-4">
              <AlertDescription>{feedback.error ?? feedback.success}</AlertDescription>
            </Alert>
          ) : null}
          <form action={createAction} className="space-y-4">
            <ClientFormFields industry={industry} />
            <Button type="submit" className="h-9" disabled={createPending}>
              {createPending ? "Adding…" : "Add client"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Your clients</CardTitle>
            <CardDescription>
              {clients.length === 0
                ? "No clients yet."
                : `${clients.length} client${clients.length === 1 ? "" : "s"} in your CRM.`}
            </CardDescription>
          </div>
          {clients.length > 0 ? (
            <Field className="w-full sm:max-w-xs">
              <FieldLabel htmlFor="client-search" className="sr-only">
                Search clients
              </FieldLabel>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="client-search"
                  className="h-9 pl-8"
                  placeholder="Search by name, email, phone"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </Field>
          ) : null}
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Clients who book online are added automatically. You can also add walk-in customers here.
            </p>
          ) : filteredClients.length === 0 ? (
            <p className="text-sm text-muted-foreground">No clients match your search.</p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {filteredClients.map((client) => (
                <li
                  key={client.id}
                  className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium">{client.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {[client.email, client.phone].filter(Boolean).join(" · ") || "No contact details"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last call: {formatLastActivity(client.last_call_at)} · Last visit:{" "}
                      {formatLastActivity(client.last_visit_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link
                      href={`/dashboard/clients/${client.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8")}
                    >
                      View
                      <ArrowRight className="size-3.5" />
                    </Link>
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
                        Delete
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
