import assert from "node:assert/strict";
import test from "node:test";
import {
  daysUntil,
  expiryLabel,
  groupFor,
  makeDemoFoods,
  matchRecipes,
  toggleMulti,
} from "./domain.ts";
test("expiry uses calendar days, not elapsed hours", () =>
  assert.equal(daysUntil("2027-01-01", new Date("2026-12-31T23:59:00")), 1));
test("past date and use today labels", () => {
  assert.equal(expiryLabel(-1), "Past date");
  assert.equal(expiryLabel(0), "Use today");
});
test("group boundaries", () => {
  assert.equal(groupFor(1).key, "d1");
  assert.equal(groupFor(2).key, "d3");
  assert.equal(groupFor(6).key, "d6");
  assert.equal(groupFor(7).key, "w2");
  assert.equal(groupFor(15).key, "w3");
});
test("demo food dates relative to visit", () =>
  assert.equal(
    daysUntil(
      makeDemoFoods(new Date("2026-12-28"))[0].expiry,
      new Date("2026-12-28"),
    ),
    1,
  ));
test("recipe matches available food and filters by name", () => {
  const foods = makeDemoFoods();
  assert.ok(
    matchRecipes(foods, "all", "Spinach").every((r) =>
      r.uses.includes("Spinach"),
    ),
  );
});
test("diet None exclusive", () =>
  assert.deepEqual(toggleMulti(["None"], "Peanuts", "None"), ["Peanuts"]));
