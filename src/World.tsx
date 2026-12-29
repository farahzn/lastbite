import { Overlay } from "./Overlay";
import { Ingredient } from "./Ingredient";
import { recipeLabel, amount, dateHint, benefits, method } from "./kitchen";
import { createContext, useContext, useState, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import { daysUntil } from "./domain";
import type { Food, Profile, Recipe } from "./domain";
import {
  allowed,
  defaults,
  deduct,
  facts,
  find,
  meals,
  modes,
  norm,
  puzzle,
  qty,
  quiet,
  record,
  run,
  same,
  stages,
  stock,
  swap,
  thresholds,
} from "./kitchen";
import type { World } from "./kitchen";
import { Bumi, play } from "./Bumi";
type Panel =
  | "Shopping"
  | "Missing"
  | "Nourish"
  | "Food Rescue"
  | "Inventory check"
  | "My planet"
  | "Meal"
  | "Duplicate"
  | "Done"
  | "Celebration";
export function useKitchen(
  foods: Food[],
  setFoods: Dispatch<SetStateAction<Food[]>>,
  profile: Profile,
  initial: World | undefined,
  close: () => void,
) {
  const [world, set] = useState({ ...defaults, ...initial }),
    [mode, change] = useState(0),
    [panel, show] = useState<Panel | null>(null),
    [selected, select] = useState(""),
    [recipe, choose] = useState(puzzle),
    [draft, type] = useState(""),
    [pending, hold] = useState<Food>(),
    [message, say] = useState("");
  const patch = (p: Partial<World>) => set((old) => ({ ...old, ...p }));
  const have = stock(foods),
    ideas = meals(foods, profile, mode),
    ready = ideas.filter((r) => r.uses.every((u) => find(have, u))),
    level = thresholds.filter((t) => world.wins.length >= t).length - 1;
  function open(p: Panel, f?: Food) {
    if (p === "Shopping") type("");
    close();
    if (f) select(f.id);
    show(p);
  }
  function meal(r: Recipe) {
    choose(r);
    open("Meal");
  }
  function done(s: string) {
    say(s);
    open("Done");
  }
  function reward(key: string, title: string) {
    const wins = record(world.wins, key, title);
    if (wins === world.wins)
      return done("Already recorded. Your progress is up to date.");
    patch({ wins });
    say(title);
    open("Celebration");
    play(
      world.sound,
      thresholds.includes(wins.length)
        ? "grow"
        : run(wins) > run(world.wins) && [3, 7, 14, 30].includes(run(wins))
          ? "streak"
          : key.startsWith("keep")
            ? "soft"
            : "win",
    );
  }
  function update(f: Food) {
    setFoods((old) => old.map((x) => (x.id === f.id ? f : x)));
  }
  function finish(f: Food, action: string) {
    update({ ...f, used: true, plan: undefined });
    if (action === "Discarded" || daysUntil(f.expiry) < 0)
      return done(
        "Inventory updated. When in doubt, discarding is a good choice.",
      );
    reward("finish" + f.id, action + " · " + f.name);
  }
  const [arrival, arrive] = useState<Food>();
  useEffect(() => {
    if (!arrival) return;

    const id = setTimeout(() => arrive(undefined), 2400);
    return () => clearTimeout(id);
  }, [arrival]);
  function receive(items: Food[]) {
    setFoods((old) => [...items, ...old]);
    close();
    show(null);
    arrive(items[0]);
    play(world.sound, "soft");
  }
  function add(name: string, expiry: string) {
    if (!name.trim() || !expiry) return done("Enter a product name and date.");
    const f = {
      id: crypto.randomUUID(),
      name: name === "Vine tomatoes (4)" ? "Tomatoes" : name.trim(),
      qty: name === "Vine tomatoes (4)" ? 4 : 1,
      expiry,
    };
    if (
      find(
        foods.filter((x) => !x.used),
        f.name,
      )
    ) {
      hold(f);
      open("Duplicate");
    } else {
      receive([f]);
    }
  }
  return {
    world,
    patch,
    mode,
    change,
    foods,
    setFoods,
    profile,
    have,
    ideas,
    ready,
    level,
    panel,
    show,
    open,
    meal,
    recipe,
    selected,
    draft,
    type,
    pending,
    hold,
    done,
    message,
    reward,
    finish,
    update,
    add,
    receive,
    arrival,
  };
}
export const Kitchen = createContext<ReturnType<typeof useKitchen>>(null!);
export const useK = () => useContext(Kitchen);
function Planet() {
  const { level, world, patch } = useK();
  return (
    <>
      <div className="scene">
        <Bumi level={level} mood="happy" />
        <h2>{stages[level]}</h2>
        <p>
          {level === 0
            ? "One little planet, ready to grow."
            : level < 3
              ? "Saturn has rings. I’ve got leaves. Fair trade."
              : level < 6
                ? "A little less waste, a little more life."
                : "Look at all the life on this little world!"}
        </p>
        <b>
          {world.wins.length} {world.wins.length === 1 ? "action" : "actions"} ·{" "}
          {run(world.wins)}-day streak
        </b>
        <progress
          aria-label="Growth"
          value={world.wins.length}
          max={thresholds[level + 1] ?? world.wins.length}
        />
        <small>
          {level === 6
            ? "All seven stages unlocked"
            : thresholds[level + 1] -
              world.wins.length +
              " more until " +
              stages[level + 1]}
        </small>
      </div>
      <div className="line">
        <h3>Your journey</h3>
        <button
          aria-pressed={world.sound}
          onClick={() => {
            patch({ sound: !world.sound });
            play(!world.sound, "soft");
          }}
        >
          Sound · {world.sound ? "On" : "Off"}
        </button>
      </div>
      <ol className="timeline">
        {stages.map((s, i) => (
          <li
            className={i <= level ? "earned" : ""}
            key={s}
            aria-current={i === level ? "step" : undefined}
          >
            <Bumi level={i} />
            <b>{s}</b>
            <small>
              {i <= level
                ? "✓ Unlocked"
                : thresholds[i] +
                  (thresholds[i] === 1 ? " action" : " actions")}
            </small>
          </li>
        ))}
      </ol>
      <h3>Collected badges</h3>
      {!world.wins.length && (
        <p>
          Finish a meal, share surplus or preserve food to earn your first
          badge.
        </p>
      )}
      {world.wins.map((w) => (
        <div className="award" key={w.key}>
          <span aria-hidden>
            {w.key.startsWith("meal")
              ? "★"
              : w.key.startsWith("keep")
                ? "❄"
                : w.key.startsWith("skip")
                  ? "✓"
                  : "♥"}
          </span>
          <div>
            <b>{w.title}</b>
            <small>{w.date}</small>
          </div>
        </div>
      ))}
    </>
  );
}
export function Dashboard() {
  const { open, world, mode, change, ready, meal, level, foods, have } = useK();
  const first = ready[0],
    urgent = have.filter(
      (f) => daysUntil(f.expiry) <= 6 && !f.plan && !f.preserved,
    ),
    past = foods.find((f) => !f.used && daysUntil(f.expiry) < 0);
  return (
    <section className="dashboard">
      <button className="buddy" onClick={() => open("My planet")}>
        <Bumi
          key={mode}
          mood={
            mode === 2
              ? "sleepy"
              : mode
                ? "relaxed"
                : past
                  ? "concerned"
                  : world.wins.length
                    ? "happy"
                    : "idle"
          }
          level={level}
        />
        <span>
          <small>BUMI　·　{stages[level]}　›</small>
          <b>
            {mode
              ? mode === 1
                ? "Low battery? Same. Let’s keep it simple."
                : "Even planets need a quiet day."
              : past
                ? "Let’s check the date on " + past.name + "."
                : urgent.length && first
                  ? "One meal. " +
                    first.uses.length +
                    (first.uses.length === 1
                      ? " ingredient on hand."
                      : " ingredients on hand.")
                  : urgent.length
                    ? urgent[0].name + " is up first. Let’s make a plan!"
                    : "Good for you. Good for your little world."}
          </b>
          <small>
            {run(world.wins)}-day streak　·　{world.wins.length} action
            {world.wins.length === 1 ? "" : "s"}
          </small>
        </span>
      </button>
      <div className="bar">
        {modes.map((m, i) => (
          <button
            key={m}
            aria-pressed={i === mode}
            onClick={() => {
              change(i);
              play(world.sound, "pop");
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="rescue">
        <button onClick={() => (first ? meal(first) : open("Food Rescue"))}>
          <small>FOOD RESCUE　{first && "·　" + first.time + " MIN"}</small>
          <strong>{first?.name ?? "Check what’s left"}</strong>
          <span>
            {first
              ? "✓ " + first.uses.join(" · ")
              : "Review dates, share or preserve"}
          </span>
        </button>
        <button onClick={() => open("Food Rescue")}>More options</button>
      </div>
      <div className="links">
        {(["Shopping", "Missing", "Nourish"] as const).map((s, i) => (
          <button key={s} onClick={() => open(s)}>
            <span aria-hidden className="ms">
              {["shopping_basket", "extension", "spa"][i]}
            </span>
            {s}
            {!i && world.list.length ? " (" + world.list.length + ")" : ""}
          </button>
        ))}
      </div>
    </section>
  );
}
function Counter({
  n,
  set,
  max = 999,
  label,
}: {
  n: number;
  set: (n: number) => void;
  max?: number;
  label: string;
}) {
  return (
    <div className="counter">
      <button
        aria-label={"Decrease " + label}
        disabled={!n}
        onClick={() => set(n - 1)}
      >
        −
      </button>
      {n}
      <button
        aria-label={"Increase " + label}
        disabled={n >= max}
        onClick={() => set(n + 1)}
      >
        +
      </button>
    </div>
  );
}
function Edit({ f, back }: { f: Food; back?: () => void }) {
  const { update, finish, reward, done, setFoods, ready, meal } = useK(),
    [n, set] = useState(qty(f)),
    [date, dateSet] = useState(f.expiry);
  const plan = (plan: string) => {
    update({ ...f, plan });
    done(
      plan === "Later"
        ? "We can decide later."
        : "On your plan for today · " + f.name,
    );
  };
  const r = ready.find((r) => r.uses.some((u) => same(u, f.name)));
  return (
    <>
      <div className="featureHead">
        <Ingredient name={f.name} />
        <div>
          <h2>{f.name}</h2>
          <small>
            {amount(f.name, qty(f), false)} · {dateHint(f)}
          </small>
        </div>
      </div>
      {!back && !f.used && daysUntil(f.expiry) >= 0 && (
        <>
          {r && (
            <button className="primary" onClick={() => meal(r)}>
              {r.name} · {r.time} min
            </button>
          )}
          <div className="quick">
            <button onClick={() => finish(f, "Consumed")}>Used it all</button>
            <button onClick={() => plan("Use today")}>Use today</button>
            <button onClick={() => plan("Later")}>Decide later</button>
            <button className="danger" onClick={() => finish(f, "Discarded")}>
              Discarded
            </button>
          </div>
          <details>
            <summary>Save for later or share surplus</summary>
            <p>
              Share only properly stored food with date and allergen
              information. Follow label instructions for preservation and update
              the date separately if needed.
            </p>
            <button onClick={() => finish(f, "Shared")}>I shared it all</button>
            <button
              disabled={f.preserved}
              onClick={() => {
                update({ ...f, preserved: true, plan: undefined });
                reward("keep" + f.id, "Preserved · " + f.name);
              }}
            >
              {f.preserved ? "Preserved" : "I preserved it"}
            </button>
          </details>
        </>
      )}
      {daysUntil(f.expiry) < 0 && (
        <>
          <p>
            Check the package. Never eat food past a use-by date. When unsure,
            discard it.
          </p>
          {!back && !f.used && (
            <button className="danger" onClick={() => finish(f, "Discarded")}>
              Discarded
            </button>
          )}
        </>
      )}
      <details open={!!back || f.used}>
        <summary>Adjust quantity or date</summary>
        <div className="line">
          Still have {amount(f.name, n)}?
          <Counter n={n} set={set} label={f.name} />
        </div>
        <label>
          Package date
          <input
            type="date"
            value={date}
            onChange={(e) => dateSet(e.target.value)}
          />
        </label>
        <button
          className="primary"
          disabled={!date}
          onClick={() => {
            update({ ...f, expiry: date, qty: n, used: !n });
            if (back) back();
            else done("Inventory updated");
          }}
        >
          Save correction
        </button>
        {back ? (
          <button className="text" onClick={back}>
            Back to shopping
          </button>
        ) : (
          <button
            className="danger"
            onClick={() => {
              setFoods((old) => old.filter((x) => x.id !== f.id));
              done("Removed from inventory");
            }}
          >
            Remove record
          </button>
        )}
      </details>
    </>
  );
}
export function Fact({ name }: { name: string }) {
  const { profile, have, open } = useK();
  return allowed(profile, name) && find(have, name) && facts[norm(name)] ? (
    <aside className="fact">
      <Ingredient name={name} />
      <div>
        <strong>Nourish · {benefits[norm(name)]}</strong>
        <p>{facts[norm(name)]}</p>
        <button type="button" className="text" onClick={() => open("Nourish")}>
          Explore benefits →
        </button>
      </div>
    </aside>
  ) : null;
}
function Nourish() {
  const { have, profile, ready, meal, open } = useK();
  const items = have.filter(
    (f) => facts[norm(f.name)] && allowed(profile, f.name),
  );
  return (
    <>
      {!items.length && (
        <p>No matching food yet. Try adding tomatoes or broccoli.</p>
      )}
      {items.map((f) => {
        const r = ready.find((r) => r.uses.some((u) => same(u, f.name)));
        return (
          <article className="nourish" key={f.id}>
            <h3>
              <Ingredient name={f.name} face />
              <span>
                {f.name}
                <small>
                  {amount(f.name, qty(f), false)} · {dateHint(f)}
                </small>
              </span>
            </h3>
            <b>{benefits[norm(f.name)]}</b>
            <p>{facts[norm(f.name)]}</p>
            <button onClick={() => (r ? meal(r) : open("Inventory check", f))}>
              {r ? r.name + " · " + r.time + " min" : "Make a plan"}
            </button>
          </article>
        );
      })}
    </>
  );
}
function Meal({ r }: { r: Recipe }) {
  const {
    level,
    have,
    world,
    profile,
    patch,
    setFoods,
    reward,
    ready,
    meal,
    open,
  } = useK();
  const [subs, set] = useState<Record<string, string>>({}),
    [counts, adjust] = useState<Record<string, number>>({}),
    [review, start] = useState(false);
  const parts = r.uses.map((u, i) =>
      i === 0 && r.source
        ? have.find((f) => f.id === r.source)
        : find(have, subs[u] || u),
    ),
    missing = parts.filter((x) => !x).length;
  const other = ready.find((x) => x.name !== r.name);
  const used = parts.filter((f): f is Food => !!f);
  const amounts = Object.fromEntries(
    used.map((f) => [
      f.id,
      counts[f.id] ??
        Math.min(
          qty(f),
          f.id === r.source
            ? (r.portion ?? 1)
            : ["egg", "tomato"].includes(norm(f.name))
              ? 2
              : 1,
        ),
    ]),
  );
  return (
    <>
      <div className="featureHead">
        <Bumi
          key={missing}
          level={level}
          mood={
            Object.keys(subs).length ? "excited" : missing ? "curious" : "happy"
          }
        />
        <div>
          <small>
            {recipeLabel(r)}
            {r.cold ? " · No cooking" : ""}
          </small>
          <h2>{r.name}</h2>
        </div>
      </div>
      <div
        className="jigsaw"
        style={{
          gridTemplateColumns:
            "repeat(" +
            (parts.length === 1
              ? 1
              : parts.length === 2 || parts.length === 4
                ? 2
                : 3) +
            ",minmax(0,1fr))",
        }}
      >
        {r.uses.map((u, i) => (
          <div
            key={subs[u] || u}
            className={
              "piece " +
              (parts[i] ? "present" : "absent") +
              (subs[u] ? " snapped" : "")
            }
          >
            <Ingredient name={subs[u] || u} />
            <b>{i === 0 && r.portion ? amount(u, r.portion) : subs[u] || u}</b>
            <small>
              {subs[u]
                ? "Replaces " + u
                : parts[i]
                  ? "✓ At home"
                  : findList(world, u)
                    ? "On list"
                    : "Missing"}
            </small>
          </div>
        ))}
      </div>
      <p className="status" role="status">
        {missing
          ? parts.length -
            missing +
            " of " +
            parts.length +
            " at home · " +
            (missing === 1 ? "Just one ingredient away!" : missing + " missing")
          : Object.keys(subs).length
            ? "Puzzle complete! Ready with a substitution."
            : r.cold
              ? "Ready to prepare"
              : "Ready to cook"}
      </p>
      {r.uses.map((u, i) => {
        if (parts[i]) return null;
        const alt = swap[u];
        return (
          <div key={u}>
            {alt &&
              allowed(profile, alt) &&
              find(have, alt) &&
              !used.some((f) => same(f.name, alt)) && (
                <button
                  className="primary"
                  onClick={() => {
                    set({ ...subs, [u]: alt });
                    play(world.sound, "snap");
                  }}
                >
                  Use {alt} instead of {u}
                </button>
              )}
            {findList(world, u) ? (
              <button onClick={() => open("Shopping")}>
                Review shopping list
              </button>
            ) : (
              <button
                onClick={() =>
                  patch({ list: [...world.list, { name: u, bought: false }] })
                }
              >
                Add {u} to shopping list
              </button>
            )}
          </div>
        );
      })}
      {r.pantry && <p>Pantry staples · {r.pantry}</p>}
      {r.optional && <p>Optional · {r.optional}</p>}
      <p>{method(r)}</p>
      <small>
        {used.length > 0 &&
          [...used]
            .sort((a, b) => a.expiry.localeCompare(b.expiry))
            .slice(0, 1)
            .map((f) => f.name + " · " + dateHint(f) + ". ")}
        Check labels and allergens.
        {r.uses.includes("Eggs") ? " Cook eggs thoroughly." : ""}
      </small>
      {!missing &&
        (review ? (
          <>
            <h3>How much did you use?</h3>
            {used.map((f) => (
              <div key={f.id} className="line">
                {amount(f.name, amounts[f.id])}
                <Counter
                  label={f.name}
                  n={amounts[f.id]}
                  max={qty(f)}
                  set={(n) => adjust({ ...counts, [f.id]: n })}
                />
              </div>
            ))}
            <button
              className="primary"
              disabled={!Object.values(amounts).some(Boolean)}
              onClick={() => {
                const key = used
                  .filter((f) => amounts[f.id])
                  .map((f) => f.id + "@" + qty(f))
                  .sort()
                  .join(",");
                if (world.wins.some((w) => w.key === "meal" + key))
                  return reward("meal" + key, "Made " + r.name);
                setFoods((old) => deduct(old, amounts));
                reward("meal" + key, "Made " + r.name);
              }}
            >
              Confirm deductions
            </button>
          </>
        ) : (
          <button
            className="primary"
            onClick={() => {
              start(true);
              requestAnimationFrame(() =>
                document
                  .querySelector(".counter")
                  ?.scrollIntoView({ block: "center" }),
              );
            }}
          >
            I made this
          </button>
        ))}
      {other ? (
        <div className="alternative">
          <div>
            <small>No extra shopping</small>
            <strong>{other.name}</strong>
          </div>
          <button className="secondary" onClick={() => meal(other)}>
            Try another meal
          </button>
        </div>
      ) : (
        <button className="text" onClick={() => open("Food Rescue")}>
          More options →
        </button>
      )}
      {used[0] && <Fact name={used[0].name} />}
    </>
  );
}
function findList(w: World, u: string) {
  return w.list.some((x) => same(x.name, u));
}
function Shopping({ duplicate }: { duplicate: boolean }) {
  const {
    world,
    patch,
    foods,
    draft,
    type,
    pending,
    hold,
    reward,
    level,
    receive,
  } = useK();
  const [editing, edit] = useState(-1),
    [dates, date] = useState<Record<string, string>>(Object.create(null)),
    [n, count] = useState(1),
    [fix, correct] = useState<Food>();
  const name = (duplicate ? pending?.name : draft)?.trim() || "",
    home = foods
      .filter((f) => !f.used)
      .sort((a, b) => a.expiry.localeCompare(b.expiry)),
    matches = home.filter((f) => same(f.name, name)),
    hit = matches[0];
  const list = world.list,
    checked = list.filter((x) => x.bought);
  const reset = () => {
    edit(-1);
    type("");
    count(1);
  };
  const submit = () => {
    if (duplicate && pending) {
      receive([pending]);
      hold(undefined);
      return;
    }
    patch({
      list: [
        ...list.filter((_, i) => i !== editing),
        { name, bought: false, quantity: n },
      ],
    });
    reset();
  };
  if (fix) return <Edit f={fix} back={() => correct(undefined)} />;
  return (
    <>
      {!duplicate && (
        <>
          <label className="search">
            {editing < 0 ? "Find or add groceries" : "Edit item"}
            <input
              value={draft}
              placeholder="Try tomatoes"
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <div className="line">
            <button className="text" onClick={() => type("Tomatoes")}>
              Simulate scan · Tomatoes
            </button>
            <Counter label={name || "quantity"} n={n} set={count} />
          </div>
        </>
      )}
      {hit && (
        <article className="warning">
          <div className="featureHead">
            <Bumi level={level} mood="surprised" />
            <div>
              <h2>Oh, a reunion!</h2>You already have {name.toLowerCase()} at
              home.
            </div>
          </div>
          {matches.map((f) => (
            <div key={f.id} className="grocery">
              <Ingredient name={f.name} />
              <span>
                <b>{amount(f.name, qty(f))} left</b>
                <small>
                  {dateHint(f)} · {f.expiry}
                </small>
              </span>
            </div>
          ))}
          <button
            className="primary"
            onClick={() => {
              if (daysUntil(hit.expiry) < 0) {
                correct(hit);
                return;
              }
              reset();
              hold(undefined);
              patch({ list: list.filter((x) => !same(x.name, name)) });
              reward(
                "skip" + hit.id,
                "Skipped an extra purchase · " + hit.name,
              );
            }}
          >
            {daysUntil(hit.expiry) < 0
              ? "Check my dates"
              : "I’ll use what I have"}
          </button>
        </article>
      )}
      <button
        className={hit ? "secondary" : "primary"}
        disabled={
          !name ||
          (!duplicate &&
            (!n || list.some((x, i) => i !== editing && same(x.name, name))))
        }
        onClick={submit}
      >
        {!duplicate && findList(world, name) && editing === -1
          ? "Already on the list"
          : hit
            ? "Buy anyway"
            : duplicate
              ? "Add to inventory"
              : editing < 0
                ? "Add to list"
                : "Save item"}
      </button>
      {hit && (
        <button className="text" onClick={() => correct(hit)}>
          Correct inventory
        </button>
      )}
      {!duplicate && (
        <>
          <h3>
            Shopping list · {checked.length} of {list.length} picked up
          </h3>
          {!list.length && (
            <p>Add a product above or send an ingredient here from Missing.</p>
          )}
          {list.map((x, i) => (
            <article key={x.name} className={x.bought ? "picked" : ""}>
              <div className="grocery">
                <Ingredient name={x.name} />
                <label>
                  <input
                    type="checkbox"
                    checked={x.bought}
                    onChange={() =>
                      patch({
                        list: list.map((y) =>
                          x === y ? { ...y, bought: !y.bought } : y,
                        ),
                      })
                    }
                  />{" "}
                  {x.name} × {x.quantity ?? 1}
                </label>
                <button
                  className="text"
                  onClick={() => {
                    type(x.name);
                    count(x.quantity ?? 1);
                    edit(i);
                    document
                      .querySelector<HTMLDialogElement>("dialog")
                      ?.scrollTo(0, 0);
                  }}
                >
                  Edit
                </button>
                <button
                  className="danger"
                  aria-label={"Remove " + x.name}
                  onClick={() => {
                    reset();
                    patch({ list: list.filter((y) => y !== x) });
                  }}
                >
                  ✕
                </button>
              </div>
              {find(home, x.name) && (
                <small>Also at home · check before buying</small>
              )}
              {x.bought && (
                <label>
                  Enter label date to add to inventory
                  <input
                    type="date"
                    value={dates["date:" + x.name] || ""}
                    onChange={(e) =>
                      date({ ...dates, ["date:" + x.name]: e.target.value })
                    }
                  />
                </label>
              )}
            </article>
          ))}
          {!!checked.length && (
            <button
              className="primary"
              disabled={checked.some((x) => !dates["date:" + x.name])}
              onClick={() => {
                const additions = checked.map((x) => ({
                  id: crypto.randomUUID(),
                  name: x.name,
                  expiry: dates["date:" + x.name],
                  qty: x.quantity ?? 1,
                }));
                patch({ list: list.filter((x) => !x.bought) });
                reset();
                receive(additions);
              }}
            >
              Confirm purchases
            </button>
          )}
          <details>
            <summary>At home · {home.length} products</summary>
            {home.map((f) => (
              <button key={f.id} className="grocery" onClick={() => correct(f)}>
                <Ingredient name={f.name} />
                <span>
                  {amount(f.name, qty(f))}
                  <small>{dateHint(f)}</small>
                </span>
                 ›
              </button>
            ))}
          </details>
        </>
      )}
    </>
  );
}
export function Notices() {
  const { world, patch, ready, have, profile, open, meal, mode, level, foods } =
    useK();
  const r = ready[0],
    f = have.find((x) => facts[norm(x.name)] && allowed(profile, x.name));
  const urgent = foods
    .filter(
      (x) => !x.used && !x.plan && !x.preserved && daysUntil(x.expiry) <= 3,
    )
    .sort((a, b) => a.expiry.localeCompare(b.expiry))[0];
  const options = [
    ...(urgent
      ? [
          {
            text: "Check the date · " + urgent.name,
            act: () => open("Inventory check", urgent),
          },
        ]
      : []),
    ...(r
      ? [
          {
            text:
              (mode
                ? "Easy pick"
                : new Date().getHours() < 11
                  ? "Breakfast idea"
                  : new Date().getHours() < 16
                    ? "Lunch idea"
                    : "Dinner rescue") +
              " · " +
              r.name,
            act: () => meal(r),
          },
        ]
      : []),
    ...(world.list.length
      ? [
          {
            text: "Shopping soon? Review what’s at home",
            act: () => open("Shopping"),
          },
        ]
      : []),
    ...(f ? [{ text: facts[norm(f.name)], ingredient: f.name }] : []),
    { text: "Bumi · " + stages[level], act: () => open("My planet") },
  ];
  return (
    <section className="tools">
      <details>
        <summary>Quiet hours & daily limit</summary>
        <p>Local time, 24-hour clock. Equal hours disable quiet time.</p>
        {(["start", "end", "limit"] as const).map((k, i) => (
          <label className="line" key={k}>
            {["Quiet from", "Until", "Daily suggestions"][i]}
            <select
              value={world[k]}
              onChange={(e) => patch({ [k]: Number(e.target.value) })}
            >
              {Array.from({ length: i === 2 ? 6 : 24 }, (_, j) => (
                <option value={j} key={j}>
                  {i === 2 ? j || "Unlimited" : j + ":00"}
                </option>
              ))}
            </select>
          </label>
        ))}
      </details>
      <div className="featureHead">
        <Bumi level={level} mood={mode ? "relaxed" : "happy"} />
        <div>
          <small>TODAY · IN-APP PREVIEW</small>
          <h3>
            {!profile.reminder
              ? "I’ll keep things quiet."
              : quiet(world)
                ? "Quiet time."
                : mode
                  ? "Let’s take it easy."
                  : r
                    ? "A meal from what you have?"
                    : "Let’s check your kitchen."}
          </h3>
        </div>
      </div>
      {!profile.reminder
        ? "Suggestions paused"
        : quiet(world)
          ? "Quiet hours active"
          : options.slice(0, world.limit || undefined).map((o) =>
              o.ingredient ? (
                <Fact key={o.text} name={o.ingredient} />
              ) : (
                <button key={o.text} onClick={o.act}>
                  {o.text} ›
                </button>
              ),
            )}
      <h3>Inventory dates</h3>
    </section>
  );
}
export function PanelView() {
  const {
    panel,
    show,
    world,
    level,
    foods,
    selected,
    meal,
    recipe,
    ideas,
    ready,
    have,
    message,
    open,
  } = useK();

  const f = foods.find((x) => x.id === selected),
    missing =
      ideas.find(
        (r) =>
          r === puzzle &&
          !ready.includes(r) &&
          r.uses.filter((u) => !find(have, u)).length === 1,
      ) ??
      ideas.find((r) => !ready.includes(r)) ??
      ready[0];
  const win = panel === "Celebration",
    big = win && thresholds.includes(world.wins.length),
    shared = message.startsWith("Shared");
  return (
    <Overlay
      onClose={() => show(null)}
      className={"tools drawer " + (win ? "party " : "") + (big ? "major" : "")}
      title={
        win
          ? big
            ? "New growth!"
            : "Action recorded"
          : panel === "Duplicate"
            ? "Already at home"
            : panel === "My planet"
              ? "My Planet"
              : panel === "Done"
                ? "All set"
                : panel || ""
      }
      size={
        panel === "Done" || panel === "Inventory check"
          ? "small"
          : panel === "Nourish"
            ? "wide"
            : "regular"
      }
    >
      {panel === "My planet" && <Planet />}
      {(win || panel === "Done") && (
        <div className="center celebration">
          {win && (
            <div className="burst" aria-hidden>
              {Array.from({ length: big ? 28 : 10 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 37) % 100) + "%",
                    animationDelay: (big ? 0.72 : 0) + i * 0.033 + "s",
                    color: ["#ee7857", "#457f35", "#bb74de", "#dc922c"][i % 4],
                  }}
                >
                  {i % 2 ? "✦" : "●"}
                </i>
              ))}
            </div>
          )}
          {(win || message.includes("discarding")) && (
            <Bumi
              level={level}
              grow={big}
              mood={
                win
                  ? shared
                    ? "grateful"
                    : big
                      ? "celebrating"
                      : message.startsWith("Preserved")
                        ? "happy"
                        : "proud"
                  : "reassuring"
              }
            />
          )}
          <h2>{big ? stages[level] : message}</h2>
          {big && <b>{message}</b>}
          {win && (
            <>
              <p>
                {shared
                  ? "Thanks for giving someone else a share."
                  : big
                    ? "Look at that. Our little world is growing!"
                    : message.startsWith("Made")
                      ? "You made a meal with what you had!"
                      : "A little less waste, a little more life."}
              </p>
              <b>
                {run(world.wins)}-day streak · {world.wins.length}{" "}
                {world.wins.length === 1 ? "action" : "actions"}
              </b>
              <progress
                value={world.wins.length}
                max={thresholds[level + 1] ?? world.wins.length}
                aria-label="Growth"
              />
              <small>
                {level === 6
                  ? "All stages unlocked"
                  : thresholds[level + 1] -
                    world.wins.length +
                    " more until " +
                    stages[level + 1]}
              </small>
            </>
          )}
          <button className="primary" onClick={() => show(null)}>
            {win ? "Continue" : "Back to kitchen"}
          </button>
        </div>
      )}
      {panel === "Inventory check" && f && <Edit f={f} />}
      {panel === "Food Rescue" && (
        <>
          <p>
            Choose a meal or check an item below. For leftovers, follow storage
            and reheating guidance. Add “Cooked potatoes” to turn leftovers into
            a hash with tomatoes and spinach in Normal mode.
          </p>
          {ready.slice(0, 2).map((r) => (
            <button key={r.name} onClick={() => meal(r)}>
              {r.name} · {r.time} min
            </button>
          ))}
          <h3>Use, preserve or share</h3>
          {!foods.some((x) => !x.used) && (
            <p>Nothing left to check. Add products to get ideas.</p>
          )}
          {foods
            .filter((x) => !x.used)
            .sort((a, b) => a.expiry.localeCompare(b.expiry))
            .map((x) => (
              <button
                className="grocery"
                key={x.id}
                onClick={() => open("Inventory check", x)}
              >
                <Ingredient name={x.name} />
                <span>
                  {amount(x.name, qty(x))}
                  <small>
                    {dateHint(x)} {x.plan} {x.preserved ? "Preserved" : ""}
                  </small>
                </span>
                <i aria-hidden="true" className="ms">
                  chevron_right
                </i>
              </button>
            ))}
        </>
      )}
      {panel === "Nourish" && (
        <div className="benefit-grid">
          <Nourish />
        </div>
      )}
      {(panel === "Shopping" || panel === "Duplicate") && (
        <Shopping duplicate={panel === "Duplicate"} />
      )}
      {(panel === "Missing" || panel === "Meal") && (
        <>
          {" "}
          {panel === "Meal" ? (
            <Meal key={recipe.name} r={recipe} />
          ) : missing ? (
            <Meal r={missing} />
          ) : (
            <p>No matching meals. Add products or change your cooking mode.</p>
          )}
        </>
      )}
    </Overlay>
  );
}

export function Arrival() {
  const { arrival, level } = useK();
  if (!arrival) return null;
  return (
    <div key={arrival.id} className="arrival" role="status">
      <Bumi level={level} mood="catch" />
      <span>
        <b>{arrival.name} added</b>
        <small>I’ll help you remember.</small>
      </span>
      <Ingredient name={arrival.name} />
    </div>
  );
}
