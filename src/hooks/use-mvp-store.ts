import { useCallback, useMemo, useState } from "react";

export interface MVPUser {
  name: string;
  neighborhood: string;
}

export interface PlaceReview {
  placeId: string;
  author: string;
  text: string;
  rating: number;
  createdAt: string;
}

export interface ScoutSubmission {
  missionTitle: string;
  neighborhood: string;
  note: string;
  createdAt: string;
}

export interface NavFeedback {
  placeId: string;
  result: "worked" | "lost";
  createdAt: string;
}

interface MVPState {
  user: MVPUser | null;
  savedPlaceIds: string[];
  recentPlaceIds: string[];
  reviews: PlaceReview[];
  scoutSubmissions: ScoutSubmission[];
  navFeedback: NavFeedback[];
  activeDiscoverChip: string;
  activeEventFilter: string;
}

const KEY = "addis-compass-mvp";

const initialState: MVPState = {
  user: null,
  savedPlaceIds: [],
  recentPlaceIds: [],
  reviews: [],
  scoutSubmissions: [],
  navFeedback: [],
  activeDiscoverChip: "All",
  activeEventFilter: "Tonight",
};

function readState(): MVPState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialState;
    return { ...initialState, ...(JSON.parse(raw) as Partial<MVPState>) };
  } catch {
    return initialState;
  }
}

export function useMvpStore() {
  const [state, setState] = useState<MVPState>(() => readState());

  const persist = useCallback((next: MVPState) => {
    setState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    }
  }, []);

  const signIn = useCallback(
    (user: MVPUser) => {
      persist({ ...state, user });
    },
    [persist, state],
  );

  const signOut = useCallback(() => {
    persist({ ...state, user: null });
  }, [persist, state]);

  const toggleSave = useCallback(
    (placeId: string) => {
      const exists = state.savedPlaceIds.includes(placeId);
      const savedPlaceIds = exists
        ? state.savedPlaceIds.filter((id) => id !== placeId)
        : [...state.savedPlaceIds, placeId];
      persist({ ...state, savedPlaceIds });
    },
    [persist, state],
  );

  const markVisited = useCallback(
    (placeId: string) => {
      const recentPlaceIds = [placeId, ...state.recentPlaceIds.filter((id) => id !== placeId)].slice(
        0,
        20,
      );
      persist({ ...state, recentPlaceIds });
    },
    [persist, state],
  );

  const addReview = useCallback(
    (review: Omit<PlaceReview, "createdAt">) => {
      persist({
        ...state,
        reviews: [{ ...review, createdAt: new Date().toISOString() }, ...state.reviews],
      });
    },
    [persist, state],
  );

  const submitScoutMission = useCallback(
    (submission: Omit<ScoutSubmission, "createdAt">) => {
      persist({
        ...state,
        scoutSubmissions: [
          { ...submission, createdAt: new Date().toISOString() },
          ...state.scoutSubmissions,
        ],
      });
    },
    [persist, state],
  );

  const submitNavFeedback = useCallback(
    (placeId: string, result: "worked" | "lost") => {
      persist({
        ...state,
        navFeedback: [{ placeId, result, createdAt: new Date().toISOString() }, ...state.navFeedback],
      });
    },
    [persist, state],
  );

  const setDiscoverChip = useCallback(
    (chip: string) => {
      persist({ ...state, activeDiscoverChip: chip });
    },
    [persist, state],
  );

  const setEventFilter = useCallback(
    (filter: string) => {
      persist({ ...state, activeEventFilter: filter });
    },
    [persist, state],
  );

  return useMemo(
    () => ({
      ...state,
      signIn,
      signOut,
      toggleSave,
      markVisited,
      addReview,
      submitScoutMission,
      submitNavFeedback,
      setDiscoverChip,
      setEventFilter,
    }),
    [
      addReview,
      markVisited,
      setDiscoverChip,
      setEventFilter,
      signIn,
      signOut,
      state,
      submitNavFeedback,
      submitScoutMission,
      toggleSave,
    ],
  );
}
