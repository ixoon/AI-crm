import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format/datetime";

export type ClientAppointmentRow = {
  id: string;
  starts_at: string;
  status: string;
  reason: string | null;
  company_comment: string | null;
  company: { name: string; slug: string } | null;
  service: { name: string } | null;
};

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "confirmed":
      return "default";
    case "pending":
      return "secondary";
    case "cancelled":
      return "destructive";
    default:
      return "outline";
  }
}

function AppointmentCard({ item }: { item: ClientAppointmentRow }) {
  return (
    <article className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="font-semibold leading-tight">{item.company?.name ?? "Business"}</p>
          <p className="text-sm text-muted-foreground">
            {item.service?.name ?? "Service"} · {formatDateTime(item.starts_at)}
          </p>
        </div>
        <Badge variant={statusVariant(item.status)} className="shrink-0 capitalize">
          {item.status}
        </Badge>
      </div>

      {item.reason ? (
        <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2 text-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Your message
          </p>
          <p className="mt-1">{item.reason}</p>
        </div>
      ) : null}

      {item.company_comment ? (
        <div className="mt-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Reply from business
          </p>
          <p className="mt-1">{item.company_comment}</p>
        </div>
      ) : item.status === "pending" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Waiting for the business to confirm or decline your request.
        </p>
      ) : null}

      {item.company?.slug ? (
        <Link
          href={`/book/${item.company.slug}`}
          className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Book again
        </Link>
      ) : null}
    </article>
  );
}

export function ClientAppointmentsSection({
  title,
  description,
  items,
  emptyMessage,
}: {
  title: string;
  description: string;
  items: ClientAppointmentRow[];
  emptyMessage?: string;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {items.length === 0 ? (
        emptyMessage ? (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : null
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <AppointmentCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}

export function normalizeAppointmentEmbed<T>(value: T | T[] | null): T | null {
  if (value == null) {
    return null;
  }
  return Array.isArray(value) ? value[0] ?? null : value;
}