import { DEFAULT_PROFILE, toISO } from "./domain.ts";
import {
  allowed,
  defaults,
  deduct,
  find,
  meals,
  quiet,
  qty,
  record,
  run,
  same,
  stock,
} from "./kitchen.ts";
test("shopping recognizes singular, case and scan variants", () => {
  assert.ok(same(" Tomato ", "Tomatoes"));
  assert.ok(same("Vine tomatoes (4)", "tomato"));
  assert.ok(!same("Oat milk", "Milk"));
});
test("used and past dates are excluded, earliest batch comes first", () => {
  const f = makeDemoFoods()[0];
  assert.deepEqual(
    stock([
      { ...f, used: true },
      { ...f, expiry: toISO(-1) },
    ]),
    [],
  );
  assert.equal(
    find(stock([f, { ...f, id: "other", expiry: toISO(0) }]), "milk")?.id,
    "other",
  );
});
test("adjustable deductions clamp to available stock and leave source intact", () => {
  const fs = makeDemoFoods(),
    result = deduct(fs, { "demo-1": 2, "demo-2": 99, "demo-3": -1 });
  assert.equal(qty(result[0]), 2);
  assert.equal(qty(fs[0]), 4);
  assert.equal(qty(result[1]), 0);
  assert.ok(result[1].used);
  assert.equal(qty(result[2]), 4);
});
test("simpler modes restrict cook times and exclude hot meals in no-cook mode", () => {
  for (const mode of [1, 2]) {
    const results = meals(makeDemoFoods(), DEFAULT_PROFILE, mode);
    assert.ok(results.length);
    assert.ok(results.every((r) => r.time <= (mode === 1 ? 10 : 5)));
  }
});
test("vegan and allergy filters include potential swaps", () => {
  const p = { ...DEFAULT_PROFILE, diet: ["Vegan"] };
  assert.ok(!allowed(p, "Greek yogurt"));
  assert.ok(
    !allowed({ ...DEFAULT_PROFILE, allergies: ["Milk / lactose"] }, "Cheese"),
  );
  assert.ok(
    meals(makeDemoFoods(), p, 0).every((r) => !r.uses.includes("Eggs")),
  );
  assert.ok(
    meals(makeDemoFoods(), { ...p, allergies: ["Gluten"] }, 0).every(
      (r) => !r.uses.includes("Flour"),
    ),
  );
});
test("one win per event, streak counts distinct consecutive days", () => {
  const w = record([], "meal", "Soup");
  assert.equal(record(w, "meal", "Soup"), w);
  assert.equal(run(record(w, "other", "Shared")), 1);
  assert.equal(run([...w, { ...w[0], date: toISO(-1) }]), 2);
  assert.equal(run([{ ...w[0], date: toISO(-2) }]), 0);
});
test("quiet hours support midnight and same-day ranges", () => {
  assert.ok(quiet(defaults, 23) && quiet(defaults, 5) && !quiet(defaults, 7));
  assert.ok(quiet({ ...defaults, start: 10, end: 15 }, 11));
  assert.ok(!quiet({ ...defaults, start: 7 }, 7));
});
import {
  amount,
  dateHint,
  thresholds,
  puzzle,
  swap,
  method,
} from "./kitchen.ts";
test("effort changes the first complete meal and cold meals require explicit classification", () => {
  const fs = makeDemoFoods();
  const picks = [0, 1, 2].map(
    (m) =>
      meals(fs, DEFAULT_PROFILE, m).find((r) =>
        r.uses.every((u) => find(fs, u)),
      )?.name,
  );
  assert.equal(new Set(picks).size, 3);
  for (const a of ["all", "kids"] as const)
    assert.ok(
      meals(
        fs,
        { ...DEFAULT_PROFILE, diet: ["No restrictions"], allergies: ["None"] },
        2,
        a,
      ).every((r) => r.cold),
    );
});
test("shopping quantities and short dates use natural singular and plural forms", () => {
  assert.equal(amount("Milk", 1), "1 cup of milk");
  assert.equal(amount("Tomatoes", 2), "2 tomatoes");
  assert.equal(amount("Eggs", 1), "1 egg");
  assert.equal(dateHint(makeDemoFoods()[0]), "Label date tomorrow");
});
test("a puzzle requires an actual ingredient and an allowed substitute", () => {
  const fs = makeDemoFoods();
  assert.deepEqual(
    puzzle.uses.filter((u) => !find(fs, u)),
    ["Cream"],
  );
  assert.ok(find(fs, swap.Cream));
  assert.equal(
    allowed({ ...DEFAULT_PROFILE, allergies: ["Milk / lactose"] }, swap.Cream),
    false,
  );
  assert.ok(!method(puzzle).includes("egg"));
});
test("original seven growth thresholds survive streak inactivity", () => {
  assert.deepEqual(thresholds, [0, 1, 3, 6, 10, 15, 21]);
  const old = Array.from({ length: 6 }, (_, i) => ({
    key: String(i),
    title: "Shared",
    date: toISO(-9),
  }));
  assert.equal(run(old), 0);
  assert.equal(thresholds.filter((t) => old.length >= t).length, 4);
});
import { storageTip } from "./kitchen.ts";
test("single potato gets timed cooked ideas and storage without raw suggestions", () => {
  const potato = { id: "p", name: "Potato", qty: 1, expiry: toISO(2) };
  const picks = (mode: number) =>
    meals([potato], DEFAULT_PROFILE, mode, "all", "Potato");
  assert.deepEqual(
    picks(0)
      .filter((r) => r.uses.every((u) => find([potato], u)))
      .map((r) => r.name),
    ["Crispy potato fries", "Potato wedges", "Pan-fried potato cubes"],
  );
  assert.equal(picks(1)[0].time, 15);
  assert.deepEqual(picks(2), []);
  assert.match(storageTip(potato), /Cook potatoes/);
  assert.equal(meals([{ ...potato, qty: 0 }], DEFAULT_PROFILE, 0).length, 0);
});
test("batch size, diet, missing ingredients and lots guide potato recommendations", () => {
  const p = { id: "p", name: "Potatoes", qty: 3, expiry: toISO(1) };
  const large = { ...p, id: "other", qty: 8 };
  const picks = meals(
    [p, large],
    DEFAULT_PROFILE,
    0,
    "all",
    "Potatoes",
    "other",
  );
  assert.equal(picks[0].name, "Family potato soup");
  assert.equal(picks[0].source, "other");
  assert.equal(picks[0].portion, 6);
  const small = meals([p], DEFAULT_PROFILE, 0);
  assert.ok(small[0].uses.length === 1);
  assert.ok(
    small.some((r) => r.name.includes("skillet") && r.uses.includes("Eggs")),
  );
  assert.ok(
    !meals([p], { ...DEFAULT_PROFILE, allergies: ["Eggs"] }, 0).some((r) =>
      r.uses.includes("Eggs"),
    ),
  );
});
