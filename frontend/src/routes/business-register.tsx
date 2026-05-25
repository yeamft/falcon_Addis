import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Store } from "lucide-react";
import { RoleRegistrationPanel } from "@/components/RoleRegistrationPanel";

export const Route = createFileRoute("/business-register")({
  component: BusinessRegisterPage,
  head: () => ({ meta: [{ title: "Business registration — TRIP" }] }),
});

function BusinessRegisterPage() {
  return (
    <main className="min-h-dvh bg-slate-100 text-slate-950">
      <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Store className="h-6 w-6" />
            </span>
            <span className="font-display text-xl font-bold">TRIP Business</span>
          </Link>
          <Link
            to="/business-login"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Business login
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:py-14">
          <section>
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
              <ArrowLeft className="h-4 w-4" />
              Back to public site
            </Link>
            <p className="mt-10 text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">
              Business Application
            </p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Register your business for dashboard access
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Submit your owner details, venue information, and contact info. Admins review the application
              before your business dashboard login is enabled.
            </p>
            <div className="mt-8 grid gap-3">
              {[
                "Submit business details",
                "Admin reviews and approves",
                "Sign in to manage listings and live status",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-semibold">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <RoleRegistrationPanel role="business" layout="full" />
        </div>
      </div>
    </main>
  );
}
