import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { initialBounties } from "@/lib/bounties";
import { AppStoreContext } from "./app-store-context";
import { ACCENT_THEME_HEX, normalizeAccentPalette } from "@/lib/accent-palette";
import {
  apiClient,
  apiTripToTrip,
  apiUserToAppUser,
  getApiToken,
  getDevicePin,
  SESSION_ENDED_EVENT,
  tripToApiInput,
  type ApiUser,
} from "@/lib/api-client";
import type {
  AccentPalette,
  AppUser,
  BountyTask,
  BusinessListing,
  CheckIn,
  DiscoverFilters,
  Language,
  NavFeedback,
  NotificationItem,
  PlaceReview,
  ReportIssue,
  ScoutSubmission,
  Theme,
  Trip,
  UserRole,
} from "@/types/app";

const KEY = "addis-compass-app-v2";

const DEMO_USER_ID = "u1";
const defaultUser = (role: UserRole = "customer"): AppUser => ({
  id: DEMO_USER_ID,
  name: role === "admin" ? "Admin User" : role === "business" ? "Business Owner" : "Abel T.",
  email: "abel@addiscompass.et",
  neighborhood: "Bole",
  role,
  bio: "Exploring Addis one landmark at a time.",
  scoutLevel: role === "scout" ? "New scout" : undefined,
  scoutPoints: 0,
  scoutAccuracy: undefined,
  telebirrPhone: undefined,
  preferences: {
    interests: ["live music", "brunch", "hidden gems"],
    dietary: ["fasting-friendly"],
    safetyPriority: "medium",
    transport: "walk",
    budgetMax: 3000,
    notifications: true,
    fastingAware: true,
  },
});

const defaultDiscover: DiscoverFilters = {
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
  viewMode: "grid",
};

function mapApiBounty(b: {
  id: string;
  title: string;
  neighborhood: string;
  reward: number;
  status: BountyTask["status"];
  claimedBy?: string;
  placeId?: string;
}): BountyTask {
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
    placeId: b.placeId,
  };
}

function mapDashboardSubmission(
  s: { id: string; bountyId: string; scoutId?: string; note: string; status: string },
  bounties: BountyTask[],
): ScoutSubmission {
  const bounty = bounties.find((b) => b.id === s.bountyId);
  return {
    id: s.id,
    bountyId: s.bountyId,
    missionTitle: bounty?.title ?? "Scout mission",
    neighborhood: bounty?.neighborhood ?? "Addis",
    note: s.note,
    status: s.status as ScoutSubmission["status"],
    reward: bounty?.reward ?? 0,
    createdAt: new Date().toISOString(),
  };
}

interface AppState {
  user: AppUser | null;
  language: Language;
  theme: Theme;
  /** True once the visitor picked a theme; until then the app stays light. */
  themeChosen?: boolean;
  accentPalette: AccentPalette;
  savedPlaceIds: string[];
  recentPlaceIds: string[];
  favoriteTripIds: string[];
  reviews: PlaceReview[];
  checkIns: CheckIn[];
  trips: Trip[];
  scoutSubmissions: ScoutSubmission[];
  navFeedback: NavFeedback[];
  bounties: BountyTask[];
  businessListings: BusinessListing[];
  reports: ReportIssue[];
  notifications: NotificationItem[];
  offlinePlaceIds: string[];
  discover: DiscoverFilters;
  activeEventFilter: string;
}

const initialState: AppState = {
  user: null,
  language: "en",
  // Light by default, whatever the device prefers; dark or "system" only when chosen.
  theme: "light",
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
      claimedAt: new Date().toISOString(),
      isOpen: true,
      crowd: "lively",
      powerStatus: "on",
      wifiStatus: "on",
      views: 1240,
      navigations: 89,
      checkIns: 34,
    },
  ],
  reports: [],
  notifications: [
    {
      id: "n1",
      title: "Rain expected at 18:00",
      body: "Consider indoor spots in Bole.",
      read: false,
      createdAt: new Date().toISOString(),
    },
  ],
  offlinePlaceIds: [],
  discover: defaultDiscover,
  activeEventFilter: "Tonight",
};

