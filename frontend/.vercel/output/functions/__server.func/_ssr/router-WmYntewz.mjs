import { Q as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { Q as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { b as createRouter, a as createRootRouteWithContext, e as useRouter, L as Link, O as Outlet, H as HeadContent, S as Scripts, c as createFileRoute, l as lazyRouteComponent, d as useNavigate, f as useRouterState } from "../_libs/tanstack__react-router.mjs";
import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { t as toast, T as Toaster$1 } from "../_libs/sonner.mjs";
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
import "../_runtime.mjs";
import "node:stream";
import "../_libs/isbot.mjs";
const appCss = "/assets/styles-CNV02X-t.css";
const AppStoreContext = reactExports.createContext(null);
function useAppStore() {
  const ctx = reactExports.useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
const FLAG = "tg-mini-app";
const SDK = "https://telegram.org/js/telegram-web-app.js";
const TELEGRAM_BOOT_SCRIPT = `(function(){try{var h=location.hash||"";if(h.indexOf("tgWebAppData")>-1)sessionStorage.setItem("${FLAG}","1");if(sessionStorage.getItem("${FLAG}")!=="1")return;var s=document.createElement("script");s.src="${SDK}";s.async=false;document.head.appendChild(s);}catch(e){}})();`;
function isTelegramMiniApp() {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}
async function telegramWebApp(timeoutMs = 5e3) {
  if (!isTelegramMiniApp()) return null;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const app = window.Telegram?.WebApp;
    if (app) return app;
    await new Promise((r) => setTimeout(r, 50));
  }
  return null;
}
function startParamToPath(param) {
  if (!param) return null;
  const m = /^(place|event|trip)_([A-Za-z0-9_-]{1,60})$/.exec(param);
  if (m) return m[1] === "trip" ? `/trips/${m[2]}` : `/places/${m[2]}`;
  if (param === "events") return "/events";
  if (param === "places") return "/places";
  if (param === "map") return "/map";
  return null;
}
function miniAppLink(kind, id) {
  return null;
}
const START_HANDLED = "tg-start-handled";
function TelegramMiniApp() {
  const { user, signInWithTelegram, setTheme } = useAppStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const app = reactExports.useRef(null);
  const userRef = reactExports.useRef(user);
  reactExports.useEffect(() => {
    userRef.current = user;
  }, [user]);
  reactExports.useEffect(() => {
    if (!isTelegramMiniApp()) return;
    let cancelled = false;
    const onTheme = () => app.current && setTheme(app.current.colorScheme);
    void (async () => {
      const tg = await telegramWebApp();
      if (!tg || cancelled) return;
      app.current = tg;
      tg.ready();
      tg.expand();
      setTheme(tg.colorScheme);
      tg.onEvent("themeChanged", onTheme);
      if (!userRef.current && tg.initData) {
        try {
          await signInWithTelegram(tg.initData);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Couldn't sign in with Telegram");
        }
      }
      let handled = false;
      try {
        handled = sessionStorage.getItem(START_HANDLED) === "1";
        sessionStorage.setItem(START_HANDLED, "1");
      } catch {
      }
      const target = startParamToPath(tg.initDataUnsafe.start_param);
      if (!handled && target && !cancelled) void navigate({ to: target });
    })();
    return () => {
      cancelled = true;
      app.current?.offEvent("themeChanged", onTheme);
    };
  }, []);
  reactExports.useEffect(() => {
    const tg = app.current;
    if (!tg) return;
    const back = () => window.history.back();
    if (pathname === "/") {
      tg.BackButton.hide();
      return;
    }
    tg.BackButton.show();
    tg.BackButton.onClick(back);
    return () => tg.BackButton.offClick(back);
  }, [pathname, user]);
  return null;
}
const Toaster = ({ ...props }) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Toaster$1,
    {
      className: "toaster group",
      toastOptions: {
        classNames: {
          toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
        }
      },
      ...props
    }
  );
};
const initialBounties = [
  {
    id: "b1",
    title: "Photograph entrance of The Garden",
    titleAm: "የገነን መግቢያ ፎቶ",
    type: "photos",
    neighborhood: "Kazanchis",
    placeId: "garden-cafe",
    reward: 50,
    urgency: "Needs photo",
    status: "open"
  },
  {
    id: "b2",
    title: "Verify Sky Lounge route still works",
    titleAm: "የስካይ ላውንጅ መንገድ አረጋግጥ",
    type: "route",
    neighborhood: "Kazanchis",
    placeId: "sky-lounge",
    reward: 30,
    urgency: "Last verified 2w ago",
    status: "open"
  },
  {
    id: "b3",
    title: "Add checkpoint photo near Edna Mall",
    titleAm: "አጠገብ ኢድና ሞል ፎቶ",
    type: "verification",
    neighborhood: "Bole",
    placeId: "yod-abyssinia",
    reward: 40,
    urgency: "Popular route",
    status: "open"
  },
  {
    id: "b4",
    title: "Update Kaldi's menu prices",
    titleAm: "የካልዲስ ዋጋ ዝመና",
    type: "menu",
    neighborhood: "Bole",
    placeId: "kaldis-bole",
    reward: 25,
    urgency: "Menu changed",
    status: "open"
  }
];
const scoutLeaderboard = [
  { name: "Meron A.", points: 1240, accuracy: 98 },
  { name: "Yonas T.", points: 980, accuracy: 95 },
  { name: "Hanna B.", points: 870, accuracy: 92 }
];
const ACCENT_PALETTES = [
  "terracotta",
  "teal",
  "indigo",
  "ochre"
];
const ACCENT_THEME_HEX = {
  terracotta: "#d7371d",
  teal: "#1e6560",
  indigo: "#4f46b5",
  ochre: "#a67c18"
};
function normalizeAccentPalette(value) {
  if (value === "terracotta" || value === "teal" || value === "indigo" || value === "ochre") {
    return value;
  }
  return "terracotta";
}
const TOKEN_KEY = "addis-compass-api-token";
const API_BASE_URL = "http://localhost:4100/api"?.replace(/\/$/, "") ?? "http://localhost:4000/api";
class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
  status;
  code;
}
const demoCredentials = {
  admin: { email: "admin@addiscompass.et", password: "admin123" },
  business: { email: "business@addiscompass.et", password: "business123" },
  scout: { email: "scout@addiscompass.et", password: "scout123" },
  organizer: { email: "organizer@addiscompass.et", password: "organizer123" }
};
const DEMO_CUSTOMER = { email: "customer@addiscompass.et", password: "customer123" };
const DEMO_ADMIN = demoCredentials.admin;
const DEMO_BUSINESS = demoCredentials.business;
const DEMO_ORGANIZER = demoCredentials.organizer;
const DEMO_SCOUT = demoCredentials.scout;
function getApiToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
function setApiToken(token) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
async function request(path, options = {}) {
  const token = getApiToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: response.statusText }));
    if (response.status === 401 && token && body.code === "invalid_token") setApiToken(null);
    throw new ApiError(
      validationMessage(body) ?? body.message ?? "Request failed",
      response.status,
      body.code
    );
  }
  if (response.status === 204) return void 0;
  return response.json();
}
function validationMessage(body) {
  if (body.code !== "validation" || !body.issues) return null;
  const [field, messages] = Object.entries(body.issues.fieldErrors ?? {})[0] ?? [];
  if (field && messages?.[0]) return `${field}: ${messages[0]}`;
  return body.issues.formErrors?.[0] ?? null;
}
async function checkApiHealth() {
  try {
    const data = await request("/health");
    return data.ok === true;
  } catch {
    return false;
  }
}
const apiClient = {
  /** Sign in from the Telegram Mini App with the launch data Telegram signed. */
  loginWithTelegram: async (initData) => {
    const data = await request(
      "/auth/telegram",
      { method: "POST", body: JSON.stringify({ initData }) }
    );
    setApiToken(data.token);
    return data;
  },
  login: async (email, password) => {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setApiToken(data.token);
    return data;
  },
  register: async (name, email, password, neighborhood) => {
    const data = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, neighborhood })
    });
    setApiToken(data.token);
    return data;
  },
  applyForRole: (input) => request("/auth/role-applications", {
    method: "POST",
    body: JSON.stringify(input)
  }),
  me: () => request("/auth/me"),
  loginAsRole: async (role) => {
    if (role === "customer") {
      const data2 = await apiClient.login(DEMO_CUSTOMER.email, DEMO_CUSTOMER.password);
      setApiToken(data2.token);
      return data2.user;
    }
    const credentials = demoCredentials[role];
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });
    setApiToken(data.token);
    return data.user;
  },
  signOut: () => setApiToken(null),
  /** Every active place, following the API's pages (capped as a safety net). */
  getPlaces: async () => {
    const places = [];
    let cursor = null;
    for (let page = 0; page < 20; page++) {
      const query = cursor ? `?limit=500&cursor=${encodeURIComponent(cursor)}` : "?limit=500";
      const res = await request(
        `/places${query}`
      );
      places.push(...res.places);
      cursor = res.nextCursor ?? null;
      if (!cursor) break;
    }
    return { places };
  },
  /** One place with its prices and latest reviews. */
  getPlace: (id) => request(`/places/${encodeURIComponent(id)}`),
  getMyPlaces: () => request("/places/mine"),
  // ── Organizations (tenants) ──
  getMyOrganizations: () => request("/me/organizations"),
  getOrganization: (orgId) => request(`/organizations/${orgId}`),
  updateOrganization: (orgId, patch) => request(`/organizations/${orgId}`, {
    method: "PATCH",
    body: JSON.stringify(patch)
  }),
  getOrganizationMembers: (orgId) => request(`/organizations/${orgId}/members`),
  addOrganizationMember: (orgId, email, role) => request(`/organizations/${orgId}/members`, {
    method: "POST",
    body: JSON.stringify({ email, role })
  }),
  changeMemberRole: (orgId, userId, role) => request(`/organizations/${orgId}/members/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({ role })
  }),
  removeMember: (orgId, userId) => request(`/organizations/${orgId}/members/${userId}`, { method: "DELETE" }),
  getOrganizationAudit: (orgId) => request(`/organizations/${orgId}/audit`),
  createPlace: (input) => request("/places", { method: "POST", body: JSON.stringify(input) }),
  /** Admins and scouts: record that the listing was checked (and its phone, if confirmed). */
  verifyPlace: (id, phoneConfirmed) => request(`/places/${id}/verify`, {
    method: "POST",
    body: JSON.stringify({ phoneConfirmed })
  }),
  updatePlace: (id, input) => request(`/places/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  getPlacePrices: (placeId) => request(`/places/${placeId}/prices`),
  createPlacePrice: (placeId, input) => request(`/places/${placeId}/prices`, {
    method: "POST",
    body: JSON.stringify(input)
  }),
  updatePlacePrice: (placeId, priceId, input) => request(`/places/${placeId}/prices/${priceId}`, {
    method: "PATCH",
    body: JSON.stringify(input)
  }),
  deletePlacePrice: (placeId, priceId) => request(`/places/${placeId}/prices/${priceId}`, { method: "DELETE" }),
  approvePlace: (id) => request(`/admin/places/${id}/approve`, { method: "POST" }),
  getTrips: () => request(
    "/trips"
  ),
  getBounties: () => request("/scout/bounties"),
  getBusinessListings: () => request("/business/listings"),
  getAdminDashboard: () => request("/admin/dashboard"),
  getAdminOrganizations: () => request("/admin/organizations"),
  suspendOrganization: (orgId) => request(`/admin/organizations/${orgId}/suspend`, {
    method: "POST"
  }),
  unsuspendOrganization: (orgId) => request(`/admin/organizations/${orgId}/unsuspend`, {
    method: "POST"
  }),
  resolveReport: (reportId) => request(`/admin/reports/${reportId}/resolve`, { method: "POST" }),
  createReportBounty: (reportId) => request(`/admin/reports/${reportId}/bounty`, { method: "POST" }),
  claimBounty: (bountyId) => request(`/scout/bounties/${bountyId}/claim`, { method: "POST" }),
  submitBounty: (bountyId, note) => request(`/scout/bounties/${bountyId}/submit`, {
    method: "POST",
    body: JSON.stringify({ note })
  }),
  updateBusinessListing: (placeId, patch) => request(`/business/listings/${placeId}`, { method: "PATCH", body: JSON.stringify(patch) }),
  getAdminUsers: (params) => {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v !== void 0 && v !== "") query.set(k, String(v));
    return request(`/admin/users?${query}`);
  },
  changeUserRole: (userId, role) => request(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role })
  }),
  revokeUserSessions: (userId) => request(`/admin/users/${userId}/revoke-sessions`, { method: "POST" }),
  getTickets: (placeId) => request(`/places/${encodeURIComponent(placeId)}/tickets`),
  saveTickets: (placeId, ticketTypes) => request(`/places/${encodeURIComponent(placeId)}/tickets`, {
    method: "PUT",
    body: JSON.stringify({ ticketTypes })
  }),
  /** Uploads one image (JPEG, PNG or WebP, up to 5 MB) and returns its URL. */
  uploadImage: async (file) => {
    const token = getApiToken();
    const response = await fetch(`${API_BASE_URL}/uploads`, {
      method: "POST",
      headers: {
        "Content-Type": file.type,
        ...token ? { Authorization: `Bearer ${token}` } : {}
      },
      body: file
    });
    const body = await response.json().catch(() => ({ message: response.statusText }));
    if (!response.ok)
      throw new ApiError(body.message ?? "Upload failed", response.status, body.code);
    return body;
  },
  rejectPlace: (id, note) => request(`/admin/places/${encodeURIComponent(id)}/reject`, {
    method: "POST",
    body: JSON.stringify({ note: note || void 0 })
  }),
  deletePlace: (id) => request(`/admin/places/${encodeURIComponent(id)}`, { method: "DELETE" }),
  createBounty: (input) => request("/admin/bounties", {
    method: "POST",
    body: JSON.stringify(input)
  }),
  cancelBounty: (id) => request(`/admin/bounties/${id}`, { method: "DELETE" }),
  getAdminReviews: (params) => {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(params))
      if (v !== void 0 && v !== "") query.set(k, String(v));
    return request(`/admin/reviews?${query}`);
  },
  deleteReview: (id) => request(`/admin/reviews/${id}`, { method: "DELETE" }),
  rejectSubmission: (submissionId, note) => request(`/admin/submissions/${submissionId}/reject`, {
    method: "POST",
    body: JSON.stringify({ note: note || void 0 })
  }),
  approveSubmission: (submissionId) => request(`/admin/submissions/${submissionId}/approve`, { method: "POST" }),
  approveRoleApplication: (applicationId) => request(
    `/admin/role-applications/${applicationId}/approve`,
    { method: "POST" }
  ),
  rejectRoleApplication: (applicationId) => request(
    `/admin/role-applications/${applicationId}/reject`,
    { method: "POST" }
  ),
  reportPlace: (placeId, type, message) => request(`/places/${placeId}/reports`, {
    method: "POST",
    body: JSON.stringify({ type, message })
  }),
  createTrip: (title, stopPlaceIds) => request(
    "/trips",
    {
      method: "POST",
      body: JSON.stringify({ title, stopPlaceIds })
    }
  ),
  deleteTrip: (tripId) => request(`/trips/${tripId}`, { method: "DELETE" }),
  updateTrip: (tripId, input) => request(
    `/trips/${tripId}`,
    { method: "PATCH", body: JSON.stringify(input) }
  ),
  getMeActivity: () => request("/me/activity"),
  toggleSaved: (placeId) => request(`/me/saved/${placeId}/toggle`, {
    method: "POST"
  }),
  addPlaceReview: (input) => request("/me/reviews", { method: "POST", body: JSON.stringify(input) }),
  addCheckIn: (placeId, note) => request("/me/check-ins", {
    method: "POST",
    body: JSON.stringify({ placeId, note })
  }),
  trackPlace: (placeId, metric) => request(`/places/${placeId}/track`, {
    method: "POST",
    body: JSON.stringify({ metric })
  }).catch(() => null)
};
function apiUserToAppUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email ?? "",
    neighborhood: user.neighborhood ?? "Bole",
    role: user.role,
    bio: "Exploring Addis one landmark at a time.",
    scoutLevel: user.role === "scout" ? "New scout" : void 0,
    scoutPoints: 0,
    scoutAccuracy: void 0,
    telebirrPhone: void 0,
    preferences: {
      interests: ["live music", "brunch", "hidden gems"],
      dietary: ["fasting-friendly"],
      safetyPriority: "medium",
      transport: "walk",
      budgetMax: 3e3,
      notifications: true,
      fastingAware: true
    }
  };
}
function apiTripToTrip(trip) {
  const now = trip.createdAt ?? (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: trip.id,
    title: trip.title,
    stops: trip.stopPlaceIds.map((placeId, order) => ({ placeId, order })),
    createdAt: now,
    updatedAt: now
  };
}
const KEY = "addis-compass-app-v2";
const defaultUser = (role = "customer") => ({
  id: "u1",
  name: role === "admin" ? "Admin User" : role === "business" ? "Business Owner" : "Abel T.",
  email: "abel@addiscompass.et",
  neighborhood: "Bole",
  role,
  bio: "Exploring Addis one landmark at a time.",
  scoutLevel: role === "scout" ? "New scout" : void 0,
  scoutPoints: 0,
  scoutAccuracy: void 0,
  telebirrPhone: void 0,
  preferences: {
    interests: ["live music", "brunch", "hidden gems"],
    dietary: ["fasting-friendly"],
    safetyPriority: "medium",
    transport: "walk",
    budgetMax: 3e3,
    notifications: true,
    fastingAware: true
  }
});
const defaultDiscover = {
  query: "",
  chip: "All",
  quickCategory: null,
  neighborhood: null,
  priceLevel: null,
  openNow: false,
  recentlyVerified: false,
  cashOnly: false,
  vibe: null,
  goodFor: null,
  viewMode: "grid"
};
function mapApiBounty(b) {
  return {
    id: b.id,
    title: b.title,
    titleAm: b.title,
    type: "verification",
    neighborhood: b.neighborhood,
    reward: b.reward,
    urgency: "Open mission",
    status: b.status,
    claimedBy: b.claimedBy,
    placeId: b.placeId
  };
}
function mapDashboardSubmission(s, bounties) {
  const bounty = bounties.find((b) => b.id === s.bountyId);
  return {
    id: s.id,
    bountyId: s.bountyId,
    missionTitle: bounty?.title ?? "Scout mission",
    neighborhood: bounty?.neighborhood ?? "Addis",
    note: s.note,
    status: s.status,
    reward: bounty?.reward ?? 0,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
const initialState = {
  user: null,
  language: "en",
  theme: "system",
  accentPalette: "terracotta",
  savedPlaceIds: [],
  recentPlaceIds: [],
  favoriteTripIds: [],
  reviews: [],
  checkIns: [],
  trips: [],
  scoutSubmissions: [],
  navFeedback: [],
  bounties: initialBounties,
  businessListings: [
    {
      placeId: "yod-abyssinia",
      ownerId: "biz1",
      claimedAt: (/* @__PURE__ */ new Date()).toISOString(),
      isOpen: true,
      crowd: "lively",
      powerStatus: "on",
      wifiStatus: "on",
      views: 1240,
      navigations: 89,
      checkIns: 34
    }
  ],
  reports: [],
  notifications: [
    {
      id: "n1",
      title: "Rain expected at 18:00",
      body: "Consider indoor spots in Bole.",
      read: false,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  offlinePlaceIds: [],
  discover: defaultDiscover,
  activeEventFilter: "Tonight"
};
function readState() {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return {
      ...initialState,
      ...parsed,
      accentPalette: normalizeAccentPalette(parsed.accentPalette),
      discover: { ...defaultDiscover, ...parsed.discover },
      bounties: parsed.bounties?.length ? parsed.bounties : initialBounties
    };
  } catch {
    return initialState;
  }
}
function applyTheme(theme) {
  if (typeof document === "undefined") return;
  const dark = theme === "dark" || theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
}
function applyAccentPalette(accentPalette) {
  if (typeof document === "undefined") return;
  if (accentPalette === "terracotta") {
    document.documentElement.removeAttribute("data-accent");
  } else {
    document.documentElement.dataset.accent = accentPalette;
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", ACCENT_THEME_HEX[accentPalette]);
}
const VIEW_DEDUPE_MS = 30 * 6e4;
const lastViewAt = /* @__PURE__ */ new Map();
function withLocalTripFields(serverTrips, localTrips) {
  const local = new Map(localTrips.map((t) => [t.id, t]));
  return serverTrips.map((t) => {
    const mine = local.get(t.id);
    return mine ? { ...t, budget: t.budget ?? mine.budget, costSettings: t.costSettings ?? mine.costSettings } : t;
  });
}
function AppStoreProvider({ children }) {
  const [apiSynced, setApiSynced] = reactExports.useState(false);
  const [state, setState] = reactExports.useState(initialState);
  reactExports.useLayoutEffect(() => {
    const s = readState();
    applyTheme(s.theme);
    applyAccentPalette(normalizeAccentPalette(s.accentPalette));
    document.documentElement.lang = "en";
    document.documentElement.classList.remove("font-amharic");
    setState({ ...s, language: "en" });
  }, []);
  const update = reactExports.useCallback((fn) => {
    setState((prev) => {
      const next = fn(prev);
      if (typeof window !== "undefined") {
        localStorage.setItem(KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);
  const syncFromApi = reactExports.useCallback(async () => {
    if (!getApiToken()) {
      setApiSynced(true);
      return;
    }
    try {
      const me = await apiClient.me();
      const user = apiUserToAppUser(me.user);
      let mappedBounties;
      let serverTrips;
      try {
        mappedBounties = (await apiClient.getBounties()).bounties.map((b) => mapApiBounty(b));
      } catch {
        mappedBounties = void 0;
      }
      try {
        serverTrips = (await apiClient.getTrips()).trips.map(apiTripToTrip);
      } catch {
        serverTrips = void 0;
      }
      let listingsRes = { listings: [] };
      let adminReports = null;
      let adminSubmissions = null;
      if (user.role === "business" || user.role === "admin") {
        listingsRes = await apiClient.getBusinessListings().catch(() => ({ listings: [] }));
      }
      if (user.role === "admin") {
        const dash = await apiClient.getAdminDashboard().catch(() => null);
        if (dash) {
          adminReports = dash.reports.map((r) => ({
            ...r,
            bountyCreated: r.bountyCreated ?? false
          }));
          adminSubmissions = dash.submissions.map(
            (sub) => mapDashboardSubmission(sub, mappedBounties ?? initialState.bounties)
          );
        }
      }
      let activity = null;
      try {
        activity = await apiClient.getMeActivity();
      } catch {
        activity = null;
      }
      update((s) => ({
        ...s,
        user,
        bounties: mappedBounties ?? s.bounties,
        trips: serverTrips ? withLocalTripFields(serverTrips, s.trips) : s.trips,
        savedPlaceIds: activity?.savedPlaceIds ?? s.savedPlaceIds,
        recentPlaceIds: activity?.recentPlaceIds ?? s.recentPlaceIds,
        reviews: activity ? activity.reviews.map((r) => ({
          placeId: r.placeId,
          author: r.author,
          text: r.text,
          rating: r.rating,
          createdAt: r.createdAt
        })) : s.reviews,
        checkIns: activity ? activity.checkIns.map((c) => ({
          placeId: c.placeId,
          note: c.note,
          createdAt: c.createdAt
        })) : s.checkIns,
        businessListings: listingsRes.listings.length ? listingsRes.listings.map((l) => ({
          ...l,
          claimedAt: l.claimedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
          views: l.views ?? 0,
          navigations: l.navigations ?? 0,
          checkIns: l.checkIns ?? 0
        })) : s.businessListings,
        reports: adminReports ?? s.reports,
        scoutSubmissions: adminSubmissions ?? s.scoutSubmissions
      }));
    } catch (error) {
      console.warn("API sync failed", error);
    } finally {
      setApiSynced(true);
    }
  }, [update]);
  reactExports.useEffect(() => {
    void syncFromApi();
  }, [syncFromApi]);
  const markVisited = reactExports.useCallback(
    (placeId) => {
      const now = Date.now();
      const last = lastViewAt.get(placeId) ?? 0;
      if (now - last < VIEW_DEDUPE_MS) return;
      lastViewAt.set(placeId, now);
      void apiClient.trackPlace(placeId, "views");
      update((s) => ({
        ...s,
        recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(0, 30),
        businessListings: s.businessListings.map(
          (b) => b.placeId === placeId ? { ...b, views: b.views + 1 } : b
        )
      }));
    },
    [update]
  );
  const store = reactExports.useMemo(() => {
    const signIn = async (role = "customer") => {
      try {
        const apiUser = await apiClient.loginAsRole(role);
        update((s) => ({ ...s, user: apiUserToAppUser(apiUser) }));
        await syncFromApi();
      } catch {
        update((s) => ({ ...s, user: defaultUser(role) }));
      }
    };
    const signInWithEmail = async (email, password) => {
      const { user } = await apiClient.login(email, password);
      const appUser = apiUserToAppUser(user);
      update((s) => ({ ...s, user: appUser }));
      await syncFromApi();
      return appUser;
    };
    const signInWithTelegram = async (initData) => {
      const { user } = await apiClient.loginWithTelegram(initData);
      const appUser = apiUserToAppUser(user);
      update((s) => ({ ...s, user: appUser }));
      await syncFromApi();
      return appUser;
    };
    const signInWithRole = async (email, password, role) => {
      const { user } = await apiClient.login(email, password);
      if (user.role !== role) {
        apiClient.signOut();
        const roleHint = {
          admin: "admin",
          business: "business owner",
          organizer: "event organizer",
          scout: "scout",
          customer: "customer"
        };
        throw new Error(
          `This account does not have ${roleHint[role]} access. Use the correct portal email.`
        );
      }
      update((s) => ({ ...s, user: apiUserToAppUser(user) }));
      await syncFromApi();
    };
    const register = async (name, email, password) => {
      const { user } = await apiClient.register(name, email, password);
      const appUser = apiUserToAppUser(user);
      update((s) => ({ ...s, user: appUser }));
      await syncFromApi();
      return appUser;
    };
    const signOut = () => {
      apiClient.signOut();
      update((s) => ({
        ...s,
        user: null,
        trips: [],
        savedPlaceIds: [],
        recentPlaceIds: [],
        reviews: [],
        checkIns: []
      }));
      setApiSynced(false);
    };
    const setRole = (role) => {
      void signIn(role);
    };
    const setLanguage = (language) => {
      if (typeof document !== "undefined") {
        document.documentElement.lang = language === "am" ? "am" : "en";
        document.documentElement.classList.toggle("font-amharic", language === "am");
      }
      update((s) => ({ ...s, language }));
    };
    const setTheme = (theme) => {
      applyTheme(theme);
      update((s) => ({ ...s, theme }));
    };
    const setAccentPalette = (accentPalette) => {
      applyAccentPalette(accentPalette);
      update((s) => ({ ...s, accentPalette }));
    };
    const toggleSave = (placeId) => {
      update((s) => {
        const exists = s.savedPlaceIds.includes(placeId);
        return {
          ...s,
          savedPlaceIds: exists ? s.savedPlaceIds.filter((id) => id !== placeId) : [...s.savedPlaceIds, placeId]
        };
      });
      if (getApiToken()) {
        void apiClient.toggleSaved(placeId).then(({ savedPlaceIds }) => update((s) => ({ ...s, savedPlaceIds }))).catch((error) => console.warn("Backend save toggle failed", error));
      }
    };
    const checkIn = (placeId, note) => {
      void apiClient.trackPlace(placeId, "checkIns");
      const createdAt = (/* @__PURE__ */ new Date()).toISOString();
      update((s) => ({
        ...s,
        checkIns: [{ placeId, note, createdAt }, ...s.checkIns],
        recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(0, 30),
        businessListings: s.businessListings.map(
          (b) => b.placeId === placeId ? { ...b, checkIns: b.checkIns + 1 } : b
        )
      }));
      if (getApiToken()) {
        void apiClient.addCheckIn(placeId, note).then(
          ({ checkIn: serverCheckIn }) => update((s) => ({
            ...s,
            checkIns: [
              {
                placeId: serverCheckIn.placeId,
                note: serverCheckIn.note,
                createdAt: serverCheckIn.createdAt
              },
              ...s.checkIns.filter((c) => c.createdAt !== createdAt)
            ],
            recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(
              0,
              30
            )
          }))
        ).catch((error) => console.warn("Backend check-in failed", error));
      }
    };
    const addReview = (review) => {
      const createdAt = (/* @__PURE__ */ new Date()).toISOString();
      update((s) => ({
        ...s,
        reviews: [{ ...review, createdAt }, ...s.reviews]
      }));
      if (getApiToken()) {
        void apiClient.addPlaceReview({
          placeId: review.placeId,
          text: review.text,
          rating: review.rating,
          author: review.author
        }).then(
          ({ review: serverReview }) => update((s) => ({
            ...s,
            reviews: [
              {
                placeId: serverReview.placeId,
                author: serverReview.author,
                text: serverReview.text,
                rating: serverReview.rating,
                createdAt: serverReview.createdAt
              },
              ...s.reviews.filter((r) => r.createdAt !== createdAt)
            ]
          }))
        ).catch((error) => console.warn("Backend review failed", error));
      }
    };
    const setDiscover = (patch) => update((s) => ({ ...s, discover: { ...s.discover, ...patch } }));
    const setEventFilter = (filter) => update((s) => ({ ...s, activeEventFilter: filter }));
    const createTrip = async (trip) => {
      const stopIds = trip.stops.map((stop) => stop.placeId);
      if (getApiToken()) {
        try {
          const { trip: created } = await apiClient.createTrip(trip.title, stopIds);
          const mapped = {
            ...apiTripToTrip(created),
            budget: trip.budget,
            costSettings: trip.costSettings
          };
          update((s) => ({ ...s, trips: [mapped, ...s.trips.filter((t) => t.id !== mapped.id)] }));
          return mapped.id;
        } catch (error) {
          console.warn("Backend trip creation failed; using local trip", error);
        }
      }
      const id = `trip-${Date.now()}`;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      update((s) => ({
        ...s,
        trips: [{ ...trip, id, createdAt: now, updatedAt: now }, ...s.trips]
      }));
      return id;
    };
    const updateTrip = (id, patch) => {
      update((s) => ({
        ...s,
        trips: s.trips.map(
          (t) => t.id === id ? { ...t, ...patch, updatedAt: (/* @__PURE__ */ new Date()).toISOString() } : t
        )
      }));
      if (getApiToken() && (patch.title !== void 0 || patch.stops !== void 0)) {
        const trip = readState().trips.find((t) => t.id === id);
        const merged = trip ? { ...trip, ...patch } : null;
        if (merged) {
          void apiClient.updateTrip(id, {
            title: patch.title ?? merged.title,
            stopPlaceIds: patch.stops !== void 0 ? patch.stops.map((stop) => stop.placeId) : merged.stops.map((stop) => stop.placeId)
          }).then(({ trip: updated }) => {
            const mapped = apiTripToTrip(updated);
            update((s) => ({
              ...s,
              trips: s.trips.map(
                (t) => t.id === id ? withLocalTripFields([mapped], [t])[0] : t
              )
            }));
          }).catch((error) => console.warn("Backend trip update failed", error));
        }
      }
    };
    const deleteTrip = (id) => {
      void apiClient.deleteTrip(id).catch((error) => console.warn("Backend trip delete failed", error));
      update((s) => ({ ...s, trips: s.trips.filter((t) => t.id !== id) }));
      void syncFromApi();
    };
    const addStopToTrip = (tripId, placeId) => {
      let nextStops;
      update((s) => ({
        ...s,
        trips: s.trips.map((t) => {
          if (t.id !== tripId || t.stops.some((st) => st.placeId === placeId)) return t;
          nextStops = [...t.stops, { placeId, order: t.stops.length }];
          return {
            ...t,
            stops: nextStops,
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          };
        })
      }));
      if (getApiToken() && nextStops) {
        void apiClient.updateTrip(tripId, { stopPlaceIds: nextStops.map((stop) => stop.placeId) }).then(({ trip: updated }) => {
          const mapped = apiTripToTrip(updated);
          update((s) => ({
            ...s,
            trips: s.trips.map((t) => t.id === tripId ? mapped : t)
          }));
        }).catch((error) => console.warn("Backend trip stop add failed", error));
      }
    };
    const createTripFromTemplate = (templateId, title, placeIds) => createTrip({
      title,
      templateId,
      stops: placeIds.map((placeId, order) => ({ placeId, order }))
    });
    const claimBounty = (bountyId) => {
      void apiClient.claimBounty(bountyId).then(() => syncFromApi()).catch((error) => console.warn("Backend bounty claim failed; using local claim", error));
      update((s) => ({
        ...s,
        bounties: s.bounties.map(
          (b) => b.id === bountyId && b.status === "open" ? { ...b, status: "claimed", claimedBy: s.user?.id } : b
        )
      }));
    };
    const submitBounty = (submission) => {
      void apiClient.submitBounty(submission.bountyId, submission.note).then(() => syncFromApi()).catch((error) => {
        console.warn("Backend bounty submission failed; using local submission", error);
      });
      update((s) => ({
        ...s,
        scoutSubmissions: [
          { ...submission, status: "pending", createdAt: (/* @__PURE__ */ new Date()).toISOString() },
          ...s.scoutSubmissions
        ],
        bounties: s.bounties.map(
          (b) => b.id === submission.bountyId ? { ...b, status: "submitted" } : b
        )
      }));
    };
    const submitNavFeedback = (placeId, result, issue) => {
      void apiClient.trackPlace(placeId, "navigations");
      if (result === "lost" && getApiToken()) {
        void apiClient.reportPlace(placeId, "navigation", issue || "User got lost").then(() => syncFromApi()).catch((error) => console.warn("Navigation report failed", error));
      }
      update((s) => {
        const navFeedback = [
          { placeId, result, issue, createdAt: (/* @__PURE__ */ new Date()).toISOString() },
          ...s.navFeedback
        ];
        let bounties = s.bounties;
        let reports = s.reports;
        if (result === "lost") {
          bounties = [
            {
              id: `b-auto-${Date.now()}`,
              title: `Re-verify route to ${placeId}`,
              titleAm: "መንገድ እንደገና ያረጋግጡ",
              type: "route",
              neighborhood: "Addis",
              placeId,
              reward: 35,
              urgency: "Navigation issue reported",
              status: "open"
            },
            ...bounties
          ];
          reports = [
            {
              id: `r-${Date.now()}`,
              placeId,
              type: "navigation",
              message: issue || "User got lost",
              createdAt: (/* @__PURE__ */ new Date()).toISOString(),
              bountyCreated: true
            },
            ...reports
          ];
        }
        return {
          ...s,
          navFeedback,
          bounties,
          reports,
          businessListings: s.businessListings.map(
            (b) => b.placeId === placeId ? { ...b, navigations: b.navigations + 1 } : b
          )
        };
      });
    };
    const cacheOffline = (placeId) => update((s) => ({
      ...s,
      offlinePlaceIds: s.offlinePlaceIds.includes(placeId) ? s.offlinePlaceIds : [...s.offlinePlaceIds, placeId]
    }));
    const reportIssue = (placeId, type, message) => {
      void apiClient.reportPlace(placeId, type, message).then(() => syncFromApi()).catch((error) => {
        console.warn("Backend report failed; using local report", error);
      });
      update((s) => ({
        ...s,
        reports: [
          { id: `r-${Date.now()}`, placeId, type, message, createdAt: (/* @__PURE__ */ new Date()).toISOString() },
          ...s.reports
        ]
      }));
    };
    const resolveReport = (reportId) => {
      update((s) => ({
        ...s,
        reports: s.reports.filter((report) => report.id !== reportId)
      }));
    };
    const createBountyFromReport = (reportId, reportFallback) => {
      update((s) => {
        const report = s.reports.find((item) => item.id === reportId);
        const reportDetails = report ?? reportFallback;
        if (!reportDetails || report?.bountyCreated) return s;
        const bounty = {
          id: `b-report-${Date.now()}`,
          title: `Re-verify ${reportDetails.placeId}`,
          titleAm: "የተጠቆመውን ቦታ ያረጋግጡ",
          type: reportDetails.type === "navigation" ? "route" : "verification",
          neighborhood: "Addis",
          placeId: reportDetails.placeId,
          reward: 45,
          urgency: `Reported ${reportDetails.type}`,
          status: "open"
        };
        return {
          ...s,
          bounties: [bounty, ...s.bounties],
          reports: s.reports.map(
            (item) => item.id === reportId ? { ...item, bountyCreated: true } : item
          )
        };
      });
    };
    const updateBusinessListing = (placeId, patch) => {
      void apiClient.updateBusinessListing(placeId, patch).then(() => syncFromApi()).catch((error) => {
        console.warn("Backend business listing update failed; using local update", error);
      });
      update((s) => ({
        ...s,
        businessListings: s.businessListings.map(
          (b) => b.placeId === placeId ? { ...b, ...patch } : b
        )
      }));
    };
    const approveBounty = (bountyId) => {
      const submission = state.scoutSubmissions.find((s) => s.bountyId === bountyId);
      if (submission?.id) {
        void apiClient.approveSubmission(submission.id).catch((error) => {
          console.warn("Backend approve failed", error);
        });
      }
      update((s) => {
        const bounty = s.bounties.find((b) => b.id === bountyId);
        return {
          ...s,
          bounties: s.bounties.map(
            (b) => b.id === bountyId ? { ...b, status: "approved" } : b
          ),
          scoutSubmissions: s.scoutSubmissions.map(
            (sub) => sub.bountyId === bountyId ? { ...sub, status: "approved" } : sub
          ),
          user: s.user && bounty ? { ...s.user, scoutPoints: (s.user.scoutPoints ?? 0) + bounty.reward } : s.user
        };
      });
    };
    const approveSubmission = (submissionId) => {
      void apiClient.approveSubmission(submissionId).then(() => syncFromApi()).catch((error) => {
        console.warn("Backend approve failed", error);
      });
      update((s) => {
        const submission = s.scoutSubmissions.find((sub) => sub.id === submissionId);
        const bountyId = submission?.bountyId;
        const bounty = bountyId ? s.bounties.find((b) => b.id === bountyId) : void 0;
        return {
          ...s,
          bounties: bountyId ? s.bounties.map((b) => b.id === bountyId ? { ...b, status: "approved" } : b) : s.bounties,
          scoutSubmissions: s.scoutSubmissions.map(
            (sub) => sub.id === submissionId ? { ...sub, status: "approved" } : sub
          ),
          user: s.user && bounty ? { ...s.user, scoutPoints: (s.user.scoutPoints ?? 0) + bounty.reward } : s.user
        };
      });
    };
    const markNotificationRead = (id) => update((s) => ({
      ...s,
      notifications: s.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
    }));
    const updatePreferences = (patch) => update(
      (s) => s.user ? { ...s, user: { ...s.user, preferences: { ...s.user.preferences, ...patch } } } : s
    );
    return {
      ...state,
      apiSynced,
      signIn,
      signInWithEmail,
      signInWithTelegram,
      signInWithRole,
      register,
      signOut,
      setRole,
      setLanguage,
      setTheme,
      setAccentPalette,
      toggleSave,
      markVisited,
      checkIn,
      addReview,
      setDiscover,
      setEventFilter,
      createTrip,
      updateTrip,
      deleteTrip,
      addStopToTrip,
      createTripFromTemplate,
      claimBounty,
      submitBounty,
      submitNavFeedback,
      cacheOffline,
      reportIssue,
      resolveReport,
      createBountyFromReport,
      updateBusinessListing,
      approveBounty,
      approveSubmission,
      syncFromApi,
      markNotificationRead,
      updatePreferences
    };
  }, [state, update, syncFromApi, apiSynced, markVisited]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AppStoreContext.Provider, { value: store, children });
}
const BRAND = "Falcon";
const am = {
  appName: BRAND,
  discover: "አግኝ",
  forYou: "ለእርስዎ",
  map: "ካርታ",
  places: "ቦታዎች",
  trips: "ጉዞዎች",
  events: "ክስተቶች",
  scout: "ስካውት",
  profile: "መገለጫ",
  settings: "ቅንብሮች",
  admin: "አስተዳዳሪ",
  business: "ንግድ",
  searchPlaceholder: "ቦሌ፣ ጃዝ፣ ብራንች ይፈልጉ…",
  whereGoing: "ወዴት ነው የሚሄዱት?",
  selam: "ሰላም",
  openNow: "አሁን ክፍት",
  save: "አስቀምጥ",
  saved: "ተቀምጧል",
  share: "አጋራ",
  guideMe: "መሪኝ ወደዚህ",
  addToTrip: "ወደ ጉዞ ጨምር",
  checkIn: "መግቢያ ምልክት",
  localWisdom: "የአካባቢ ጥበቃ",
  reviews: "ግምገማዎች",
  about: "ስለ",
  navigation: "አቅጣጫ",
  arrived: "ደርሰዋል!",
  routeWorked: "መንገዱ ሰራ",
  gotLost: "ጠፍቻለሁ",
  feelUnsafe: "ደህንነት አልተሰማኝም",
  callPlace: "ቦታውን ይደውሉ",
  emergency: "አደጋ",
  reportIssue: "ችግር ሪፖርት",
  offlineReady: "ኦፍላይን መንገድ ተቀምጧል",
  buildTrip: "ቀኔን ይገንቡ",
  tripTemplates: "የጉዞ አብነቶች",
  myTrips: "ጉዞዎቼ",
  claimBounty: "ሽልማት ይያዙ",
  submitBounty: "ማስረጃ አስረክቡ",
  leaderboard: "ደረጃ ሰንጠረዥ",
  telebirr: "ቴሌብር ክፍያ",
  signIn: "ግባ",
  signOut: "ውጣ",
  language: "ቋንቋ",
  theme: "ገጽታ",
  dark: "ጨለማ",
  light: "ብርሃን",
  roles: {
    customer: "ደንበኛ",
    scout: "ስካውት",
    business: "ንግድ",
    organizer: "አዝራያ",
    admin: "አስተዳዳሪ"
  },
  filters: {
    all: "ሁሉ",
    restaurants: "ሬስቶራንቶች",
    cafes: "ካፌዎች",
    events: "ክስተቶች",
    hiddenGems: "የተደበቁ",
    price: "ዋጋ",
    cashOnly: "ጥሬ ገንዘብ",
    verified: "በቅርብ የተረጋገጠ",
    vibe: "አየር"
  },
  noResults: "ምንም አልተገኘም።",
  w3w: "ዋት3ዎርድስ",
  distance: "ወደ ቀጣይ ነጥብ",
  forYouSubtitle: "ለጣዕምዎ እና ለሰዓት ተስማምቷል",
  mapExplorer: "የካርታ አሳሽ",
  tripAdvisor: "ጉዞዎች",
  businessDashboard: "የንግድ ዳሽቦርድ",
  adminDashboard: "የአስተዳዳሪ ዳሽቦርድ",
  tagline: "አግኝ · አቅጣጫ",
  langShortEn: "EN",
  langShortAm: "አማ",
  accentColor: "የቀለም ምርጫ",
  accents: {
    terracotta: "ቀይ",
    teal: "ቲል",
    indigo: "ኢንዲጎ",
    ochre: "ወርቃማ"
  }
};
const en = {
  appName: BRAND,
  discover: "Discover",
  forYou: "For You",
  map: "Map",
  places: "Places",
  trips: "Trips",
  events: "Events",
  scout: "Scout",
  profile: "You",
  settings: "Settings",
  admin: "Admin",
  business: "Business",
  searchPlaceholder: "Search Bole, jazz, brunch…",
  whereGoing: "Where are you going?",
  selam: "Selam",
  openNow: "Open now",
  save: "Save",
  saved: "Saved",
  share: "Share",
  guideMe: "Guide me there",
  addToTrip: "Add to trip",
  checkIn: "Check in",
  localWisdom: "Local wisdom",
  reviews: "Reviews",
  about: "About",
  navigation: "Navigation",
  arrived: "You made it!",
  routeWorked: "Route worked",
  gotLost: "Got lost",
  feelUnsafe: "I feel unsafe",
  callPlace: "Call place",
  emergency: "Emergency",
  reportIssue: "Report issue",
  offlineReady: "Offline route cached",
  buildTrip: "Build my day",
  tripTemplates: "Trip templates",
  myTrips: "My trips",
  claimBounty: "Claim bounty",
  submitBounty: "Submit evidence",
  leaderboard: "Leaderboard",
  telebirr: "TeleBirr payout",
  signIn: "Sign in",
  signOut: "Sign out",
  language: "Language",
  theme: "Theme",
  dark: "Dark",
  light: "Light",
  roles: {
    customer: "Customer",
    scout: "Scout",
    business: "Business",
    organizer: "Organizer",
    admin: "Admin"
  },
  filters: {
    all: "All",
    restaurants: "Restaurants",
    cafes: "Cafés",
    events: "Events",
    hiddenGems: "Hidden gems",
    price: "Price",
    cashOnly: "Cash only",
    verified: "Recently verified",
    vibe: "Vibe"
  },
  noResults: "No results match your filters.",
  w3w: "what3words",
  distance: "to next checkpoint",
  forYouSubtitle: "Personalized for your tastes and time of day",
  mapExplorer: "Map explorer",
  tripAdvisor: "Trips",
  businessDashboard: "Business dashboard",
  adminDashboard: "Admin dashboard",
  tagline: "Discover · Navigate",
  langShortEn: "EN",
  langShortAm: "አማ",
  accentColor: "Accent color",
  accents: {
    terracotta: "Ember red",
    teal: "Deep teal",
    indigo: "Indigo",
    ochre: "Ochre gold"
  }
};
function get(obj, path) {
  const parts = path.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in cur) {
      cur = cur[p];
    } else return path;
  }
  return typeof cur === "string" ? cur : path;
}
const I18nContext = reactExports.createContext(null);
function I18nProvider({ children }) {
  const { language } = useAppStore();
  const dict = language === "am" ? am : en;
  const value = reactExports.useMemo(
    () => ({
      t: (key) => get(dict, key),
      lang: language
    }),
    [dict, language]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(I18nContext.Provider, { value, children });
}
function useI18n() {
  const ctx = reactExports.useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  const store = useAppStore();
  return { ...ctx, lang: store.language, setLang: store.setLanguage };
}
function NotFoundComponent() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-7xl font-bold text-foreground", children: "404" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: "Page not found" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "The page you're looking for doesn't exist or has been moved." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: "/",
        className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        children: "Go home"
      }
    ) })
  ] }) });
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router2 = useRouter();
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: "This page didn't load" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Something went wrong on our end. You can try refreshing or head back home." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => {
            router2.invalidate();
            reset();
          },
          className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          children: "Try again"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "a",
        {
          href: "/",
          className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
          children: "Go home"
        }
      )
    ] })
  ] }) });
}
const Route$n = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#d7371d" },
      { title: BRAND },
      {
        name: "description",
        content: "Find places in Addis Ababa, see what they cost, and plan a day out that fits your budget."
      },
      { property: "og:title", content: BRAND },
      {
        property: "og:description",
        content: "Find places in Addis Ababa, see what they cost, and plan a day out that fits your budget."
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }
    ],
    // Loads Telegram's SDK only when Telegram opened the app as a Mini App.
    scripts: [{ children: TELEGRAM_BOOT_SCRIPT }]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("html", { lang: "en", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("head", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeadContent, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsxRuntimeExports.jsx(Scripts, {})
    ] })
  ] });
}
function RootComponent() {
  const { queryClient } = Route$n.useRouteContext();
  return /* @__PURE__ */ jsxRuntimeExports.jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppStoreProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(I18nProvider, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx(TelegramMiniApp, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Toaster, { position: "top-center", richColors: true, closeButton: true })
  ] }) }) });
}
const $$splitComponentImporter$m = () => import("./index-CfEiM48f.mjs");
const Route$m = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$m, "component")
});
const $$splitComponentImporter$l = () => import("./admin-Dr1TgiHf.mjs");
const Route$l = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$l, "component"),
  head: () => ({
    meta: [{
      title: `Admin — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$k = () => import("./admin-login-kv-EQKE2.mjs");
const Route$k = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$k, "component"),
  head: () => ({
    meta: [{
      title: `Admin login — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$j = () => import("./business-DRG-AAOp.mjs");
const Route$j = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$j, "component"),
  head: () => ({
    meta: [{
      title: `Business — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$i = () => import("./business-login-Pj3OO_m9.mjs");
const Route$i = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$i, "component")
});
const $$splitComponentImporter$h = () => import("./business-register-BqwIeKDh.mjs");
const Route$h = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$h, "component"),
  head: () => ({
    meta: [{
      title: `Business registration — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$g = () => import("./dashboard-p1nlhmW6.mjs");
const Route$g = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$g, "component"),
  head: () => ({
    meta: [{
      title: `My dashboard — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$f = () => import("./events-Colzd-ZT.mjs");
const Route$f = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$f, "component"),
  head: () => ({
    meta: [{
      title: `Events in Addis Ababa — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$e = () => import("./for-you-esA4I-cJ.mjs");
const Route$e = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$e, "component")
});
const $$splitComponentImporter$d = () => import("./login-WOhdrln-.mjs");
const Route$d = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$d, "component"),
  head: () => ({
    meta: [{
      title: `Sign in — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$c = () => import("./map-BZsZ0dEi.mjs");
const Route$c = createFileRoute()({
  validateSearch: (search) => typeof search.to === "string" && search.to ? {
    to: search.to
  } : {},
  component: lazyRouteComponent($$splitComponentImporter$c, "component")
});
const $$splitComponentImporter$b = () => import("./organizer-B3vtTfI6.mjs");
const Route$b = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$b, "component"),
  head: () => ({
    meta: [{
      title: `Organizer dashboard — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$a = () => import("./organizer-register-D1QY4sik.mjs");
const Route$a = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$a, "component"),
  head: () => ({
    meta: [{
      title: `Organizer registration — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$9 = () => import("./places-cWZpG47t.mjs");
const Route$9 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
const $$splitComponentImporter$8 = () => import("./profile-Cetgavgi.mjs");
const Route$8 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$8, "component"),
  head: () => ({
    meta: [{
      title: `Your account — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$7 = () => import("./scout-Cnl-3x3a.mjs");
const Route$7 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
const $$splitComponentImporter$6 = () => import("./settings-RwVhG_-B.mjs");
const Route$6 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
const $$splitComponentImporter$5 = () => import("./trips-D8m-Dl-f.mjs");
const Route$5 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./places.index-DhdiuQBY.mjs");
const Route$4 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$4, "component"),
  head: () => ({
    meta: [{
      title: `Places — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$3 = () => import("./places._id-DcccHPiP.mjs");
const Route$3 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./trips.index-BPLNCCLB.mjs");
const Route$2 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$2, "component"),
  head: () => ({
    meta: [{
      title: `Trips — ${BRAND}`
    }]
  })
});
const $$splitComponentImporter$1 = () => import("./trips._id-oCptljgR.mjs");
const Route$1 = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./trips.build-Dk5b1rv8.mjs");
const Route = createFileRoute()({
  component: lazyRouteComponent($$splitComponentImporter, "component"),
  head: () => ({
    meta: [{
      title: `Plan a day — ${BRAND}`
    }]
  })
});
const IndexRoute = Route$m.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$n
});
const AdminRoute = Route$l.update({
  id: "/admin",
  path: "/admin",
  getParentRoute: () => Route$n
});
const AdminLoginRoute = Route$k.update({
  id: "/admin-login",
  path: "/admin-login",
  getParentRoute: () => Route$n
});
const BusinessRoute = Route$j.update({
  id: "/business",
  path: "/business",
  getParentRoute: () => Route$n
});
const BusinessLoginRoute = Route$i.update({
  id: "/business-login",
  path: "/business-login",
  getParentRoute: () => Route$n
});
const BusinessRegisterRoute = Route$h.update({
  id: "/business-register",
  path: "/business-register",
  getParentRoute: () => Route$n
});
const DashboardRoute = Route$g.update({
  id: "/dashboard",
  path: "/dashboard",
  getParentRoute: () => Route$n
});
const EventsRoute = Route$f.update({
  id: "/events",
  path: "/events",
  getParentRoute: () => Route$n
});
const ForYouRoute = Route$e.update({
  id: "/for-you",
  path: "/for-you",
  getParentRoute: () => Route$n
});
const LoginRoute = Route$d.update({
  id: "/login",
  path: "/login",
  getParentRoute: () => Route$n
});
const MapRoute = Route$c.update({
  id: "/map",
  path: "/map",
  getParentRoute: () => Route$n
});
const OrganizerRoute = Route$b.update({
  id: "/organizer",
  path: "/organizer",
  getParentRoute: () => Route$n
});
const OrganizerRegisterRoute = Route$a.update({
  id: "/organizer-register",
  path: "/organizer-register",
  getParentRoute: () => Route$n
});
const PlacesRoute = Route$9.update({
  id: "/places",
  path: "/places",
  getParentRoute: () => Route$n
});
const ProfileRoute = Route$8.update({
  id: "/profile",
  path: "/profile",
  getParentRoute: () => Route$n
});
const ScoutRoute = Route$7.update({
  id: "/scout",
  path: "/scout",
  getParentRoute: () => Route$n
});
const SettingsRoute = Route$6.update({
  id: "/settings",
  path: "/settings",
  getParentRoute: () => Route$n
});
const TripsRoute = Route$5.update({
  id: "/trips",
  path: "/trips",
  getParentRoute: () => Route$n
});
const PlacesIndexRoute = Route$4.update({
  id: "/",
  path: "/",
  getParentRoute: () => PlacesRoute
});
const PlacesIdRoute = Route$3.update({
  id: "/$id",
  path: "/$id",
  getParentRoute: () => PlacesRoute
});
const TripsIndexRoute = Route$2.update({
  id: "/",
  path: "/",
  getParentRoute: () => TripsRoute
});
const TripsIdRoute = Route$1.update({
  id: "/$id",
  path: "/$id",
  getParentRoute: () => TripsRoute
});
const TripsBuildRoute = Route.update({
  id: "/build",
  path: "/build",
  getParentRoute: () => TripsRoute
});
const PlacesRouteChildren = {
  PlacesIdRoute,
  PlacesIndexRoute
};
const PlacesRouteWithChildren = PlacesRoute._addFileChildren(PlacesRouteChildren);
const TripsRouteChildren = {
  TripsIdRoute,
  TripsBuildRoute,
  TripsIndexRoute
};
const TripsRouteWithChildren = TripsRoute._addFileChildren(TripsRouteChildren);
const rootRouteChildren = {
  IndexRoute,
  AdminRoute,
  AdminLoginRoute,
  BusinessRoute,
  BusinessLoginRoute,
  BusinessRegisterRoute,
  DashboardRoute,
  EventsRoute,
  ForYouRoute,
  LoginRoute,
  MapRoute,
  OrganizerRoute,
  OrganizerRegisterRoute,
  PlacesRoute: PlacesRouteWithChildren,
  ProfileRoute,
  ScoutRoute,
  SettingsRoute,
  TripsRoute: TripsRouteWithChildren
};
const routeTree = Route$n._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  ACCENT_PALETTES,
  ACCENT_THEME_HEX,
  BRAND,
  DEMO_ADMIN,
  DEMO_BUSINESS,
  DEMO_ORGANIZER,
  DEMO_SCOUT,
  Route$c as Route,
  Route$3 as Route$1,
  Route$1 as Route$2,
  apiClient,
  checkApiHealth,
  getApiToken,
  miniAppLink,
  router,
  scoutLeaderboard,
  useAppStore,
  useI18n
};
