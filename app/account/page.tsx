import Link from "next/link";
import { redirect } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentProfile } from "@/lib/auth/profile";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { companyLoginPath, dashboardPath } from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login/client");
  }

  const profile = await getCurrentProfile();

  if (profile?.role === "company_owner") {
    redirect(dashboardPath);
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="flex items-center justify-between border-b bg-background px-4 py-4 md:px-8">
        <Link href="/" className="font-semibold tracking-tight">
          AI CRM
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto max-w-lg p-6">
        <Card>
          <CardHeader>
            <CardTitle>Your account</CardTitle>
            <CardDescription>
              Customer area — booking flows will be linked from each business page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Signed in as:</span>{" "}
              {profile?.full_name || user.email}
            </p>
            <p className="text-muted-foreground">
              Online booking (`/book/[slug]`) is coming in the next step.
            </p>
            <Link href={companyLoginPath} className="text-primary underline-offset-4 hover:underline">
              Business login
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
