import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  badge?: string;
  wide?: boolean;
};

export function AuthShell({
  title,
  description,
  children,
  footer,
  badge,
  wide,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-svh flex-col bg-muted/20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.22_276/0.16),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.22_276/0.22),transparent_50%)]" />
      <header className="relative z-10 flex items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm text-primary-foreground shadow-sm">
            AI
          </span>
          AI CRM
        </Link>
        <ThemeToggle />
      </header>
      <main
        className={cn(
          "relative z-10 mx-auto flex w-full flex-1 flex-col justify-center px-4 pb-12 pt-4",
          wide ? "max-w-lg" : "max-w-md",
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/95 shadow-xl shadow-primary/5 backdrop-blur-sm">
          <div className="border-b border-border/60 bg-muted/30 px-6 py-5">
            {badge ? (
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-primary">
                {badge}
              </p>
            ) : null}
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="px-6 py-6">{children}</div>
        </div>
        {footer ? (
          <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
        ) : null}
      </main>
    </div>
  );
}

export const authSelectClassName =
  "flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function AuthDivider() {
  return (
    <div className="relative py-1">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t border-border/80" />
      </div>
      <div className="relative flex justify-center text-xs uppercase tracking-wide">
        <span className="bg-card px-2 text-muted-foreground">or continue with email</span>
      </div>
    </div>
  );
}
