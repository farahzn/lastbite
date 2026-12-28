import { daysUntil, toISO, RECIPES } from "./domain.ts";
import type { Food, Profile, Recipe, Audience } from "./domain.ts";
export const modes = ["Normal", "Low effort", "No cooking"];
export const stages = [
  "Baby planet",
  "First sprout",
  "Small leaves",
  "Flowers",
  "Miniature trees",
  "Butterflies",
  "Thriving ecosystem",
];
export const thresholds = [0, 1, 3, 6, 10, 15, 21];
export type Entry = { name: string; bought: boolean };
export type Win = { key: string; title: string; date: string };
export const defaults = {
  list: [] as Entry[],
  wins: [] as Win[],
  sound: false,
  start: 22,
  end: 7,
  limit: 2,
};
export type World = typeof defaults;
export function record(wins: Win[], key: string, title: string) {
  return wins.some((w) => w.key === key)
    ? wins
    : [{ key, title, date: toISO(0) }, ...wins];
}
export function run(wins: Win[]) {
  const dates = new Set(wins.map((w) => w.date));
  let i = dates.has(toISO(0)) ? 0 : 1,
    n = 0;
  while (dates.has(toISO(-i++))) n++;
  return n;
}
export function quiet(w: World, h = new Date().getHours()) {
  return w.start > w.end
    ? h >= w.start || h < w.end
    : h >= w.start && h < w.end;
}
export function norm(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/^vine tomatoes( \(4\))?$/, "tomatoes")
    .replace(/^tomatoes$/, "tomato")
    .replace(/^eggs$/, "egg")
    .replace(/^potatoes$/, "potato")
    .replace(/^(greek )?yoghurt$/, "$1yogurt");
}
export const same = (a: string, b: string) => norm(a) === norm(b);
export const qty = (f: Food) =>
  f.used
    ? 0
    : (f.qty ??
      (f.id.startsWith("demo-")
        ? ((
            { egg: 6, tomato: 4, milk: 4, spinach: 2 } as Record<string, number>
          )[norm(f.name)] ?? 1)
        : 1));
export const unit = (name: string) =>
  norm(name) === "milk"
    ? "cups"
    : ["egg", "tomato", "potato"].includes(norm(name))
      ? "pcs"
      : "portions";
export const stock = (foods: Food[]) =>
  foods
    .filter((f) => qty(f) > 0 && daysUntil(f.expiry) >= 0)
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
export const find = (fs: Food[], name: string) =>
  fs.find((f) => same(f.name, name));
export const facts: Record<string, string> = {
  __proto__: null as never,
  spinach: "Spinach provides folate, which plays a role in cell division.",
  tomato: "Tomatoes provide vitamin C for normal collagen formation.",
  egg: "Eggs provide protein to help maintain muscle.",
  broccoli: "Broccoli provides vitamin C to support normal immune function.",
  milk: "Milk supplies calcium to help maintain bones.",
  "greek yogurt": "Greek yogurt provides calcium for normal bone maintenance.",
  yogurt: "Yogurt supplies calcium for normal bone maintenance.",
  cheese: "Cheese supplies protein to help maintain muscle.",
};
export function allowed(p: Profile, name: string) {
  const milk = /milk|yogurt|cream|cheese|pudding|pizza/i.test(name),
    egg = /egg|pizza|pudding/i.test(name);
  return !(
    (milk &&
      (p.allergies.includes("Milk / lactose") || p.diet.includes("Vegan"))) ||
    (egg && (p.allergies.includes("Eggs") || p.diet.includes("Vegan"))) ||
    (/pizza|pudding/i.test(name) &&
      (p.allergies.some((a) => a !== "None") ||
        p.diet.some((d) => d !== "No restrictions"))) ||
    (/yoghurt/i.test(name) &&
      (p.diet.includes("Vegan") || p.allergies.includes("Milk / lactose"))) ||
    (/cheese/i.test(name) && p.diet.includes("Low salt"))
  );
}
export const swap: Record<string, string> = {
  Cream: "Greek yogurt",
  "Greek yogurt": "Yogurt",
  Cheese: "Greek yogurt",
  Spinach: "Lettuce",
};
const simple = (
  name: string,
  uses: string[],
  time: number,
  note: string,
): Recipe => ({
  name,
  uses,
  time,
  note,
  kcal: 0,
  protein: 0,
  highlight: "Quick idea",
});
export const puzzle = simple(
  "Creamy tomato & spinach bowl",
  ["Tomatoes", "Spinach", "Cream"],
  5,
  "Wash the greens and tomatoes, chop and toss with a spoonful of dressing.",
);
const extras = [
  simple(
    "Leftover potato hash",
    ["Cooked potatoes", "Tomatoes", "Spinach"],
    10,
    "Use only appropriately chilled leftovers within storage guidance. Dice potatoes, sauté with washed tomatoes and spinach, and heat thoroughly throughout.",
  ),
  simple(
    "Creamy spinach scramble",
    ["Spinach", "Milk", "Eggs"],
    9,
    "Wash the spinach. Wilt in a pan, then stir in eggs beaten with a splash of milk. Cook until fully set.",
  ),
  puzzle,
  simple(
    "Garden salad",
    ["Spinach", "Tomatoes"],
    4,
    "Wash, chop and toss. Serve on one plate.",
  ),
  simple(
    "Tomatoes with yogurt dip",
    ["Tomatoes", "Greek yogurt"],
    3,
    "Wash and slice tomatoes. Serve with chilled yogurt.",
  ),
  simple(
    "Steamed broccoli",
    ["Broccoli"],
    8,
    "Wash, cut into florets and steam until tender.",
  ),
];
export function meals(
  fs: Food[],
  p: Profile,
  mode: number,
  a: Audience = "all",
  name?: string,
) {
  const have = stock(fs);
  const score = (r: Recipe) =>
    r.uses.reduce((s, u) => {
      const f = find(have, u);
      return (
        s +
        (f
          ? f.plan === "Later" || f.preserved
            ? 0
            : (f.plan === "Use today" ? 40 : 20) -
              Math.min(15, daysUntil(f.expiry))
          : -100)
      );
    }, 0);
  return [...RECIPES[a], ...extras]
    .filter(
      (r) =>
        (!name || r.uses.some((u) => same(u, name))) &&
        r.uses.every((u) => allowed(p, u)) &&
        !(
          p.allergies.includes("Gluten") &&
          /pasta|toast|bread|pancake/i.test(r.name)
        ) &&
        !(
          /marshmallow/i.test(r.name) &&
          p.diet.some((d) => d !== "No restrictions")
        ) &&
        (!mode || r.time <= (mode === 1 ? 10 : 5)) &&
        r.uses.some((u) => find(have, u)),
    )
    .sort((a, b) =>
      mode
        ? Number(score(b) >= 0) - Number(score(a) >= 0) || a.time - b.time
        : score(b) - score(a),
    );
}
export function deduct(fs: Food[], amounts: Record<string, number>) {
  return fs.map((f) => {
    const n = Math.min(qty(f), Math.max(0, Math.floor(amounts[f.id] || 0)));
    return n
      ? { ...f, qty: qty(f) - n, used: n === qty(f), plan: undefined }
      : f;
  });
}
