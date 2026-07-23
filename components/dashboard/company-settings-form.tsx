"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateCompanySettings, type CompanyActionState } from "@/lib/company/actions";
import type { Company } from "@/lib/company/types";

const initialState: CompanyActionState = {};

type CompanySettingsFormProps = {
  company: Company;
  appOrigin: string;
  onboarding?: boolean;
};

export function CompanySettingsForm({
  company,
  appOrigin,
  onboarding = false,
}: CompanySettingsFormProps) {
  const [state, formAction, pending] = useActionState(updateCompanySettings, initialState);
  const bookingUrl = `${appOrigin}/book/${company.slug}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{onboarding ? "Complete your company profile" : "Company profile"}</CardTitle>
        <CardDescription>
          {onboarding
            ? "Add contact details and choose your public booking link before using the dashboard."
            : "Contact details and your public booking URL."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5" key={company.updated_at}>
          {state.error ? (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}
          {state.success ? (
            <Alert>
              <AlertDescription>{state.success}</AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="companyName">Business name</FieldLabel>
              <Input
                id="companyName"
                name="companyNameDisplay"
                className="h-9"
                defaultValue={company.name}
                disabled
              />
              <p className="text-xs text-muted-foreground">
                Name is set at registration. Contact support to change it later.
              </p>
            </Field>
            <Field>
              <FieldLabel htmlFor="phone">Phone</FieldLabel>
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                className="h-9"
                defaultValue={company.phone ?? ""}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="address">Address</FieldLabel>
              <Input
                id="address"
                name="address"
                autoComplete="street-address"
                className="h-9"
                defaultValue={company.address ?? ""}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Booking link slug</FieldLabel>
              <div className="flex items-center gap-2">
                <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">
                  /book/
                </span>
                <Input
                  id="slug"
                  name="slug"
                  className="h-9 font-mono text-sm"
                  defaultValue={company.slug}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  minLength={3}
                  maxLength={48}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Public URL:{" "}
                <span className="font-mono text-foreground/80">{bookingUrl}</span>
              </p>
            </Field>
          </FieldGroup>

          <Button type="submit" className="h-9" disabled={pending}>
            {pending ? "Saving…" : onboarding ? "Save and continue" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
