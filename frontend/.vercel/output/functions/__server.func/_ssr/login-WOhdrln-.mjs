import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { N as Navigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { A as AuthForm } from "./AuthForm-FzsZA6cF.mjs";
import { useAppStore, BRAND } from "./router-WmYntewz.mjs";
import { d as dashboardPathFor } from "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/sonner.mjs";
import { d as ArrowLeft } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
function LoginPage() {
  const {
    user
  } = useAppStore();
  if (user) return /* @__PURE__ */ jsxRuntimeExports.jsx(Navigate, { to: dashboardPathFor(user.role), replace: true });
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-md", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AuthForm, { footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
    " Back to ",
    BRAND
  ] }) }) }) });
}
export {
  LoginPage as component
};