function readState(): AppState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...initialState,
      ...parsed,
      // Older saves stored "system" as the default without anyone choosing it.
      theme: parsed.theme === "system" && !parsed.themeChosen ? "light" : (parsed.theme ?? "light"),
      accentPalette: normalizeAccentPalette(parsed.accentPalette),
      discover: { ...defaultDiscover, ...parsed.discover },
      bounties: parsed.bounties?.length ? parsed.bounties : initialBounties,
    };
  } catch {
    return initialState;
  }
}

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function applyAccentPalette(accentPalette: AccentPalette) {
  if (typeof document === "undefined") return;
  if (accentPalette === "terracotta") {
    document.documentElement.removeAttribute("data-accent");
  } else {
    document.documentElement.dataset.accent = accentPalette;
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", ACCENT_THEME_HEX[accentPalette]);
}

const VIEW_DEDUPE_MS = 30 * 60_000;
const lastViewAt = new Map<string, number>();

export type Store = AppState & {
  apiSynced: boolean;
  signIn: (role?: UserRole) => Promise<void>;
  /** Resolves with the signed-in user, so callers can route by role. */
  signInWithEmail: (email: string, password: string) => Promise<AppUser>;
  /** Telegram Mini App: sign in (or sign up) with Telegram's signed launch data. */
  signInWithTelegram: (initData: string) => Promise<AppUser>;
  signInWithRole: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<AppUser>;
  signInWithPhone: (phone: string, password: string) => Promise<AppUser>;
  registerWithPhone: (
    name: string,
    phone: string,
    email: string,
    password: string,
  ) => Promise<AppUser>;
  /** Signs in on a device that set a PIN. */
  unlockWithPin: (pin: string) => Promise<AppUser>;
  /** Keeps this device's PIN, so the user can unlock again with it. */
  signOut: () => void;
  setRole: (role: UserRole) => void;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  setAccentPalette: (accent: AccentPalette) => void;
  toggleSave: (placeId: string) => void;
  markVisited: (placeId: string) => void;
  checkIn: (placeId: string, note?: string) => void;
  addReview: (review: Omit<PlaceReview, "createdAt">) => void;
  setDiscover: (patch: Partial<DiscoverFilters>) => void;
  setEventFilter: (filter: string) => void;
  createTrip: (trip: Omit<Trip, "id" | "createdAt" | "updatedAt">) => Promise<string>;
  syncFromApi: () => Promise<void>;
  updateTrip: (id: string, patch: Partial<Trip>) => Promise<void>;
  deleteTrip: (id: string) => void;
  addStopToTrip: (tripId: string, placeId: string) => Promise<void>;
  createTripFromTemplate: (
    templateId: string,
    title: string,
    placeIds: string[],
  ) => Promise<string>;
  claimBounty: (bountyId: string) => void;
  submitBounty: (submission: Omit<ScoutSubmission, "createdAt" | "status">) => void;
  submitNavFeedback: (placeId: string, result: "worked" | "lost", issue?: string) => void;
  cacheOffline: (placeId: string) => void;
  reportIssue: (placeId: string, type: string, message: string) => void;
  resolveReport: (reportId: string) => void;
  createBountyFromReport: (
    reportId: string,
    reportFallback?: Pick<ReportIssue, "placeId" | "type">,
  ) => void;
  updateBusinessListing: (placeId: string, patch: Partial<BusinessListing>) => void;
  approveBounty: (bountyId: string) => void;
  approveSubmission: (submissionId: string) => void;
  markNotificationRead: (id: string) => void;
  updatePreferences: (patch: Partial<AppUser["preferences"]>) => void;
};

/**
 * Trips saved before the API stored budgets and group settings have them only on this device;
 * keep those until the trip is saved again.
 */
function withLocalTripFields(serverTrips: Trip[], localTrips: Trip[]): Trip[] {
  const local = new Map(localTrips.map((t) => [t.id, t]));
  return serverTrips.map((t) => {
    const mine = local.get(t.id);
    return mine
      ? { ...t, budget: t.budget ?? mine.budget, costSettings: t.costSettings ?? mine.costSettings }
      : t;
  });
}

/** Ids of device trips uploaded or uploading, so overlapping syncs don't save one twice. */
const tripsBeingMoved = new Set<string>();

/** What belongs to the signed-in person: cleared when they sign out or their session ends. */
const SIGNED_OUT = {
  user: null,
  trips: [],
  savedPlaceIds: [],
  recentPlaceIds: [],
  reviews: [],
  checkIns: [],
} satisfies Partial<AppState>;

const isDeviceTrip = (trip: Trip) => trip.id.startsWith("trip-");

/**
 * Trips planned before trips needed a sign-in were kept only on this device (their ids start
 * with "trip-"). Save them to the account that just signed in, so they show in its dashboard.
 * A trip that fails to upload stays on the device and is tried again on the next sync.
 */
async function moveDeviceTripsToAccount(localTrips: Trip[], serverTrips: Trip[]) {
  const onServer = new Set(serverTrips.map((t) => t.id));
  const deviceTrips = localTrips.filter(
    (t) => isDeviceTrip(t) && !onServer.has(t.id) && !tripsBeingMoved.has(t.id),
  );
  const moved: Trip[] = [];
  const failed: Trip[] = [];
  for (const trip of deviceTrips) {
    tripsBeingMoved.add(trip.id);
    try {
      const { trip: created } = await apiClient.createTrip({
        ...tripToApiInput(trip),
        title: trip.title,
      });
      moved.push(apiTripToTrip(created));
    } catch (error) {
      console.warn("Couldn't move a trip from this device to the account", error);
      failed.push(trip);
      tripsBeingMoved.delete(trip.id);
    }
  }
  return { moved, failed };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [apiSynced, setApiSynced] = useState(false);
  // Start from the same defaults the server rendered, so hydration matches; saved state
  // (theme, signed-in user, trips…) is loaded right after, before the browser paints.
  const [state, setState] = useState<AppState>(initialState);
  useLayoutEffect(() => {
    const s = readState();
    applyTheme(s.theme);
    applyAccentPalette(normalizeAccentPalette(s.accentPalette));
    // The app is English-only for now (the language switch was removed).
    document.documentElement.lang = "en";
    document.documentElement.classList.remove("font-amharic");
    setState({ ...s, language: "en" });
  }, []);

  const update = useCallback((fn: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = fn(prev);
      if (typeof window !== "undefined") {
        localStorage.setItem(KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  /** Shows someone whose session ended as signed out; trips only on this device are kept. */
  const endSession = useCallback(
    () => update((s) => ({ ...s, ...SIGNED_OUT, trips: s.trips.filter(isDeviceTrip) })),
    [update],
  );
  useEffect(() => {
    window.addEventListener(SESSION_ENDED_EVENT, endSession);
    return () => window.removeEventListener(SESSION_ENDED_EVENT, endSession);
  }, [endSession]);

  const syncFromApi = useCallback(async () => {
    if (!getApiToken()) {
      // Still shown as signed in from an earlier visit, but without a session. (The demo user
      // never has one.)
      const saved = readState().user;
      if (saved && saved.id !== DEMO_USER_ID) endSession();
      setApiSynced(true);
      return;
    }
    try {
      const me = await apiClient.me();
      const user = apiUserToAppUser(me.user);
      let mappedBounties: BountyTask[] | undefined;
      let serverTrips: Trip[] | undefined;
      let movedTrips: Trip[] = [];
      try {
        mappedBounties = (await apiClient.getBounties()).bounties.map((b) => mapApiBounty(b));
      } catch {
        mappedBounties = undefined;
      }
      let unsavedTrips: Trip[] = [];
      try {
        serverTrips = (await apiClient.getTrips()).trips.map(apiTripToTrip);
        ({ moved: movedTrips, failed: unsavedTrips } = await moveDeviceTripsToAccount(
          readState().trips,
          serverTrips,
        ));
      } catch {
        serverTrips = undefined;
      }
      let listingsRes = { listings: [] as AppState["businessListings"] };
      let adminReports: ReportIssue[] | null = null;
      let adminSubmissions: ScoutSubmission[] | null = null;

      if (user.role === "business" || user.role === "admin") {
        listingsRes = await apiClient.getBusinessListings().catch(() => ({ listings: [] }));
      }
      if (user.role === "admin") {
        const dash = await apiClient.getAdminDashboard().catch(() => null);
        if (dash) {
          adminReports = (dash.reports as ReportIssue[]).map((r) => ({
            ...r,
            bountyCreated: r.bountyCreated ?? false,
          }));
          adminSubmissions = dash.submissions.map((sub) =>
            mapDashboardSubmission(sub, mappedBounties ?? initialState.bounties),
          );
        }
      }

      let activity: Awaited<ReturnType<typeof apiClient.getMeActivity>> | null = null;
      try {
        activity = await apiClient.getMeActivity();
      } catch {
        activity = null;
      }

      update((s) => ({
        ...s,
        user,
        bounties: mappedBounties ?? s.bounties,
        trips: serverTrips
          ? [...movedTrips, ...withLocalTripFields(serverTrips, s.trips), ...unsavedTrips]
          : s.trips,
        savedPlaceIds: activity?.savedPlaceIds ?? s.savedPlaceIds,
        recentPlaceIds: activity?.recentPlaceIds ?? s.recentPlaceIds,
        reviews: activity
          ? activity.reviews.map((r) => ({
              placeId: r.placeId,
              author: r.author,
              text: r.text,
              rating: r.rating,
              createdAt: r.createdAt,
            }))
          : s.reviews,
        checkIns: activity
          ? activity.checkIns.map((c) => ({
              placeId: c.placeId,
              note: c.note,
              createdAt: c.createdAt,
            }))
          : s.checkIns,
        businessListings: listingsRes.listings.length
          ? listingsRes.listings.map((l) => ({
              ...l,
              claimedAt: l.claimedAt ?? new Date().toISOString(),
              views: l.views ?? 0,
              navigations: l.navigations ?? 0,
              checkIns: l.checkIns ?? 0,
            }))
          : s.businessListings,
        reports: adminReports ?? s.reports,
        scoutSubmissions: adminSubmissions ?? s.scoutSubmissions,
      }));
    } catch (error) {
      console.warn("API sync failed", error);
    } finally {
      setApiSynced(true);
    }
  }, [update, endSession]);

  useEffect(() => {
    void syncFromApi();
  }, [syncFromApi]);

  /**
   * Stable across renders (pages call it from an effect), and counts a view at most once
   * per place every 30 minutes so reloads don't inflate a venue's stats.
   */
  const markVisited = useCallback(
    (placeId: string) => {
      const now = Date.now();
      const last = lastViewAt.get(placeId) ?? 0;
      if (now - last < VIEW_DEDUPE_MS) return;
      lastViewAt.set(placeId, now);
      void apiClient.trackPlace(placeId, "views");
      update((s) => ({
        ...s,
        recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(0, 30),
        businessListings: s.businessListings.map((b) =>
          b.placeId === placeId ? { ...b, views: b.views + 1 } : b,
        ),
      }));
    },
    [update],
  );

  const store = useMemo((): Store => {
    const signIn = async (role: UserRole = "customer") => {
      try {
        const apiUser = await apiClient.loginAsRole(role);
        update((s) => ({ ...s, user: apiUserToAppUser(apiUser) }));
        await syncFromApi();
      } catch {
        update((s) => ({ ...s, user: defaultUser(role) }));
      }
    };
    const finishSignIn = async (user: ApiUser) => {
      // A PIN set up by someone else on this device no longer applies.
      const device = getDevicePin();
      if (device && device.userId !== user.id) void apiClient.forgetDevicePin(device);
      const appUser = apiUserToAppUser(user);
      update((s) => ({ ...s, user: appUser }));
      await syncFromApi();
      return appUser;
    };
    const signInWithEmail = async (email: string, password: string) =>
      finishSignIn((await apiClient.login(email, password)).user);
    const signInWithPhone = async (phone: string, password: string) =>
      finishSignIn((await apiClient.loginWithPhone(phone, password)).user);
    const registerWithPhone = async (
      name: string,
      phone: string,
      email: string,
      password: string,
    ) => finishSignIn((await apiClient.registerWithPhone(name, phone, email, password)).user);
    const unlockWithPin = async (pin: string) =>
      finishSignIn((await apiClient.unlockWithPin(pin)).user);
    const signInWithTelegram = async (initData: string) => {
      const { user } = await apiClient.loginWithTelegram(initData);
      const appUser = apiUserToAppUser(user);
      update((s) => ({ ...s, user: appUser }));
      await syncFromApi();
      return appUser;
    };
    const signInWithRole = async (email: string, password: string, role: UserRole) => {
      const { user } = await apiClient.login(email, password);
      if (user.role !== role) {
        apiClient.signOut();
        const roleHint: Record<UserRole, string> = {
          admin: "admin",
          business: "business owner",
          organizer: "event organizer",
          scout: "scout",
          customer: "customer",
        };
        throw new Error(
          `This account does not have ${roleHint[role]} access. Use the correct portal email.`,
        );
      }
      update((s) => ({ ...s, user: apiUserToAppUser(user) }));
      await syncFromApi();
    };
    const register = async (name: string, email: string, password: string) =>
      finishSignIn((await apiClient.register(name, email, password)).user);
    const signOut = () => {
      apiClient.signOut();
      update((s) => ({ ...s, ...SIGNED_OUT }));
      setApiSynced(false);
    };
    const setRole = (role: UserRole) => {
      void signIn(role);
    };
    const setLanguage = (language: Language) => {
      if (typeof document !== "undefined") {
        document.documentElement.lang = language === "am" ? "am" : "en";
        document.documentElement.classList.toggle("font-amharic", language === "am");
      }
      update((s) => ({ ...s, language }));
    };
    const setTheme = (theme: Theme) => {
      applyTheme(theme);
      update((s) => ({ ...s, theme, themeChosen: true }));
    };
    const setAccentPalette = (accentPalette: AccentPalette) => {
      applyAccentPalette(accentPalette);
      update((s) => ({ ...s, accentPalette }));
    };
    const toggleSave = (placeId: string) => {
      update((s) => {
        const exists = s.savedPlaceIds.includes(placeId);
        return {
          ...s,
          savedPlaceIds: exists
            ? s.savedPlaceIds.filter((id) => id !== placeId)
            : [...s.savedPlaceIds, placeId],
        };
      });
      if (getApiToken()) {
        void apiClient
          .toggleSaved(placeId)
          .then(({ savedPlaceIds }) => update((s) => ({ ...s, savedPlaceIds })))
          .catch((error) => console.warn("Backend save toggle failed", error));
      }
    };
    const checkIn = (placeId: string, note?: string) => {
      void apiClient.trackPlace(placeId, "checkIns");
      const createdAt = new Date().toISOString();
      update((s) => ({
        ...s,
        checkIns: [{ placeId, note, createdAt }, ...s.checkIns],
        recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(0, 30),
        businessListings: s.businessListings.map((b) =>
          b.placeId === placeId ? { ...b, checkIns: b.checkIns + 1 } : b,
        ),
      }));
      if (getApiToken()) {
        void apiClient
          .addCheckIn(placeId, note)
          .then(({ checkIn: serverCheckIn }) =>
            update((s) => ({
              ...s,
              checkIns: [
                {
                  placeId: serverCheckIn.placeId,
                  note: serverCheckIn.note,
                  createdAt: serverCheckIn.createdAt,
                },
                ...s.checkIns.filter((c) => c.createdAt !== createdAt),
              ],
              recentPlaceIds: [placeId, ...s.recentPlaceIds.filter((id) => id !== placeId)].slice(
                0,
                30,
              ),
            })),
          )
          .catch((error) => console.warn("Backend check-in failed", error));
      }
    };
    const addReview = (review: Omit<PlaceReview, "createdAt">) => {
      const createdAt = new Date().toISOString();
      update((s) => ({
        ...s,
        reviews: [{ ...review, createdAt }, ...s.reviews],
      }));
      if (getApiToken()) {
        void apiClient
          .addPlaceReview({
            placeId: review.placeId,
            text: review.text,
            rating: review.rating,
            author: review.author,
          })
          .then(({ review: serverReview }) =>
            update((s) => ({
              ...s,
              reviews: [
                {
                  placeId: serverReview.placeId,
                  author: serverReview.author,
                  text: serverReview.text,
                  rating: serverReview.rating,
                  createdAt: serverReview.createdAt,
                },
                ...s.reviews.filter((r) => r.createdAt !== createdAt),
              ],
            })),
          )
          .catch((error) => console.warn("Backend review failed", error));
      }
    };
    const setDiscover = (patch: Partial<DiscoverFilters>) =>
      update((s) => ({ ...s, discover: { ...s.discover, ...patch } }));
    const setEventFilter = (filter: string) => update((s) => ({ ...s, activeEventFilter: filter }));
    const replaceTrip = (id: string, trip: Trip) =>
      update((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? trip : t)) }));

    /**
     * Trips belong to an account, so they show in its dashboard on every device: planning
     * needs a sign-in, and a failed save throws instead of keeping a copy on this device.
     */
    const createTrip = async (trip: Omit<Trip, "id" | "createdAt" | "updatedAt">) => {
      if (getApiToken()) {
        const { trip: created } = await apiClient.createTrip({
          ...tripToApiInput(trip),
          title: trip.title,
        });
        const mapped = apiTripToTrip(created);
        update((s) => ({ ...s, trips: [mapped, ...s.trips.filter((t) => t.id !== mapped.id)] }));
        return mapped.id;
      }
      throw new Error("Sign in to plan a trip");
    };
    /** Applies the change at once and rolls it back if the server refuses it. */
    const updateTrip = async (id: string, patch: Partial<Trip>) => {
      const before = readState().trips.find((t) => t.id === id);
      if (!before) return;
      replaceTrip(id, { ...before, ...patch, updatedAt: new Date().toISOString() });
      if (!getApiToken()) return;
      try {
        // Send the local-only fields too, so trips saved before the API kept them catch up.
        const { trip: updated } = await apiClient.updateTrip(
          id,
          tripToApiInput({
            budget: before.budget,
            costSettings: before.costSettings,
            templateId: before.templateId,
            ...patch,
          }),
        );
        replaceTrip(id, apiTripToTrip(updated));
      } catch (error) {
        replaceTrip(id, before);
        throw error;
      }
    };
    const deleteTrip = (id: string) => {
      void apiClient
        .deleteTrip(id)
        .catch((error) => console.warn("Backend trip delete failed", error));
      update((s) => ({ ...s, trips: s.trips.filter((t) => t.id !== id) }));
      void syncFromApi();
    };
    const addStopToTrip = async (tripId: string, placeId: string) => {
      const trip = readState().trips.find((t) => t.id === tripId);
      if (!trip || trip.stops.some((st) => st.placeId === placeId)) return;
      await updateTrip(tripId, { stops: [...trip.stops, { placeId, order: trip.stops.length }] });
    };
    const createTripFromTemplate = (templateId: string, title: string, placeIds: string[]) =>
      createTrip({
        title,
        templateId,
        stops: placeIds.map((placeId, order) => ({ placeId, order })),
      });
    const claimBounty = (bountyId: string) => {
      void apiClient
        .claimBounty(bountyId)
        .then(() => syncFromApi())
        .catch((error) => console.warn("Backend bounty claim failed; using local claim", error));
      update((s) => ({
        ...s,
        bounties: s.bounties.map((b) =>
          b.id === bountyId && b.status === "open"
            ? { ...b, status: "claimed" as const, claimedBy: s.user?.id }
            : b,
        ),
      }));
    };
    const submitBounty = (submission: Omit<ScoutSubmission, "createdAt" | "status">) => {
      void apiClient
        .submitBounty(submission.bountyId, submission.note)
        .then(() => syncFromApi())
        .catch((error) => {
          console.warn("Backend bounty submission failed; using local submission", error);
        });
      update((s) => ({
        ...s,
        scoutSubmissions: [
          { ...submission, status: "pending", createdAt: new Date().toISOString() },
          ...s.scoutSubmissions,
        ],
        bounties: s.bounties.map((b) =>
          b.id === submission.bountyId ? { ...b, status: "submitted" as const } : b,
        ),
      }));
    };
    const submitNavFeedback = (placeId: string, result: "worked" | "lost", issue?: string) => {
      void apiClient.trackPlace(placeId, "navigations");
      if (result === "lost" && getApiToken()) {
        void apiClient
          .reportPlace(placeId, "navigation", issue || "User got lost")
          .then(() => syncFromApi())
          .catch((error) => console.warn("Navigation report failed", error));
      }
      update((s) => {
        const navFeedback: NavFeedback[] = [
          { placeId, result, issue, createdAt: new Date().toISOString() },
          ...s.navFeedback,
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
              status: "open",
            },
            ...bounties,
          ];
          reports = [
            {
              id: `r-${Date.now()}`,
              placeId,
              type: "navigation",
              message: issue || "User got lost",
              createdAt: new Date().toISOString(),
              bountyCreated: true,
            },
            ...reports,
          ];
        }
        return {
          ...s,
          navFeedback,
          bounties,
          reports,
          businessListings: s.businessListings.map((b) =>
            b.placeId === placeId ? { ...b, navigations: b.navigations + 1 } : b,
          ),
        };
      });
    };
    const cacheOffline = (placeId: string) =>
      update((s) => ({
        ...s,
        offlinePlaceIds: s.offlinePlaceIds.includes(placeId)
          ? s.offlinePlaceIds
          : [...s.offlinePlaceIds, placeId],
      }));
    const reportIssue = (placeId: string, type: string, message: string) => {
      void apiClient
        .reportPlace(placeId, type, message)
        .then(() => syncFromApi())
        .catch((error) => {
          console.warn("Backend report failed; using local report", error);
        });
      update((s) => ({
        ...s,
        reports: [
          { id: `r-${Date.now()}`, placeId, type, message, createdAt: new Date().toISOString() },
          ...s.reports,
        ],
      }));
    };
    const resolveReport = (reportId: string) => {
      update((s) => ({
        ...s,
        reports: s.reports.filter((report) => report.id !== reportId),
      }));
    };
    const createBountyFromReport = (
      reportId: string,
      reportFallback?: Pick<ReportIssue, "placeId" | "type">,
    ) => {
      update((s) => {
        const report = s.reports.find((item) => item.id === reportId);
        const reportDetails = report ?? reportFallback;
        if (!reportDetails || report?.bountyCreated) return s;

        const bounty: BountyTask = {
          id: `b-report-${Date.now()}`,
          title: `Re-verify ${reportDetails.placeId}`,
          titleAm: "የተጠቆመውን ቦታ ያረጋግጡ",
          type: reportDetails.type === "navigation" ? "route" : "verification",
          neighborhood: "Addis",
          placeId: reportDetails.placeId,
          reward: 45,
          urgency: `Reported ${reportDetails.type}`,
          status: "open",
        };

        return {
          ...s,
          bounties: [bounty, ...s.bounties],
          reports: s.reports.map((item) =>
            item.id === reportId ? { ...item, bountyCreated: true } : item,
          ),
        };
      });
    };
    const updateBusinessListing = (placeId: string, patch: Partial<BusinessListing>) => {
      void apiClient
        .updateBusinessListing(placeId, patch)
        .then(() => syncFromApi())
        .catch((error) => {
          console.warn("Backend business listing update failed; using local update", error);
        });
      update((s) => ({
        ...s,
        businessListings: s.businessListings.map((b) =>
          b.placeId === placeId ? { ...b, ...patch } : b,
        ),
      }));
    };
    const approveBounty = (bountyId: string) => {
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
          bounties: s.bounties.map((b) =>
            b.id === bountyId ? { ...b, status: "approved" as const } : b,
          ),
          scoutSubmissions: s.scoutSubmissions.map((sub) =>
            sub.bountyId === bountyId ? { ...sub, status: "approved" as const } : sub,
          ),
          user:
            s.user && bounty
              ? { ...s.user, scoutPoints: (s.user.scoutPoints ?? 0) + bounty.reward }
              : s.user,
        };
      });
    };
    const approveSubmission = (submissionId: string) => {
      void apiClient
        .approveSubmission(submissionId)
        .then(() => syncFromApi())
        .catch((error) => {
          console.warn("Backend approve failed", error);
        });
      update((s) => {
        const submission = s.scoutSubmissions.find((sub) => sub.id === submissionId);
        const bountyId = submission?.bountyId;
        const bounty = bountyId ? s.bounties.find((b) => b.id === bountyId) : undefined;
        return {
          ...s,
          bounties: bountyId
            ? s.bounties.map((b) => (b.id === bountyId ? { ...b, status: "approved" as const } : b))
            : s.bounties,
          scoutSubmissions: s.scoutSubmissions.map((sub) =>
            sub.id === submissionId ? { ...sub, status: "approved" as const } : sub,
          ),
          user:
            s.user && bounty
              ? { ...s.user, scoutPoints: (s.user.scoutPoints ?? 0) + bounty.reward }
              : s.user,
        };
      });
    };
    const markNotificationRead = (id: string) =>
      update((s) => ({
        ...s,
        notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    const updatePreferences = (patch: Partial<AppUser["preferences"]>) =>
      update((s) =>
        s.user
          ? { ...s, user: { ...s.user, preferences: { ...s.user.preferences, ...patch } } }
          : s,
      );

    return {
      ...state,
      apiSynced,
      signIn,
      signInWithEmail,
      signInWithPhone,
      registerWithPhone,
      unlockWithPin,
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
      updatePreferences,
    };
  }, [state, update, syncFromApi, apiSynced, markVisited]);

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>;
}

export { useAppStore } from "./app-store-context";
