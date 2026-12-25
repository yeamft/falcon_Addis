import { Link } from "@tanstack/react-router";
import { Calendar, Store, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccountType = "traveler" | "business" | "organizer";

const TABS = [
  // Travelers sign up on the sign-in page; `create` opens it on the sign-up form.
  { type: "traveler", label: "Traveler", icon: User, to: "/login", search: { create: true } },
  { type: "business", label: "Business", icon: Store, to: "/business-register", search: {} },
  { type: "organizer", label: "Organizer", icon: Calendar, to: "/organizer-register", search: {} },
] as const;

/** Traveler / Business / Organizer switch, the same on every create-account page. */
export function AccountTypeTabs({ active }: { active: AccountType }) {
  return (
    <nav
      aria-label="Account type"
      className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
    >
      {TABS.map((t) => (
        <Link
          key={t.type}
          to={t.to}
          search={t.search}
          aria-current={t.type === active ? "page" : undefined}
          className={cn(
            "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition",
            t.type === active
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {/* Small phones only have room for the names. */}
          <t.icon className="hidden h-4 w-4 shrink-0 min-[420px]:block" /> {t.label}
        </Link>
      ))}
    </nav>
  );
}
