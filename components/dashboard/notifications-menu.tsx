"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationActionState,
} from "@/lib/notifications/actions";
import type { Notification } from "@/lib/notifications/types";
import { formatDateTime } from "@/lib/format/datetime";
import { cn } from "@/lib/utils";

const initialState: NotificationActionState = {};

type NotificationsMenuProps = {
  notifications: Notification[];
  unreadCount: number;
};

function notificationHref(notification: Notification): string {
  if (notification.related_appointment_id) {
    return "/dashboard/appointments";
  }
  return "/dashboard";
}

export function NotificationsMenu({ notifications, unreadCount }: NotificationsMenuProps) {
  const [, markReadAction] = useActionState(markNotificationRead, initialState);
  const [, markAllAction, markAllPending] = useActionState(
    markAllNotificationsRead,
    initialState,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "relative inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        )}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between gap-2 px-1.5 py-1 text-xs font-medium text-muted-foreground">
          <span>Notifications</span>
          {unreadCount > 0 ? (
            <form action={markAllAction}>
              <Button
                type="submit"
                variant="ghost"
                size="xs"
                className="h-6 px-2 text-xs"
                disabled={markAllPending}
              >
                Mark all read
              </Button>
            </form>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="px-2 py-6 text-center text-sm text-muted-foreground">
            No notifications yet.
          </div>
        ) : (
          notifications.map((notification) => (
            <DropdownMenuItem
              key={notification.id}
              className="flex flex-col items-start gap-1 p-2"
              render={
                <Link
                  href={notificationHref(notification)}
                  className="block w-full"
                />
              }
            >
              <div className="flex w-full items-start justify-between gap-2">
                <span
                  className={cn(
                    "text-sm leading-snug",
                    !notification.is_read && "font-semibold",
                  )}
                >
                  {notification.title}
                </span>
                {!notification.is_read ? (
                  <form action={markReadAction}>
                    <input type="hidden" name="notificationId" value={notification.id} />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="xs"
                      className="h-6 shrink-0 px-2 text-[10px]"
                      onClick={(event) => event.stopPropagation()}
                    >
                      Read
                    </Button>
                  </form>
                ) : null}
              </div>
              {notification.body ? (
                <span className="text-xs text-muted-foreground">{notification.body}</span>
              ) : null}
              <span className="text-[10px] text-muted-foreground">
                {formatDateTime(notification.created_at)}
              </span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
