import {
  CalendarClockIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react";

export const dashboardNav = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Clients",
    href: "/dashboard/clients",
    icon: UsersIcon,
  },
  {
    title: "Appointments",
    href: "/dashboard/appointments",
    icon: CalendarClockIcon,
  },
  {
    title: "Services",
    href: "/dashboard/services",
    icon: WrenchIcon,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: SettingsIcon,
  },
] as const;
