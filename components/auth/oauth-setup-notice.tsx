import { getOAuthSetupInfo } from "@/lib/auth/oauth-setup";

export function OAuthSetupNotice() {
  const info = getOAuthSetupInfo();

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
      <p className="font-medium text-foreground">Google login needs setup in Supabase</p>
      <p className="mt-1 text-muted-foreground">
        Email login works without this. To enable Google sign-in, configure the provider in your
        Supabase project once.
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs text-muted-foreground">
        <li>
          Open{" "}
          <a
            href={info.supabaseAuthProvidersUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Supabase → Authentication → Providers
          </a>{" "}
          and enable <strong className="text-foreground">Google</strong> with Client ID + Secret.
        </li>
        <li>
          In Google Cloud Console, set the authorized redirect URI to:{" "}
          <code className="break-all rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
            {info.supabaseCallbackUrl}
          </code>
        </li>
        <li>
          In Supabase → Authentication → URL Configuration, set Site URL to{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
            {info.siteUrl}
          </code>{" "}
          and add redirect URL{" "}
          <code className="break-all rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
            {info.appCallbackUrl}
          </code>
        </li>
      </ol>
    </div>
  );
}
