import type { Place, UserRole } from "../types";

export function placeKind(category: string, kind?: Place["kind"]): Place["kind"] {
  if (kind) return kind;
  return category.toLowerCase().includes("event") ? "event" : "place";
}

export function isEventKind(category: string, kind?: Place["kind"]): boolean {
  return placeKind(category, kind) === "event";
}

export function canCreateListing(role: UserRole, category: string, kind?: Place["kind"]): boolean {
  const event = isEventKind(category, kind);
  if (role === "admin") return true;
  if (role === "organizer") return event;
  if (role === "business") return !event;
  if (role === "scout") return !event;
  return false;
}

export function canManagePlace(role: UserRole, place: Place, userId: string): boolean {
  if (role === "admin") return true;
  if (!place.ownerId) return false;
  return place.ownerId === userId;
}

export function initialStatusForRole(role: UserRole): Place["status"] {
  return role === "scout" ? "pending" : "active";
}

export function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${base || "listing"}-${Date.now().toString(36)}`;
}
