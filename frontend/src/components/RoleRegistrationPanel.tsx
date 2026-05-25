import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Calendar, Send, Store } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";

const roleMeta = {
  business: {
    icon: Store,
    title: "Business registration",
    description: "Apply for a verified business owner account. Admin approval is required before login.",
    organizationLabel: "Business name",
    notesPlaceholder: "Tell admins what venue you manage and why you need dashboard access.",
    loginTo: "/business-login" as const,
    detailFields: [
      { key: "detailOne", label: "Business category", placeholder: "Restaurant, cafe, hotel, market..." },
      { key: "detailTwo", label: "Business address", placeholder: "Street, landmark, mall, or area" },
      { key: "detailThree", label: "Operating hours", placeholder: "e.g. Mon-Sun, 8:00-22:00" },
    ] as const,
  },
  organizer: {
    icon: Calendar,
    title: "Event organizer registration",
    description: "Apply for an event organizer account. Admin approval is required before login.",
    organizationLabel: "Organizer or company name",
    notesPlaceholder: "Tell admins what events you organize and where they happen.",
    loginTo: "/organizer" as const,
    detailFields: [
      { key: "detailOne", label: "Event type", placeholder: "Concert, market, workshop, nightlife..." },
      { key: "detailTwo", label: "Event venue or area", placeholder: "Where do you usually host events?" },
      { key: "detailThree", label: "Event frequency", placeholder: "One-time, weekly, monthly..." },
    ] as const,
  },
};

export function RoleRegistrationPanel({
  role,
  layout = "card",
}: {
  role: "business" | "organizer";
  layout?: "card" | "full";
}) {
  const meta = roleMeta[role];
  const Icon = meta.icon;
  const fullPage = layout === "full";
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    phone: "",
    neighborhood: "Bole",
    notes: "",
    detailOne: "",
    detailTwo: "",
    detailThree: "",
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const detailNotes = meta.detailFields
        .map((field) => {
          const value = form[field.key].trim();
          return value ? `${field.label}: ${value}` : "";
        })
        .filter(Boolean);
      const notes = [form.notes.trim(), ...detailNotes].filter(Boolean).join("\n");

      await apiClient.applyForRole({
        ...form,
        requestedRole: role,
        phone: form.phone || undefined,
        neighborhood: form.neighborhood || undefined,
        notes: notes || undefined,
      });
      setSubmittedEmail(form.email);
      toast.success("Application sent for admin approval");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (submittedEmail) {
    return (
      <div className={fullPage ? "rounded-[2rem] bg-white p-8 shadow-xl ring-1 ring-slate-200 lg:p-10" : "rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200"}>
        <Icon className="h-10 w-10 text-slate-950" />
        <h2 className="mt-5 font-display text-2xl font-bold">Application pending</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {submittedEmail} is waiting for admin approval. After approval, use the same email and password
          to sign in.
        </p>
        <Link
          to={meta.loginTo}
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={
        fullPage
          ? "rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-slate-200 sm:p-8 lg:p-10"
          : "rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200"
      }
    >
      <div className={fullPage ? "flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between" : ""}>
        <div>
          <Icon className="h-10 w-10 text-slate-950" />
          <h2 className="mt-5 font-display text-2xl font-bold">{meta.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{meta.description}</p>
        </div>
        {fullPage && (
          <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm">
            <p className="font-semibold text-slate-900">Admin approval required</p>
            <p className="mt-1 text-slate-500">You can log in only after approval.</p>
          </div>
        )}
      </div>

      <div className={fullPage ? "mt-8 grid gap-4 md:grid-cols-2" : "mt-6 space-y-3"}>
        <Field label="Full name">
          <input
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            value={form.password}
            onChange={(event) => updateField("password", event.target.value)}
            minLength={6}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </Field>
        <Field label={meta.organizationLabel}>
          <input
            value={form.organizationName}
            onChange={(event) => updateField("organizationName", event.target.value)}
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </Field>
        {fullPage ? (
          <>
            <Field label="Phone">
              <input
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              />
            </Field>
            <Field label="Neighborhood">
              <input
                value={form.neighborhood}
                onChange={(event) => updateField("neighborhood", event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              />
            </Field>
          </>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Phone">
              <input
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              />
            </Field>
            <Field label="Neighborhood">
              <input
                value={form.neighborhood}
                onChange={(event) => updateField("neighborhood", event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              />
            </Field>
          </div>
        )}
        {meta.detailFields.map((field) => (
          <Field key={field.key} label={field.label}>
            <input
              value={form[field.key]}
              onChange={(event) => updateField(field.key, event.target.value)}
              placeholder={field.placeholder}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
            />
          </Field>
        ))}
        <Field label="Application notes" className={fullPage ? "md:col-span-2" : ""}>
          <textarea
            value={form.notes}
            onChange={(event) => updateField("notes", event.target.value)}
            rows={fullPage ? 6 : 4}
            placeholder={meta.notesPlaceholder}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </Field>
      </div>

      <div className={fullPage ? "mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center" : ""}>
        <button
          type="submit"
          disabled={loading}
          className={
            fullPage
              ? "inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
              : "mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          }
        >
          <Send className="h-4 w-4" />
          {loading ? "Sending..." : "Submit for admin approval"}
        </button>
        <Link
          to={meta.loginTo}
          className={fullPage ? "text-sm font-semibold text-slate-600" : "mt-4 block text-center text-sm font-semibold text-slate-600"}
        >
          Already approved? Sign in
        </Link>
      </div>
    </form>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}
