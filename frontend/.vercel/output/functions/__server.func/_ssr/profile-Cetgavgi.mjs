import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { N as Navigate } from "../_libs/tanstack__react-router.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { d as dashboardPathFor } from "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/sonner.mjs";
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
function ProfilePage() {
  const {
    user
  } = useAppStore();
  if (!user) return /* @__PURE__ */ jsxRuntimeExports.jsx(Navigate, { to: "/login", replace: true });
  const to = dashboardPathFor(user.role);
  const hasAccountSection = user.role === "customer" || user.role === "organizer";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Navigate, { to, hash: hasAccountSection ? "account" : void 0, replace: true });
}
export {
  ProfilePage as component
};
