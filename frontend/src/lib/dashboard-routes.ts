import type { UserRole } from "@/types/app";

export type DashboardPath = "/dashboard" | "/admin" | "/business" | "/organizer" | "/scout";

/** Every role has its own dashboard; /dashboard is for customers only. */
export function dashboardPathFor(role: UserRole | undefined): DashboardPath {
  switch (role) {
    case "admin":
      return "/admin";
    case "business":
      return "/business";
    case "organizer":
      return "/organizer";
    case "scout":
      return "/scout";
    default:
      return "/dashboard";
  }
}

export const DASHBOARD_LABEL: Record<DashboardPath, string> = {
  "/dashboard": "My dashboard",
  "/admin": "Admin dashboard",
  "/business": "Business dashboard",
  "/organizer": "Organizer dashboard",
  "/scout": "Scout dashboard",
};
