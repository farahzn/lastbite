import type { World } from "./kitchen";
import { DEFAULT_PROFILE, makeDemoFoods } from "./domain";
import type { Food, Profile } from "./domain";
const KEY = "lastbite-demo-v2";
export type Persisted = {
  world?: World;
  signedIn?: boolean;
  setup?: { page: number; step: number };
  profile: Profile;
  foods: Food[];
  saved: number;
  streak: number;
};
export const freshProfile = (): Profile => ({
  ...DEFAULT_PROFILE,
  name: "",
  adults: 1,
  kids: [],
  diet: [],
  allergies: [],
  goals: [],
});
export function load(): Persisted {
  try {
    const raw =
      localStorage.getItem(KEY) ?? localStorage.getItem("lastbite-demo-v1");
    if (raw) {
      const state = JSON.parse(raw) as Persisted;
      if (state.profile && Array.isArray(state.foods)) {
        // Older builds stored story pages 0–5, auth 6, household 7 and celebration 8.
        if (state.signedIn === undefined) {
          const old = state.setup?.page ?? 0;
          state.signedIn = state.profile.onboarded || old >= 7;
          if (!state.profile.onboarded)
            state.setup = {
              page: old >= 7 ? 4 : old === 6 ? 3 : old >= 2 ? 2 : 0,
              step: state.setup?.step ?? 0,
            };
        }
        return state;
      }
    }
  } catch {
    /* browser storage unavailable */
  }
  return {
    profile: freshProfile(),
    signedIn: false,
    foods: makeDemoFoods(),
    saved: 0,
    streak: 0,
  };
}
export function save(value: Persisted): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* demo continues without storage */
  }
}
export function clear(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
