import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";

export const Route = createFileRoute("/organizer-register")({
  component: OrganizerRegisterPage,
  head: () => ({ meta: [{ title: "Organizer registration — TRIP" }] }),
});

function OrganizerRegisterPage() {
  return (
    <main className="min-h-dvh bg-slate-100 text-slate-950">
      <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Calendar className="h-6 w-6" />
            </span>
            <span className="font-display text-xl font-bold">TRIP Organizer</span>
          </Link>
          <Link
            to="/organizer"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Organizer login
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:py-14">
          <section>
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
              <ArrowLeft className="h-4 w-4" />
              Back to public site
            </Link>
            <p className="mt-10 text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">
              Organizer Application
            </p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Register to publish and manage events
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Share your organizer details and event focus. Admins approve organizer accounts before the
              event dashboard can be used.
            </p>
            <div className="mt-8 grid gap-3">
              {[
                "Submit organizer profile",
                "Admin verifies event access",
                "Sign in to publish public events",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-semibold">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <RoleRegistrationPanel role="organizer" layout="full" />
        </div>
      </div>
    </main>
  );
}
