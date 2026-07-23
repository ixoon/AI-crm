"use client";

import { useActionState, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  sendClientPasswordResetEmail,
  updateClientProfile,
  type ClientAccountState,
} from "@/lib/auth/client-account-actions";

const initialState: ClientAccountState = {};

type ClientProfileCardProps = {
  email: string;
  fullName: string;
  phone: string | null;
};

export function ClientProfileCard({ email, fullName, phone }: ClientProfileCardProps) {
  const [name, setName] = useState(fullName);
  const [phoneValue, setPhoneValue] = useState(phone ?? "");

  useEffect(() => {
    setName(fullName);
    setPhoneValue(phone ?? "");
  }, [fullName, phone]);

  const [profileState, profileAction, profilePending] = useActionState(
    updateClientProfile,
    initialState,
  );
  const [resetState, resetAction, resetPending] = useActionState(
    sendClientPasswordResetEmail,
    initialState,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Used when you book with participating businesses.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {profileState.error || profileState.success ? (
          <Alert variant={profileState.error ? "destructive" : "default"}>
            <AlertDescription>{profileState.error ?? profileState.success}</AlertDescription>
          </Alert>
        ) : null}

        <form action={profileAction} className="space-y-4" key={`${fullName}-${phone ?? ""}`}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="emailDisplay" className="h-9" defaultValue={email} disabled readOnly />
            </Field>
            <Field>
              <FieldLabel htmlFor="fullName">Full name</FieldLabel>
              <Input
                id="fullName"
                name="fullName"
                className="h-9"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="phone">Phone (optional)</FieldLabel>
              <Input
                id="phone"
                name="phone"
                type="tel"
                className="h-9"
                value={phoneValue}
                onChange={(event) => setPhoneValue(event.target.value)}
                autoComplete="tel"
              />
            </Field>
          </FieldGroup>
          <Button type="submit" className="h-9" disabled={profilePending}>
            {profilePending ? "Saving…" : "Save profile"}
          </Button>
        </form>

        <div className="border-t pt-4">
          <p className="mb-3 text-sm font-medium">Password</p>
          {resetState.error || resetState.success ? (
            <Alert variant={resetState.error ? "destructive" : "default"} className="mb-3">
              <AlertDescription>{resetState.error ?? resetState.success}</AlertDescription>
            </Alert>
          ) : null}
          <form action={resetAction}>
            <Button type="submit" variant="outline" className="h-9" disabled={resetPending}>
              {resetPending ? "Sending…" : "Email me a password reset link"}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
