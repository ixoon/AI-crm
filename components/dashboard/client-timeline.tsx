"use client";

import {
  CalendarClock,
  Mail,
  Phone,
  StickyNote,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { TimelineEntry } from "@/lib/clients/types";
import { timelineTypeLabels } from "@/lib/clients/timeline";
import { formatDateTime } from "@/lib/format/datetime";

const iconByType = {
  call: Phone,
  visit: UserRound,
  note: StickyNote,
  appointment: CalendarClock,
  email: Mail,
} as const;

type ClientTimelineProps = {
  entries: TimelineEntry[];
};

export function ClientTimeline({ entries }: ClientTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Timeline</CardTitle>
        <CardDescription>
          Calls, visits, notes, and appointments in chronological order.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No interactions yet. Log a call, visit, or note to start the history.
          </p>
        ) : (
          <ul className="space-y-3">
            {entries.map((entry) => {
              const Icon = iconByType[entry.type];
              return (
                <li
                  key={entry.id}
                  className="flex gap-3 rounded-xl border bg-card p-4"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Icon className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{timelineTypeLabels[entry.type]}</p>
                      {entry.appointmentStatus ? (
                        <Badge variant="secondary" className="capitalize">
                          {entry.appointmentStatus}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(entry.occurred_at)}
                    </p>
                    {entry.content ? (
                      <p className="text-sm text-muted-foreground">{entry.content}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
