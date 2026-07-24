import { SignOutButton } from "@/components/auth/sign-out-button";
import { NotificationsMenu } from "@/components/dashboard/notifications-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { requireCompanyForOwner } from "@/lib/company/queries";
import {
  countUnreadNotifications,
  listNotificationsForCompany,
} from "@/lib/notifications/queries";

type DashboardHeaderProps = {
  title: string;
  description?: string;
};

export async function DashboardHeader({ title, description }: DashboardHeaderProps) {
  const { company } = await requireCompanyForOwner();
  const [notifications, unreadCount] = await Promise.all([
    listNotificationsForCompany(company.id, { limit: 12 }),
    countUnreadNotifications(company.id),
  ]);

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-sm font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="truncate text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <NotificationsMenu notifications={notifications} unreadCount={unreadCount} />
      <ThemeToggle />
      <SignOutButton />
    </header>
  );
}
