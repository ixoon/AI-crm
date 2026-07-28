"use client";

import Link from "next/link";
import { useActionState } from "react";

import { AuthDivider, authSelectClassName } from "@/components/auth/auth-shell";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signUpCompany, type AuthActionState } from "@/lib/auth/actions";
import { companyLoginPath } from "@/lib/auth/constants";

const initialState: AuthActionState = {};

const industries = [
  { value: "", label: "Select industry (optional)" },
  { value: "dentist", label: "Dentist / medical" },
  { value: "mechanic", label: "Auto mechanic" },
  { value: "salon", label: "Salon / beauty" },
  { value: "other", label: "Other" },
];

export function RegisterCompanyForm() {
  const [state, formAction, pending] = useActionState(signUpCompany, initialState);

  return (
    <div className="space-y-6">
      <OAuthButtons role="company_owner" flow="register" />

      <AuthDivider />

      <form action={formAction} className="space-y-5">
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="companyName">Business name</FieldLabel>
            <Input id="companyName" name="companyName" className="h-9" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="industry">Industry</FieldLabel>
            <select id="industry" name="industry" className={authSelectClassName} defaultValue="">
              {industries.map((item) => (
                <option key={item.value || "empty"} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="fullName">Your name</FieldLabel>
            <Input id="fullName" name="fullName" autoComplete="name" className="h-9" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Work email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="h-9"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              className="h-9"
              minLength={8}
              required
            />
          </Field>
        </FieldGroup>

        <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          €5/month after checkout — pay immediately or choose a 7-day free trial on the next step.
        </p>

        <Button type="submit" className="h-10 w-full" disabled={pending}>
          {pending ? "Creating business account…" : "Create account with email"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href={companyLoginPath}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Company login
        </Link>
      </p>
    </div>
  );
}
