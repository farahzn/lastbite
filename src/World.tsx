import { createContext, useContext, useRef, useState, useEffect } from "react";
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
  unit,
} from "./kitchen";
import type { World } from "./kitchen";
import { Boomy, play } from "./Boomy";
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
  const [world, set] = useState(initial ?? defaults),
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
      setFoods((old) => [...old, f]);
      done(f.name + " added to Products");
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
  };
}
export const Kitchen = createContext<ReturnType<typeof useKitchen>>(null!);
export const useK = () => useContext(Kitchen);
function Planet() {
  const { level, world } = useK();
  return (
    <>
      <b>
        {stages[level]} · {world.wins.length} action
        {world.wins.length === 1 ? "" : "s"} · {run(world.wins)} day streak
      </b>
      <progress
        value={world.wins.length}
        max={thresholds[level + 1] ?? world.wins.length}
      />
      <small>
        {level === 6
          ? "Your world is thriving"
          : thresholds[level + 1] -
            world.wins.length +
            " more until " +
            stages[level + 1]}
      </small>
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
        <Boomy
          mood={
            mode
              ? "sleepy"
              : past
                ? "concerned"
                : world.wins.length
                  ? "happy"
                  : "idle"
          }
          level={level}
        />
        <span>
          <small>BOOMY　·　{stages[level]}　›</small>
          <b>
            {mode
              ? "Low battery? Same. Let’s keep it simple."
              : past
                ? "Let’s check the date on " + past.name + "."
                : urgent.length && first
                  ? "One meal. " +
                    first.uses.length +
                    " ingredients you already have!"
                  : urgent.length
                    ? urgent[0].name + " is up first. Let’s make a plan!"
                    : "Good for you. Good for your little world."}
          </b>
          <small>
            {run(world.wins)} day streak　·　{world.wins.length} action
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
          <i>↗</i>
        </button>
        <button onClick={() => open("Food Rescue")}>
          Review products & rescue options　›
        </button>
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
function Edit({ f }: { f: Food }) {
  const { update, finish, reward, done, setFoods, ready, meal } = useK(),
    [n, set] = useState(qty(f)),
    [date, dateSet] = useState(f.expiry);
  const plan = (plan: string) => {
    update({ ...f, plan });
    done(plan + " · " + f.name + ". No action counted yet.");
  };
  return (
    <>
      <h2>{f.name}</h2>
      <div className="line">
        Still got {n} {unit(f.name)}?<Counter n={n} set={set} label={f.name} />
      </div>
      <label>
        Label date
        <input
          type="date"
          value={date}
          onChange={(e) => dateSet(e.target.value)}
        />
      </label>
      <button
        className="yes"
        disabled={!date}
        onClick={() => {
          update({ ...f, expiry: date, qty: n, used: !n });
          done("Inventory corrected");
        }}
      >
        Save correction
      </button>
      <p>
        Follow storage instructions and use-by dates. If unsure, discard. Save
        corrections before choosing an action.
      </p>
      {!f.used && daysUntil(f.expiry) >= 0 && (
        <>
          {ready
            .filter((r) => r.uses.some((u) => same(u, f.name)))
            .slice(0, 1)
            .map((r) => (
              <button key={r.name} onClick={() => meal(r)}>
                Use today · {r.name} ›
              </button>
            ))}
          <h3>Plan</h3>
          <div className="line">
            <button onClick={() => plan("Use today")}>Use today</button>
            <button onClick={() => plan("Later")}>Decide later</button>
          </div>
          <h3>Confirm a completed action</h3>
          <button onClick={() => finish(f, "Consumed")}>
            I’ve finished it
          </button>
          <details>
            <summary>Share surplus or preserve</summary>
            <p>
              Share only properly stored food with date, allergen and handling
              information. Preserve only as directed on the label. Update the
              date separately if applicable.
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
      {!f.used && (
        <button onClick={() => finish(f, "Discarded")}>Discarded</button>
      )}
      <button
        onClick={() => {
          setFoods((old) => old.filter((x) => x.id !== f.id));
          done("Removed from inventory");
        }}
      >
        Remove record
      </button>
    </>
  );
}
export function Fact({ name }: { name: string }) {
  const { profile, have, open } = useK();
  return allowed(profile, name) && find(have, name) && facts[norm(name)] ? (
    <button className="fact" onClick={() => open("Nourish")}>
      Nourish · {facts[norm(name)]} ›
    </button>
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
          <article key={f.id}>
            <h3>
              <span className="wave">
                {{ tomato: "🍅", egg: "🥚", spinach: "🥬", broccoli: "🥦" }[
                  norm(f.name)
                ] ?? "💚"}
              </span>{" "}
              {f.name}
            </h3>
            <p>{facts[norm(f.name)]}</p>
            <button onClick={() => (r ? meal(r) : open("Inventory check", f))}>
              {r ? r.name + " · " + r.time + " min" : "Plan to use or preserve"}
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
  const parts = r.uses.map((u) => find(have, subs[u] || u)),
    missing = parts.filter((x) => !x).length;
  const other = ready.find((x) => x.name !== r.name);
  const used = parts.filter((f): f is Food => !!f);
  const amounts = Object.fromEntries(
    used.map((f) => [
      f.id,
      counts[f.id] ??
        Math.min(qty(f), ["egg", "tomato"].includes(norm(f.name)) ? 2 : 1),
    ]),
  );
  return (
    <>
      <Boomy
        key={missing}
        level={level}
        mood={
          Object.keys(subs).length
            ? "excited"
            : missing
              ? "curious"
              : "thinking"
        }
      />
      <small>
        {r.time} MIN · {parts.length - missing} OF {parts.length} AT HOME
      </small>
      <h2>{r.name}</h2>
      <p>{r.note}</p>
      <div className="pieces">
        {r.uses.map((u, i) => (
          <span key={subs[u] || u} className={parts[i] ? "fit" : ""}>
            {parts[i] ? "✓ " : findList(world, u) ? "On list · " : "Missing · "}
            {subs[u] ? subs[u] + " for " : ""}
            {u}
          </span>
        ))}
      </div>
      <b role="status">
        {missing
          ? missing + " still to purchase"
          : Object.keys(subs).length
            ? "Ready with a substitution"
            : "Ready to cook"}
      </b>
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
                  className="yes"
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
      <p>
        Sample idea. Check all labels, allergens, storage and pantry staples
        before preparing. Cook eggs thoroughly.
      </p>
      {!missing &&
        (review ? (
          <>
            <h3>How much did you use?</h3>
            {used.map((f) => (
              <div key={f.id} className="line">
                {f.name} ({unit(f.name)})
                <Counter
                  label={f.name}
                  n={amounts[f.id]}
                  max={qty(f)}
                  set={(n) => adjust({ ...counts, [f.id]: n })}
                />
              </div>
            ))}
            <button
              className="yes"
              disabled={!Object.values(amounts).some(Boolean)}
              onClick={() => {
                const key = used
                  .filter((f) => amounts[f.id])
                  .map((f) => f.id + "@" + qty(f))
                  .sort()
                  .join(",");
                setFoods((old) => deduct(old, amounts));
                reward("meal" + key, "Made " + r.name);
              }}
            >
              Confirm deductions
            </button>
          </>
        ) : (
          <button className="yes" onClick={() => start(true)}>
            I made this · review ingredients
          </button>
        ))}
      {other ? (
        <button onClick={() => meal(other)}>No purchases · {other.name}</button>
      ) : (
        <button onClick={() => open("Food Rescue")}>
          Other rescue options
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
    setFoods,
    open,
    draft,
    type,
    pending,
    hold,
    reward,
    done,
    level,
  } = useK();
  const [editing, edit] = useState(-1),
    [dates, date] = useState<Record<number, string>>({});
  const name = (duplicate ? pending?.name : draft)?.trim() || "",
    home = foods.filter((f) => !f.used),
    matches = home.filter((f) => same(f.name, name)),
    hit = matches[0];
  const list = world.list,
    checked = list.filter((x) => x.bought);
  const reset = () => {
    edit(-1);
    type("");
  };
  const submit = () => {
    if (duplicate && pending) {
      setFoods((old) => [...old, pending]);
      hold(undefined);
      done("Added to inventory");
      return;
    }
    patch({
      list: [...list.filter((_, i) => i !== editing), { name, bought: false }],
    });
    reset();
    date({});
  };
  return (
    <>
      {!duplicate && (
        <>
          <small>SHOPPING TRIP · SIMULATION</small>
          <p>At home · {home.map((f) => f.name).join(", ") || "Nothing yet"}</p>
          <label>
            {editing < 0 ? "Search or add an ingredient" : "Edit item"}
            <input
              value={draft}
              placeholder="Try tomatoes"
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <button onClick={() => type("Tomatoes")}>
            Simulate scan · Tomatoes
          </button>
        </>
      )}
      {hit && (
        <article className="warning">
          <Boomy level={level} mood="surprised" />
          <b>
            Reunion? You have {matches.reduce((n, f) => n + qty(f), 0)}{" "}
            {unit(hit.name)} of {hit.name} at home.
          </b>
          <p>
            Check dates before deciding. Earliest label ·{" "}
            {matches.map((f) => f.expiry).sort()[0]}
          </p>
          <button
            onClick={() => {
              reset();
              hold(undefined);
              patch({ list: list.filter((x) => !same(x.name, name)) });
              reward(
                "skip" + hit.id,
                "Skipped an extra purchase · " + hit.name,
              );
            }}
          >
            Skip this purchase
          </button>
          <button onClick={() => open("Inventory check", hit)}>
            Correct inventory
          </button>
        </article>
      )}
      <button
        className="yes"
        disabled={
          !name ||
          (!duplicate &&
            list.some((x, i) => i !== editing && same(x.name, name)))
        }
        onClick={submit}
      >
        {!duplicate && findList(world, name) && editing === -1
          ? "Already listed"
          : hit
            ? "Buy anyway"
            : editing < 0
              ? "Add to list"
              : "Save item"}
      </button>
      {!duplicate && (
        <>
          <h3>Shopping list · {list.length}</h3>
          {!list.length && (
            <p>Your list is empty. Add a product here or from Missing.</p>
          )}
          {list.map((x, i) => (
            <article key={x.name}>
              <div className="line">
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
                  {x.name}
                </label>
                <button
                  onClick={() => {
                    type(x.name);
                    edit(i);
                    document
                      .querySelector<HTMLDialogElement>("dialog")
                      ?.scrollTo(0, 0);
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    reset();
                    date({});
                    patch({ list: list.filter((y) => y !== x) });
                  }}
                >
                  Remove
                </button>
              </div>
              {find(home, x.name) && (
                <small>Also at home · check before buying</small>
              )}
              {x.bought && (
                <label>
                  Purchased · enter label date
                  <input
                    type="date"
                    value={dates[i] || ""}
                    onChange={(e) => date({ ...dates, [i]: e.target.value })}
                  />
                </label>
              )}
            </article>
          ))}
          {!!checked.length && (
            <button
              className="yes"
              disabled={list.some((x, i) => x.bought && !dates[i])}
              onClick={() => {
                const additions = checked.map((x) => ({
                  id: crypto.randomUUID(),
                  name: x.name,
                  expiry: dates[list.indexOf(x)],
                }));
                setFoods((old) => [...old, ...additions]);
                patch({ list: list.filter((x) => !x.bought) });
                reset();
                done(
                  "Purchases added · one unit each. Adjust quantities in Products.",
                );
              }}
            >
              Confirm purchases & add to inventory
            </button>
          )}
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
    ...(f ? [{ text: facts[norm(f.name)], act: () => open("Nourish") }] : []),
    { text: "Boomy · " + stages[level], act: () => open("My planet") },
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
      <h3>Today’s simulated digest</h3>
      {!profile.reminder
        ? "Suggestions paused"
        : quiet(world)
          ? "Quiet hours active"
          : options.slice(0, world.limit || undefined).map((o) => (
              <button key={o.text} onClick={o.act}>
                {o.text} ›
              </button>
            ))}
      <h3>Inventory dates</h3>
    </section>
  );
}
export function PanelView() {
  const {
    panel,
    show,
    world,
    patch,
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
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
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
    minor = win && message.startsWith("Preserved");
  return (
    <dialog
      ref={ref}
      aria-label={panel || ""}
      className={
        "tools drawer " + (win && !minor ? "party " : "") + (big ? "major" : "")
      }
      onCancel={() => show(null)}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientY < ref.current.getBoundingClientRect().top
        )
          show(null);
      }}
    >
      <div className="line">
        <h3>{win ? (big ? "New growth!" : "Action recorded") : panel}</h3>
        <button aria-label="Close" onClick={() => show(null)}>
          ✕
        </button>
      </div>
      {(win || panel === "My planet" || panel === "Done") && (
        <div className="center">
          {win && (
            <div aria-hidden className="stars">
              {Array.from({ length: 11 }, (_, i) => (
                <i key={i} style={{ animationDelay: i * 38 + "ms" }}>
                  {i % 2 ? "✦" : "✧"}
                </i>
              ))}
            </div>
          )}
          <Boomy
            level={level}
            mood={
              win
                ? message.startsWith("Shared")
                  ? "grateful"
                  : big
                    ? "celebrating"
                    : "proud"
                : panel === "Done"
                  ? "reassuring"
                  : "happy"
            }
          />
          <h2>
            {panel === "My planet"
              ? "Good for you. Good for your little world."
              : message}
          </h2>
          {panel !== "Done" && <Planet />}
          {panel === "My planet" ? (
            <>
              <button
                aria-pressed={world.sound}
                onClick={() => {
                  patch({ sound: !world.sound });
                  play(!world.sound, "soft");
                }}
              >
                Sound · {world.sound ? "On" : "Off"}
              </button>
              <h3>Achievements</h3>
              {world.wins.map((w) => (
                <p key={w.key}>
                  {w.title} · {w.date}
                </p>
              ))}
            </>
          ) : (
            <button className="yes" onClick={() => show(null)}>
              Back to kitchen
            </button>
          )}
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
              <button key={x.id} onClick={() => open("Inventory check", x)}>
                {x.name} · {qty(x)} {unit(x.name)} · {x.expiry} {x.plan}{" "}
                {x.preserved ? "Preserved" : ""} ›
              </button>
            ))}
        </>
      )}
      {panel === "Nourish" && <Nourish />}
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
    </dialog>
  );
}
