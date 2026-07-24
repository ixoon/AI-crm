"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  createService,
  deleteService,
  updateService,
  type CompanyActionState,
} from "@/lib/company/actions";
import type { Service } from "@/lib/company/types";

const initialState: CompanyActionState = {};

function formatPrice(price: number | null): string | null {
  if (price == null) {
    return null;
  }
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${rest} min`;
}

type ServicesManagerProps = {
  services: Service[];
  onboarding?: boolean;
};

export function ServicesManager({ services, onboarding = false }: ServicesManagerProps) {
  const [createState, createAction, createPending] = useActionState(createService, initialState);
  const [editState, editAction, editPending] = useActionState(updateService, initialState);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteService, initialState);
  const [editingId, setEditingId] = useState<string | null>(null);

  const editingService = editingId ? services.find((s) => s.id === editingId) : null;
  const feedback = createState.error || createState.success
    ? createState
    : editState.error || editState.success
      ? editState
      : deleteState;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editingService ? "Edit service" : "Add service"}</CardTitle>
          <CardDescription>
            {onboarding && services.length === 0
              ? "Review suggested services for your industry or add your own."
              : "Name, duration, and optional price — used when clients book appointments."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {feedback.error || feedback.success ? (
            <Alert variant={feedback.error ? "destructive" : "default"} className="mb-4">
              <AlertDescription>{feedback.error ?? feedback.success}</AlertDescription>
            </Alert>
          ) : null}

          {editingService ? (
            <form
              key={editingService.id}
              action={editAction}
              className="space-y-4"
              onSubmit={() => setEditingId(null)}
            >
              <input type="hidden" name="serviceId" value={editingService.id} />
              <FieldGroup className="gap-4 sm:grid sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="edit-name">Name</FieldLabel>
                  <Input
                    id="edit-name"
                    name="name"
                    className="h-9"
                    defaultValue={editingService.name}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-duration">Duration (minutes)</FieldLabel>
                  <Input
                    id="edit-duration"
                    name="durationMinutes"
                    type="number"
                    min={5}
                    step={5}
                    className="h-9"
                    defaultValue={editingService.duration_minutes}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="edit-price">Price (EUR, optional)</FieldLabel>
                  <Input
                    id="edit-price"
                    name="price"
                    type="number"
                    min={0}
                    step={0.01}
                    className="h-9"
                    defaultValue={editingService.price ?? ""}
                  />
                </Field>
              </FieldGroup>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" className="h-9" disabled={editPending}>
                  {editPending ? "Saving…" : "Save service"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <form action={createAction} className="space-y-4">
              <FieldGroup className="gap-4 sm:grid sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    className="h-9"
                    placeholder="e.g. Consultation"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="durationMinutes">Duration (minutes)</FieldLabel>
                  <Input
                    id="durationMinutes"
                    name="durationMinutes"
                    type="number"
                    min={5}
                    step={5}
                    className="h-9"
                    defaultValue={30}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="price">Price (EUR, optional)</FieldLabel>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min={0}
                    step={0.01}
                    className="h-9"
                    placeholder="e.g. 45"
                  />
                </Field>
              </FieldGroup>
              <Button type="submit" className="h-9" disabled={createPending}>
                {createPending ? "Adding…" : "Add service"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your services</CardTitle>
          <CardDescription>
            {services.length === 0
              ? "No services yet."
              : `${services.length} active service${services.length === 1 ? "" : "s"}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {services.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Clients will pick from this list on your booking page.
            </p>
          ) : (
            <ul className="divide-y rounded-lg border">
              {services.map((service) => (
                <li
                  key={service.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{service.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDuration(service.duration_minutes)}
                      {formatPrice(service.price) ? ` · ${formatPrice(service.price)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8"
                      onClick={() => setEditingId(service.id)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <form action={deleteAction}>
                      <input type="hidden" name="serviceId" value={service.id} />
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
