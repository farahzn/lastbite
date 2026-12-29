import { daysUntil, toISO, RECIPES } from "./domain.ts";
import type { Food, Profile, Recipe, Audience } from "./domain.ts";
export const modes = ["Normal", "Low effort", "No cooking"];
export const stages = [
  "Hello, world",
  "First sprout",
  "Small leaves",
  "First bloom",
  "Growing world",
  "Life arrives",
  "Thriving planet",
];
export const thresholds = [0, 1, 3, 6, 10, 15, 21];
export type Entry = { name: string; bought: boolean; quantity?: number };
export type Win = { key: string; title: string; date: string };
export const defaults = {
  list: [] as Entry[],
  wins: [] as Win[],
  sound: false,
  start: 22,
  end: 7,
  limit: 2,
  seen: "",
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
    (p.diet.includes("Low sugar") && /pudding|marshmallow/i.test(name)) ||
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
};
const simple = (
  name: string,
  uses: string[],
  time: number,
  note: string,
  cold = false,
): Recipe => ({
  name,
  uses,
  time,
  note,
  cold,
  kcal: 0,
  protein: 0,
  highlight: "Quick idea",
});
export const puzzle = simple(
  "Creamy tomato & spinach bowl",
  ["Tomatoes", "Spinach", "Cream"],
  5,
  "Wash the greens and tomatoes, chop and toss with a spoonful of dressing.",
  true,
);
const extras = [
  simple(
    "Tomato & cheese stacks",
    ["Tomatoes", "Cheese"],
    5,
    "Wash and slice the tomatoes. Layer with ready-to-eat cheese and serve chilled.",
    true,
  ),
  simple(
    "Spinach yogurt dip",
    ["Spinach", "Greek yogurt"],
    4,
    "Finely chop washed salad spinach. Stir it into chilled plain yogurt.",
    true,
  ),
  simple(
    "Tomato & egg skillet",
    ["Tomatoes", "Eggs"],
    8,
    "Soften chopped tomatoes in a pan. Stir in beaten eggs and cook until fully set.",
  ),
  simple(
    "Spinach & cheese folds",
    ["Spinach", "Cheese"],
    6,
    "Wilt washed spinach in one pan. Fold in grated cheese until melted.",
  ),
  simple(
    "Berry yogurt cup",
    ["Berries", "Greek yogurt"],
    3,
    "Rinse fresh berries and spoon them over chilled plain yogurt.",
    true,
  ),
  simple(
    "Cucumber ribbons",
    ["Cucumber", "Tomatoes"],
    4,
    "Wash both vegetables, peel cucumber ribbons and toss with chopped tomatoes.",
    true,
  ),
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
    true,
  ),
  simple(
    "Tomatoes with yogurt dip",
    ["Tomatoes", "Greek yogurt"],
    3,
    "Wash and slice tomatoes. Serve with chilled yogurt.",
    true,
  ),
  simple(
    "Steamed broccoli",
    ["Broccoli"],
    8,
    "Wash, cut into florets and steam until tender.",
  ),
];
export function storageTip(f: Food) {
  if (daysUntil(f.expiry) < 0)
    return "Check the label before use. Never eat food past a use-by date. Discard if uncertain.";
  switch (norm(f.name)) {
    case "potato":
      return "Cook potatoes before eating. Keep whole potatoes in a cool, dark, well-ventilated place. Discard green or badly sprouted ones.";
    case "egg":
      return "Keep eggs refrigerated in their carton. Cook until the whites and yolks are firm.";
    case "spinach":
    case "broccoli":
      return "Keep dry and refrigerated. Wash before use. Blanch and freeze spare greens before their use-by date.";
    case "tomato":
      return "Refrigerate cut tomatoes promptly in a covered container. Freeze ripe tomatoes for a cooked sauce.";
    case "milk":
    case "cheese":
    case "greek yogurt":
    case "yogurt":
      return "Keep refrigerated and follow the use-by date and instructions after opening.";
    case "frozen pizza":
      return "Keep frozen and cook thoroughly according to the package directions.";
    default:
      return "Check storage instructions and use-by dates. Freeze before the use-by date only if the label allows it.";
  }
}
export function recipeLabel(r: Recipe) {
  return (
    (r.kind ?? (r.treat ? "Snack" : r.cold ? "Quick bite" : "Meal")) +
    " · " +
    r.time +
    " min"
  );
}
function preparations(f: Food): Recipe[] {
  const n = qty(f),
    key = norm(f.name);
  const idea = (
    name: string,
    time: number,
    note: string,
    kind: Recipe["kind"] = "Side dish",
    extra: string[] = [],
    cold = false,
    pantry?: string,
    optional?: string,
  ): Recipe => ({
    ...simple(name, [f.name, ...extra], time, note, cold),
    kind,
    pantry,
    optional,
    source: f.id,
    portion: 1,
  });
  if (key === "potato") {
    const batch =
      n === 1
        ? [
            idea(
              "Crispy potato fries",
              30,
              "Scrub and cut into thin sticks. Toss with oil and bake at 210°C until golden and cooked through.",
              "Quick bite",
              [],
              false,
              "Cooking oil",
              "Paprika",
            ),
            idea(
              "Potato wedges",
              35,
              "Scrub, cut into wedges and roast at 210°C until tender.",
              "Side dish",
              [],
              false,
              "Cooking oil",
              "Rosemary",
            ),
            idea(
              "Pan-fried potato cubes",
              15,
              "Scrub and dice finely. Cover and pan-fry in a little oil, stirring until fully tender.",
              "Quick bite",
              [],
              false,
              "Cooking oil",
              "Chives",
            ),
          ]
        : n <= 3
          ? [
              idea(
                "Potato and egg skillet",
                25,
                "Scrub, dice and sauté the potatoes until tender. Add beaten eggs and cook until fully set.",
                "Meal",
                ["Eggs"],
                false,
                "Cooking oil",
              ),
              idea(
                "Roasted potatoes",
                35,
                "Scrub and quarter the potatoes. Toss in oil and roast at 210°C until tender.",
                "Side dish",
                [],
                false,
                "Cooking oil",
              ),
              idea(
                "Mashed potatoes",
                20,
                "Peel, cube and boil until soft. Drain and mash with a splash of the cooking water.",
                "Side dish",
                [],
                false,
                "Water",
                "Olive oil",
              ),
            ]
          : [
              idea(
                "Family potato soup",
                35,
                "Peel and dice the potatoes. Simmer in water until tender, then mash into the cooking liquid.",
                "Meal",
                [],
                false,
                "Water",
                "Black pepper and herbs",
              ),
              idea(
                "Tomato potato curry",
                40,
                "Soften chopped tomatoes with cumin and turmeric in oil. Add diced potatoes and water. Simmer until tender.",
                "Meal",
                ["Tomatoes"],
                false,
                "Oil, water, cumin and turmeric",
              ),
              idea(
                "Family tray of roast potatoes",
                45,
                "Scrub and cube the potatoes. Spread in a single layer, drizzle with oil and roast at 210°C until fully cooked.",
                "Side dish",
                [],
                false,
                "Cooking oil",
              ),
            ];
    return batch.map((r) => ({ ...r, portion: Math.min(n, 6) }));
  }
  switch (key) {
    case "spinach":
      return [
        idea(
          "Wilted spinach",
          5,
          "Wash spinach, steam with a splash of water until fully wilted and serve warm.",
        ),
      ];
    case "egg":
      return [
        idea(
          "Firm scrambled eggs",
          7,
          "Beat the eggs and stir gently in a non-stick pan until fully cooked.",
          "Quick bite",
        ),
      ];
    case "tomato":
      return [
        idea(
          "Fresh tomato slices",
          3,
          "Wash, slice and serve on a small plate.",
          "Side dish",
          [],
          true,
          undefined,
          "Fresh basil",
        ),
      ];
    case "yogurt":
    case "greek yogurt":
      return [
        idea(
          "Chilled yogurt cup",
          2,
          "Spoon chilled, ready-to-eat yogurt into a bowl.",
          "Snack",
          [],
          true,
          undefined,
          "Cinnamon",
        ),
      ];
    case "cheese":
      return [
        idea(
          "Cheese snack plate",
          3,
          "Slice ready-to-eat cheese into thin strips.",
          "Snack",
          [],
          true,
        ),
      ];
    case "milk":
      return [
        idea(
          "Warm milk",
          5,
          "Warm pasteurised milk gently, stirring often. Cool to a comfortable temperature.",
          "Quick bite",
          [],
          false,
          undefined,
          "Cinnamon",
        ),
      ];
    case "chocolate pudding":
      return [
        idea(
          "Chilled pudding cup",
          2,
          "Serve ready-to-eat pudding chilled as directed on the label.",
          "Snack",
          [],
          true,
        ),
      ];
    case "frozen pizza":
      return [
        idea(
          "Oven pizza",
          25,
          "Bake from frozen as directed on the pack. Timing varies by product. Cook thoroughly.",
          "Meal",
        ),
      ];
    default:
      return [];
  }
}
export function meals(
  fs: Food[],
  p: Profile,
  mode: number,
  a: Audience = "all",
  name?: string,
  selectedId?: string,
) {
  const have = stock(fs);
  if (
    name &&
    !have.some(
      (f) => same(f.name, name) && (!selectedId || f.id === selectedId),
    )
  )
    return [];
  const prep = have
    .filter((f, i) =>
      name
        ? selectedId
          ? selectedId === f.id
          : same(f.name, name)
        : have.findIndex((x) => same(x.name, f.name)) === i,
    )
    .flatMap(preparations);
  const complete = (r: Recipe) => r.uses.every((u) => find(have, u));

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
  const eligible = [...RECIPES[a], ...extras, ...prep].filter(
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
      (mode !== 2 || r.cold) &&
      r.uses.some((u) => find(have, u)),
  );
  const exact = eligible.filter((r) => r.time <= 10);
  const options =
    mode !== 1 ? eligible : exact.some(complete) ? exact : eligible;
  const ranked = options.sort((a, b) => {
    const availability = Number(complete(b)) - Number(complete(a));
    if (availability) return availability;
    if (mode === 1)
      return Number(!!a.cold) - Number(!!b.cold) || a.time - b.time;
    if (name && norm(name) === "potato")
      return Number(!!b.source) - Number(!!a.source);
    if (mode === 2) return a.time - b.time;
    return score(b) - score(a);
  });
  // When nothing quick can be made, show the nearest feasible time.
  if (mode === 1 && ranked[0]?.time > 10)
    return ranked.filter(
      (r) => r.time === ranked[0].time && complete(r) === complete(ranked[0]),
    );
  return ranked;
}
export function deduct(fs: Food[], amounts: Record<string, number>) {
  return fs.map((f) => {
    const n = Math.min(qty(f), Math.max(0, Math.floor(amounts[f.id] || 0)));
    return n
      ? { ...f, qty: qty(f) - n, used: n === qty(f), plan: undefined }
      : f;
  });
}
export function amount(name: string, n: number, withName = true) {
  const key = norm(name);
  if (["tomato", "egg", "potato"].includes(key))
    return n + " " + key + (n === 1 ? "" : key === "egg" ? "s" : "es");
  const measure = key === "milk" ? "cup" : "portion";
  return (
    n +
    " " +
    measure +
    (n === 1 ? "" : "s") +
    (withName ? " of " + name.toLowerCase() : "")
  );
}
export function dateHint(f: Food) {
  const d = daysUntil(f.expiry);
  return d < 0
    ? "Past date"
    : d === 0
      ? "Label date today"
      : d === 1
        ? "Label date tomorrow"
        : "Label date in " + d + " days";
}
export const benefits: Record<string, string> = {
  tomato: "A little love for your skin",
  spinach: "Greens for growing cells",
  broccoli: "Your everyday defence team",
  egg: "Small ingredient, strong support",
  milk: "A glass for your bones",
  cheese: "A little muscle support",
  yogurt: "A spoonful for your bones",
  "greek yogurt": "A spoonful for your bones",
};
export function method(r: Recipe) {
  const guides: Record<string, string> = {
    "Spinach & tomato shakshuka":
      "Simmer chopped tomatoes, stir in washed spinach and crack eggs on top. Cover and cook until the eggs are fully set.",
    "Creamy spinach pasta":
      "Cook and drain the pasta. Wilt spinach in warm milk, stir in cheese and toss with pasta.",
    "Tomato soup & cheese toast":
      "Simmer chopped tomatoes, blend and stir in milk. Serve with melted cheese on toast.",
    "Yogurt flatbread & tomato salad":
      "Mix yogurt with flour into a dough, roll thin and cook thoroughly on both sides. Serve with washed greens and tomatoes.",
    "Green pancakes":
      "Blend washed spinach, milk, flour and eggs. Pan-cook small pancakes until cooked through.",
    "Hidden-veg tomato pasta":
      "Cook pasta, simmer and blend the vegetables, then toss together with grated cheese.",
    "Cheesy egg muffins":
      "Whisk eggs, milk, spinach and cheese. Bake in muffin cups until fully cooked.",
    "Potato wedges & yogurt dip":
      "Scrub potatoes, cut into wedges and roast until tender. Serve with chilled yogurt.",
  };
  return guides[r.name] ?? r.note;
}
