import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, CheckCircle2, Eye, EyeOff, Loader2, Store } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { BRAND } from "@/lib/brand";

type PartnerRole = "business" | "organizer";

const ROLES: Record<
  PartnerRole,
  {
    to: "/business-register" | "/organizer-register";
    tab: string;
    title: string;
    icon: typeof Store;
    orgLabel: string;
    categoryLabel: string;
    categories: string[];
  }
> = {
  business: {
    to: "/business-register",
    tab: "Business",
    title: "Register your business",
    icon: Store,
    orgLabel: "Business name",
    categoryLabel: "Type of business",
    categories: ["Restaurant", "Café", "Hotel", "Bar or nightlife", "Shop or market", "Attraction", "Other"],
  },
  organizer: {
    to: "/organizer-register",
    tab: "Organizer",
    title: "Become an organizer",
    icon: Calendar,
    orgLabel: "Organizer or company name",
    categoryLabel: "Type of events",
    categories: ["Music", "Comedy", "Arts & culture", "Markets & fairs", "Food & drink", "Sports", "Family", "Other"],
  },
};

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";

/**
 * Application form for business owners and event organizers, in the same card style as the
 * sign-in page. An admin approves the application before the account can sign in.
 */
export function RoleRegistrationPanel({ role }: { role: PartnerRole }) {
  const meta = ROLES[role];
  const Icon = meta.icon;
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    category: "",
    phone: "",
    neighborhood: "",
  });
  const set = (field: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.applyForRole({
        name: form.name,
        email: form.email,
        password: form.password,
        organizationName: form.organizationName,
        requestedRole: role,
        phone: form.phone || undefined,
        neighborhood: form.neighborhood || undefined,
        notes: form.category ? `${meta.categoryLabel}: ${form.category}` : undefined,
      });
      setSubmittedEmail(form.email);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your application");
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <div className="mt-6 space-y-3 border-t border-border pt-5 text-center text-sm">
      {!submittedEmail && (
        <p className="text-muted-foreground">
          Have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      )}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {BRAND}
      </Link>
    </div>
  );

  if (submittedEmail) {
    return (
      <div className="w-full rounded-3xl border border-border bg-card p-7 text-center shadow-xl shadow-black/5 sm:p-8">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">Application sent</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Once it's approved, sign in with {submittedEmail}.
        </p>
        <Link
          to="/login"
          className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          Go to sign in
        </Link>
        {footer}
      </div>
    );
  }

  return (
    <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8">
      {/* Business / Organizer switch */}
      <nav aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        {(Object.keys(ROLES) as PartnerRole[]).map((r) => {
          const R = ROLES[r];
          const active = r === role;
          return (
            <Link
              key={r}
              to={R.to}
              aria-current={active ? "page" : undefined}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${
                active
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <R.icon className="h-4 w-4" />
              {R.tab}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Icon className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">{meta.title}</h1>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field id="reg-org" label={meta.orgLabel}>
          <input
            id="reg-org"
            value={form.organizationName}
            onChange={set("organizationName")}
            required
            className={inputClass}
          />
        </Field>
        <Field id="reg-category" label={meta.categoryLabel}>
          <select
            id="reg-category"
            value={form.category}
            onChange={set("category")}
            required
            className={inputClass}
          >
            <option value="" disabled>
              Choose one
            </option>
            {meta.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field id="reg-name" label="Your name">
          <input
            id="reg-name"
            value={form.name}
            onChange={set("name")}
            required
            autoComplete="name"
            className={inputClass}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="reg-phone" label="Phone">
            <input
              id="reg-phone"
              type="tel"
              value={form.phone}
              onChange={set("phone")}
              autoComplete="tel"
              className={inputClass}
            />
          </Field>
          <Field id="reg-area" label="Area">
            <input
              id="reg-area"
              value={form.neighborhood}
              onChange={set("neighborhood")}
              placeholder="e.g. Bole"
              className={inputClass}
            />
          </Field>
        </div>
        <Field id="reg-email" label="Email">
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={set("email")}
            required
            autoComplete="email"
            className={inputClass}
          />
        </Field>
        <Field id="reg-password" label="Password">
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              required
              minLength={6}
              autoComplete="new-password"
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Sending…" : "Send application"}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          We review every application before you can sign in.
        </p>
      </form>

      {footer}
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
