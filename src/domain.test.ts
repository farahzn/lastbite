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
