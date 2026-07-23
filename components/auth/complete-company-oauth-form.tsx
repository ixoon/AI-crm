"use client";

import { useActionState } from "react";

import { authSelectClassName } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { AuthActionState } from "@/lib/auth/actions";
import { completeCompanyOAuthSignup } from "@/lib/auth/company-oauth-complete";

const initialState: AuthActionState = {};

const industries = [
  { value: "", label: "Select industry (optional)" },
  { value: "dentist", label: "Dentist / medical" },
  { value: "mechanic", label: "Auto mechanic" },
  { value: "salon", label: "Salon / beauty" },
  { value: "other", label: "Other" },
];

export function CompleteCompanyOAuthForm() {
  const [state, formAction, pending] = useActionState(
    completeCompanyOAuthSignup,
    initialState,
  );

  return (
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
      </FieldGroup>
      <Button type="submit" className="h-10 w-full" disabled={pending}>
        {pending ? "Saving…" : "Finish setup & open dashboard"}
      </Button>
    </form>
  );
}
