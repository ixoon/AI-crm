"use client";

import Link from "next/link";
import { useActionState } from "react";

import { AuthDivider } from "@/components/auth/auth-shell";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signUpClient, type AuthActionState } from "@/lib/auth/actions";
import { clientLoginPath } from "@/lib/auth/constants";

const initialState: AuthActionState = {};

type RegisterClientFormProps = {
  next?: string;
};

export function RegisterClientForm({ next }: RegisterClientFormProps) {
  const [state, formAction, pending] = useActionState(signUpClient, initialState);
  const loginHref = next
    ? `${clientLoginPath}?next=${encodeURIComponent(next)}`
    : clientLoginPath;

  return (
    <div className="space-y-6">
      <OAuthButtons role="client" flow="register" next={next} />

      <AuthDivider />

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={next ?? ""} />
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="fullName">Full name</FieldLabel>
            <Input id="fullName" name="fullName" autoComplete="name" className="h-9" required />
          </Field>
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
              autoComplete="new-password"
              className="h-9"
              minLength={8}
              required
            />
          </Field>
        </FieldGroup>

        <Button type="submit" className="h-10 w-full" disabled={pending}>
          {pending ? "Creating account…" : "Create account with email"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
