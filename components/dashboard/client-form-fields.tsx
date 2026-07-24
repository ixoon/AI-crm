"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ClientCustomFields } from "@/lib/clients/types";
import { cn } from "@/lib/utils";

type CustomFieldRow = { key: string; value: string };

function rowsFromFields(fields: ClientCustomFields): CustomFieldRow[] {
  const entries = Object.entries(fields);
  if (entries.length === 0) {
    return [{ key: "", value: "" }];
  }
  return entries.map(([key, value]) => ({ key, value }));
}

function fieldsFromRows(rows: CustomFieldRow[]): ClientCustomFields {
  const result: ClientCustomFields = {};
  for (const row of rows) {
    const key = row.key.trim();
    const value = row.value.trim();
    if (key && value) {
      result[key] = value;
    }
  }
  return result;
}

type ClientCustomFieldsEditorProps = {
  initialFields?: ClientCustomFields;
  industry?: string | null;
  name?: string;
};

export function ClientCustomFieldsEditor({
  initialFields = {},
  industry,
  name = "customFields",
}: ClientCustomFieldsEditorProps) {
  const [rows, setRows] = useState<CustomFieldRow[]>(() => rowsFromFields(initialFields));

  const serialized = useMemo(() => JSON.stringify(fieldsFromRows(rows)), [rows]);

  const hint =
    industry === "dentist"
      ? "e.g. Allergies, Medical history"
      : industry === "mechanic"
        ? "e.g. Vehicle make, VIN"
        : industry === "salon"
          ? "e.g. Hair type, Preferences"
          : "Industry-specific details for this client";

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={serialized} readOnly />
      <FieldDescription>{hint}</FieldDescription>
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              className="h-9 sm:flex-1"
              placeholder="Field name"
              value={row.key}
              onChange={(event) => {
                const next = [...rows];
                next[index] = { ...next[index], key: event.target.value };
                setRows(next);
              }}
            />
            <Input
              className="h-9 sm:flex-[2]"
              placeholder="Value"
              value={row.value}
              onChange={(event) => {
                const next = [...rows];
                next[index] = { ...next[index], value: event.target.value };
                setRows(next);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 shrink-0"
              disabled={rows.length === 1 && !row.key && !row.value}
              onClick={() => {
                if (rows.length === 1) {
                  setRows([{ key: "", value: "" }]);
                  return;
                }
                setRows(rows.filter((_, rowIndex) => rowIndex !== index));
              }}
            >
              <Trash2 className="size-3.5" />
              Remove
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8"
        onClick={() => setRows([...rows, { key: "", value: "" }])}
      >
        <Plus className="size-3.5" />
        Add field
      </Button>
    </div>
  );
}

const textareaClassName = cn(
  "flex min-h-20 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 md:text-sm dark:bg-input/30",
);

type ClientFormFieldsProps = {
  client?: {
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    custom_fields: ClientCustomFields;
  };
  industry?: string | null;
};

export function ClientFormFields({ client, industry }: ClientFormFieldsProps) {
  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input
          id="name"
          name="name"
          className="h-9"
          defaultValue={client?.name ?? ""}
          placeholder="Full name"
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            className="h-9"
            defaultValue={client?.email ?? ""}
            placeholder="client@example.com"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input
            id="phone"
            name="phone"
            type="tel"
            className="h-9"
            defaultValue={client?.phone ?? ""}
            placeholder="+44 7700 900000"
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="address">Address</FieldLabel>
        <Input
          id="address"
          name="address"
          className="h-9"
          defaultValue={client?.address ?? ""}
          placeholder="Street, city"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="notes">Notes</FieldLabel>
        <textarea
          id="notes"
          name="notes"
          className={textareaClassName}
          defaultValue={client?.notes ?? ""}
          placeholder="General notes about this client"
        />
      </Field>
      <Field>
        <FieldLabel>Custom fields</FieldLabel>
        <ClientCustomFieldsEditor
          initialFields={client?.custom_fields ?? {}}
          industry={industry}
        />
      </Field>
    </div>
  );
}
