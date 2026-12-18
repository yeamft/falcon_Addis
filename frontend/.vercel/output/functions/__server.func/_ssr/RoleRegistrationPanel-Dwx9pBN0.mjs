import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { BRAND, apiClient } from "./router-WmYntewz.mjs";
import { C as Calendar, aA as Store, x as CircleCheck, O as EyeOff, N as Eye, a3 as LoaderCircle, d as ArrowLeft } from "../_libs/lucide-react.mjs";
const ROLES = {
  business: {
    to: "/business-register",
    tab: "Business",
    title: "Register your business",
    icon: Store,
    orgLabel: "Business name",
    categoryLabel: "Type of business",
    categories: ["Restaurant", "Café", "Hotel", "Bar or nightlife", "Shop or market", "Attraction", "Other"]
  },
  organizer: {
    to: "/organizer-register",
    tab: "Organizer",
    title: "Become an organizer",
    icon: Calendar,
    orgLabel: "Organizer or company name",
    categoryLabel: "Type of events",
    categories: ["Music", "Comedy", "Arts & culture", "Markets & fairs", "Food & drink", "Sports", "Family", "Other"]
  }
};
const inputClass = "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";
function RoleRegistrationPanel({ role }) {
  const meta = ROLES[role];
  const Icon = meta.icon;
  const [submittedEmail, setSubmittedEmail] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false);
  const [showPassword, setShowPassword] = reactExports.useState(false);
  const [form, setForm] = reactExports.useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    category: "",
    phone: "",
    neighborhood: ""
  });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.applyForRole({
        name: form.name,
        email: form.email,
        password: form.password,
        organizationName: form.organizationName,
        requestedRole: role,
        phone: form.phone || void 0,
        neighborhood: form.neighborhood || void 0,
        notes: form.category ? `${meta.categoryLabel}: ${form.category}` : void 0
      });
      setSubmittedEmail(form.email);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your application");
    } finally {
      setLoading(false);
    }
  };
  const footer = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 space-y-3 border-t border-border pt-5 text-center text-sm", children: [
    !submittedEmail && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground", children: [
      "Have an account?",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/login", className: "font-semibold text-primary hover:underline", children: "Sign in" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Link,
      {
        to: "/",
        className: "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
          " Back to ",
          BRAND
        ]
      }
    )
  ] });
  if (submittedEmail) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full rounded-3xl border border-border bg-card p-7 text-center shadow-xl shadow-black/5 sm:p-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mx-auto h-12 w-12 text-emerald-600" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-4 font-display text-2xl font-bold tracking-tight", children: "Application sent" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-sm text-muted-foreground", children: [
        "Once it's approved, sign in with ",
        submittedEmail,
        "."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Link,
        {
          to: "/login",
          className: "mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110",
          children: "Go to sign in"
        }
      ),
      footer
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Account type", className: "grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1", children: Object.keys(ROLES).map((r) => {
      const R = ROLES[r];
      const active = r === role;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: R.to,
          "aria-current": active ? "page" : void 0,
          className: `flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition ${active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(R.icon, { className: "h-4 w-4" }),
            R.tab
          ]
        },
        r
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 flex flex-col items-center text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-6 w-6" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-4 font-display text-2xl font-bold tracking-tight", children: meta.title })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, className: "mt-6 space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-org", label: meta.orgLabel, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "reg-org",
          value: form.organizationName,
          onChange: set("organizationName"),
          required: true,
          className: inputClass
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-category", label: meta.categoryLabel, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          id: "reg-category",
          value: form.category,
          onChange: set("category"),
          required: true,
          className: inputClass,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", disabled: true, children: "Choose one" }),
            meta.categories.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: c }, c))
          ]
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-name", label: "Your name", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "reg-name",
          value: form.name,
          onChange: set("name"),
          required: true,
          autoComplete: "name",
          className: inputClass
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-phone", label: "Phone", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "reg-phone",
            type: "tel",
            value: form.phone,
            onChange: set("phone"),
            autoComplete: "tel",
            className: inputClass
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-area", label: "Area", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "reg-area",
            value: form.neighborhood,
            onChange: set("neighborhood"),
            placeholder: "e.g. Bole",
            className: inputClass
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-email", label: "Email", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "reg-email",
          type: "email",
          value: form.email,
          onChange: set("email"),
          required: true,
          autoComplete: "email",
          className: inputClass
        }
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { id: "reg-password", label: "Password", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "reg-password",
            type: showPassword ? "text" : "password",
            value: form.password,
            onChange: set("password"),
            required: true,
            minLength: 6,
            autoComplete: "new-password",
            className: `${inputClass} pr-11`
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowPassword((v) => !v),
            "aria-label": showPassword ? "Hide password" : "Show password",
            className: "absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground",
            children: showPassword ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "h-4 w-4" })
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "submit",
          disabled: loading,
          className: "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60",
          children: [
            loading && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
            loading ? "Sending…" : "Send application"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center text-xs text-muted-foreground", children: "We review every application before you can sign in." })
    ] }),
    footer
  ] });
}
function Field({ id, label, children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: id, className: "mb-1.5 block text-sm font-medium", children: label }),
    children
  ] });
}
export {
  RoleRegistrationPanel as R
};
