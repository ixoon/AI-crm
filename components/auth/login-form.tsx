"use client";

import Link from "next/link";
import { useActionState } from "react";

import { AuthDivider } from "@/components/auth/auth-shell";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { OAuthSetupNotice } from "@/components/auth/oauth-setup-notice";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signInWithPassword, type AuthActionState } from "@/lib/auth/actions";
import type { UserRole } from "@/lib/auth/constants";
import { isOAuthSetupError } from "@/lib/auth/oauth-setup";

const initialState: AuthActionState = {};

type LoginFormProps = {
  role: UserRole;
  next?: string;
  banner?: string;
  registerHref?: string;
};

export function LoginForm({ role, next, banner, registerHref }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    signInWithPassword.bind(null, role),
    initialState,
  );

  const showOAuthSetup =
    (banner && isOAuthSetupError(banner)) ||
    (state.error && isOAuthSetupError(state.error));

  return (
    <div className="space-y-6">
      <OAuthButtons role={role} flow="login" next={next} />

      {showOAuthSetup ? <OAuthSetupNotice /> : null}

      <AuthDivider />

      <form action={formAction} className="space-y-5">
        {banner ? (
          <Alert>
            <AlertDescription>{banner}</AlertDescription>
          </Alert>
        ) : null}
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <input type="hidden" name="next" value={next ?? ""} />

        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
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
              autoComplete="current-password"
              className="h-9"
              required
            />
          </Field>
        </FieldGroup>

        <Button type="submit" className="h-10 w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in with email"}
        </Button>
      </form>

      {registerHref ? (
        <p className="text-center text-sm text-muted-foreground">
          No account?{" "}
          <Link
            href={registerHref}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create one
          </Link>
        </p>
      ) : null}
    </div>
  );
}
