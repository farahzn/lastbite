import type { World } from "./kitchen";
import { DEFAULT_PROFILE, makeDemoFoods } from "./domain";
import type { Food, Profile } from "./domain";
const KEY = "lastbite-demo-v2";
export type Persisted = {
  world?: World;
  setup?: { page: number; step: number };
  profile: Profile;
  foods: Food[];
  saved: number;
  streak: number;
};
export function load(): Persisted {
  try {
    const raw =
      localStorage.getItem(KEY) ?? localStorage.getItem("lastbite-demo-v1");
    if (raw) {
      const state = JSON.parse(raw) as Persisted;
      if (state.profile && Array.isArray(state.foods)) return state;
    }
  } catch {
    /* browser storage unavailable */
  }
  return {
    profile: { ...DEFAULT_PROFILE },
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
