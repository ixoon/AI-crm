"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  changeCompanyOwnerPassword,
  deleteCompanyOwnerAccount,
  sendCompanyOwnerPasswordResetEmail,
  type AccountSecurityState,
} from "@/lib/auth/account-actions";
import { DELETE_COMPANY_ACCOUNT_PHRASE } from "@/lib/auth/account-constants";

const initialState: AccountSecurityState = {};

type CompanyAccountSecurityProps = {
  userEmail: string;
  hasEmailPassword: boolean;
};

export function CompanyAccountSecurity({
  userEmail,
  hasEmailPassword,
}: CompanyAccountSecurityProps) {
  const [passwordState, passwordAction, passwordPending] = useActionState(
    changeCompanyOwnerPassword,
    initialState,
  );
  const [resetState, resetAction, resetPending] = useActionState(
    sendCompanyOwnerPasswordResetEmail,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteCompanyOwnerAccount,
    initialState,
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sign-in & password</CardTitle>
          <CardDescription>
            Account: <span className="font-medium text-foreground">{userEmail}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {passwordState.error || passwordState.success ? (
            <Alert variant={passwordState.error ? "destructive" : "default"}>
              <AlertDescription>{passwordState.error ?? passwordState.success}</AlertDescription>
            </Alert>
          ) : null}

          {hasEmailPassword ? (
            <form action={passwordAction} className="space-y-4">
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    className="h-9"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    className="h-9"
                    minLength={8}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    className="h-9"
                    minLength={8}
                    required
                  />
                </Field>
              </FieldGroup>
              <Button type="submit" className="h-9" disabled={passwordPending}>
                {passwordPending ? "Updating…" : "Update password"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              You use Google or Microsoft to sign in. Send yourself a reset link to create a password
              for email sign-in.
            </p>
          )}

          <div className="border-t pt-4">
            {resetState.error || resetState.success ? (
              <Alert variant={resetState.error ? "destructive" : "default"} className="mb-4">
                <AlertDescription>{resetState.error ?? resetState.success}</AlertDescription>
              </Alert>
            ) : null}
            <form action={resetAction}>
              <Button type="submit" variant="outline" className="h-9" disabled={resetPending}>
                {resetPending ? "Sending…" : "Email me a reset link"}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Delete business account</CardTitle>
          <CardDescription>
            Permanently removes your login, company, clients, services, and appointments. This
            cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deleteState.error ? (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{deleteState.error}</AlertDescription>
            </Alert>
          ) : null}
          <form action={deleteAction} className="space-y-4">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="confirmPhrase">Confirmation</FieldLabel>
                <Input
                  id="confirmPhrase"
                  name="confirmPhrase"
                  className="h-9 font-mono text-sm"
                  placeholder={DELETE_COMPANY_ACCOUNT_PHRASE}
                  autoComplete="off"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Type{" "}
                  <span className="font-mono text-foreground">{DELETE_COMPANY_ACCOUNT_PHRASE}</span> to
                  confirm.
                </p>
              </Field>
              <Field>
                <FieldLabel htmlFor="deletePassword">Your password</FieldLabel>
                <Input
                  id="deletePassword"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className="h-9"
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" variant="destructive" className="h-9" disabled={deletePending}>
              {deletePending ? "Deleting…" : "Delete account permanently"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
