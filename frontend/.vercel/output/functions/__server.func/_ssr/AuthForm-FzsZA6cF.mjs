import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { d as dashboardPathFor, D as DASHBOARD_LABEL } from "./dashboard-routes-CUIWJPi0.mjs";
import { aJ as User, aA as Store, C as Calendar, G as Compass, O as EyeOff, N as Eye, a3 as LoaderCircle } from "../_libs/lucide-react.mjs";
const inputClass = "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";
function AuthForm({
  onSuccess,
  footer
} = {}) {
  const { signInWithEmail, register } = useAppStore();
  const navigate = useNavigate();
  const [mode, setMode] = reactExports.useState("login");
  const [name, setName] = reactExports.useState("");
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [showPassword, setShowPassword] = reactExports.useState(false);
  const [loading, setLoading] = reactExports.useState(false);
  const signingIn = mode === "login";
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = signingIn ? await signInWithEmail(email, password) : await register(name, email, password);
      const target = dashboardPathFor(user.role);
      toast.success(
        !signingIn ? "Account created — welcome!" : user.role === "customer" ? `Welcome back, ${user.name.split(" ")[0]}` : `Signed in — opening your ${DASHBOARD_LABEL[target].toLowerCase()}`
      );
      if (onSuccess) onSuccess(user);
      else await navigate({ to: target });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8", children: [
    !signingIn && /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { "aria-label": "Account type", className: "mb-6 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "span",
        {
          "aria-current": "page",
          className: "flex h-9 items-center justify-center gap-1.5 rounded-lg bg-card text-sm font-semibold shadow-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(User, { className: "h-4 w-4" }),
            " Traveler"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: "/business-register",
          className: "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-muted-foreground transition hover:text-foreground",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Store, { className: "h-4 w-4" }),
            " Business"
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: "/organizer-register",
          className: "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-muted-foreground transition hover:text-foreground",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "h-4 w-4" }),
            " Organizer"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "h-6 w-6", strokeWidth: 2.25 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-4 font-display text-2xl font-bold tracking-tight", children: signingIn ? "Sign in" : "Create account" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, className: "mt-7 space-y-4", children: [
      !signingIn && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "auth-name", className: "mb-1.5 block text-sm font-medium", children: "Name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "auth-name",
            value: name,
            onChange: (e) => setName(e.target.value),
            required: true,
            autoComplete: "name",
            className: inputClass
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "auth-email", className: "mb-1.5 block text-sm font-medium", children: "Email" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "auth-email",
            type: "email",
            value: email,
            onChange: (e) => setEmail(e.target.value),
            required: true,
            autoComplete: "email",
            className: inputClass
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "auth-password", className: "mb-1.5 block text-sm font-medium", children: "Password" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "auth-password",
              type: showPassword ? "text" : "password",
              value: password,
              onChange: (e) => setPassword(e.target.value),
              required: true,
              minLength: 6,
              autoComplete: signingIn ? "current-password" : "new-password",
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
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "submit",
          disabled: loading,
          className: "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60",
          children: [
            loading && /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }),
            loading ? "Please wait…" : signingIn ? "Sign in" : "Create account"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-5 text-center text-sm text-muted-foreground", children: [
      signingIn ? "No account?" : "Have an account?",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setMode(signingIn ? "register" : "login"),
          className: "font-semibold text-primary hover:underline",
          children: signingIn ? "Create an account" : "Sign in"
        }
      )
    ] }),
    footer && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 border-t border-border pt-5 text-center", children: footer })
  ] });
}
export {
  AuthForm as A
};
