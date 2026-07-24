"use client";

import Image from "next/image";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  removeCompanyLogo,
  uploadCompanyLogo,
  type CompanyActionState,
} from "@/lib/company/actions";

const initialState: CompanyActionState = {};

type CompanyLogoFormProps = {
  logoUrl: string | null;
};

export function CompanyLogoForm({ logoUrl }: CompanyLogoFormProps) {
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadCompanyLogo,
    initialState,
  );
  const [removeState, removeAction, removePending] = useActionState(
    removeCompanyLogo,
    initialState,
  );

  const feedback = uploadState.error || uploadState.success ? uploadState : removeState;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company logo</CardTitle>
        <CardDescription>
          Shown on client PDF reports. PNG or JPEG, up to 2 MB.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {feedback.error || feedback.success ? (
          <Alert variant={feedback.error ? "destructive" : "default"}>
            <AlertDescription>{feedback.error ?? feedback.success}</AlertDescription>
          </Alert>
        ) : null}

        {logoUrl ? (
          <div className="flex items-center gap-4 rounded-xl border bg-muted/20 p-4">
            <Image
              src={logoUrl}
              alt="Company logo"
              width={64}
              height={64}
              className="size-16 rounded-lg border bg-background object-contain"
              unoptimized
            />
            <div className="space-y-2">
              <p className="text-sm font-medium">Current logo</p>
              <form action={removeAction}>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="h-8"
                  disabled={removePending}
                >
                  {removePending ? "Removing…" : "Remove logo"}
                </Button>
              </form>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No logo uploaded yet.</p>
        )}

        <form action={uploadAction} className="space-y-3">
          <Field>
            <FieldLabel htmlFor="logo">Upload logo</FieldLabel>
            <Input id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" />
          </Field>
          <Button type="submit" className="h-9" disabled={uploadPending}>
            {uploadPending ? "Uploading…" : logoUrl ? "Replace logo" : "Upload logo"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
