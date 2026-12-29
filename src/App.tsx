import { Story, Account } from "./Welcome";
import { Bumi, play } from "./Bumi";
import { facts, norm, stages, thresholds, allowed } from "./kitchen";
import { Overlay } from "./Overlay";
import { Ingredient } from "./Ingredient";
import { Arrival } from "./World";
import {
  Kitchen,
  useKitchen,
  useK,
  Dashboard,
  PanelView,
  Fact,
  Notices,
} from "./World";
import {
  storageTip,
  recipeLabel,
  meals,
  qty,
  amount,
  dateHint,
  run,
  defaults,
  find,
} from "./kitchen";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ALLERGIES,
  DIETS,
  FOOD_DETAILS,
  FUN,
  GOALS,
  GROUPS,
  daysUntil,
  expiryLabel,
  groupFor,
  makeDemoFoods,
  toggleMulti,
  toISO,
} from "./domain";
import type { Audience, Food, Profile, Screen, Sheet, Recipe } from "./domain";
import { clear, load, save, freshProfile } from "./store";
const MS = ({
  name,
  className = "",
  size,
}: {
  name: string;
  className?: string;
  size?: number;
}) => (
  <span
    className={`ms ${className}`}
    style={size ? { fontSize: size } : undefined}
    aria-hidden="true"
  >
    {name}
  </span>
);
const Chip = ({
  children,
  selected = false,
  onClick,
}: {
  children: ReactNode;
  selected?: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    className={`chip ${selected ? "selected" : ""}`}
    aria-pressed={selected}
    onClick={onClick}
  >
    {children}
  </button>
);
const DemoLabel = ({
  children = "Interactive demonstration",
}: {
  children?: ReactNode;
}) => (
  <span className="demo-label">
    <MS name="science" size={15} />
    {children}
  </span>
);
const IconButton = ({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    className="icon-btn"
    aria-label={label}
    onClick={onClick}
  >
    <MS name={icon} size={24} />
  </button>
);
function Onboarding({
  profile,
  update,
  step,
  setStep,
  finish,
  editing,
}: {
  profile: Profile;
  update: (p: Partial<Profile>) => void;
  step: number;
  setStep: (v: number) => void;
  finish: () => void;
  editing: boolean;
}) {
  const { level } = useK();
  const stepTitles = [
    "Let's get to know your kitchen",
    "Who eats at home?",
    "How does your household eat?",
    "Any allergies or intolerances?",
    "Your cooking routine",
    "Your shopping routine",
    "In the kitchen",
    "What are your goals?",
  ];
  const stepSubs = [
    "Meet Bumi, your kitchen companion. Let’s find ways to use the food you already have.",
    "",
    "Choose your preferences to help narrow down meal ideas.",
    "We filter known ingredients. Always check product labels and allergens.",
    "Helps us suggest recipes that fit your week.",
    "Plan around your usual grocery trips.",
    "We’ll keep your experience in mind.",
    "Pick up to three priorities for your household.",
  ];
  const updateChild = (i: number, amount: number) =>
    update({
      kids: profile.kids.map((n, j) =>
        i === j ? Math.max(0, Math.min(17, n + amount)) : n,
      ),
    });
  return (
    <main className="onboard screen">
      <div className="segments">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className={i <= step ? "on" : ""} />
        ))}
      </div>
      <div className="onboard-scroll">
        <div className="reaction" aria-live="polite">
          <Bumi
            key={step + JSON.stringify({ ...profile, name: "" })}
            level={level}
            mood={
              step === 3
                ? "reassuring"
                : step === 1
                  ? "curious"
                  : step === 7
                    ? "happy"
                    : "encouraging"
            }
          />
          {
            [
              "You can use a nickname.",
              profile.adults + profile.kids.length === 1
                ? "Just us, then? We’ll make those groceries go further."
                : "I’ll keep everyone’s portions in mind.",
              profile.diet.join(" · ") || "What works for you?",
              "Your comfort comes first.",
              profile.cookTime === "15 min"
                ? "Quick meals? Count me in!"
                : "Let’s find a pace that feels right.",
              "We can plan between shops.",
              profile.skill === "Beginner"
                ? "One step at a time."
                : "Let’s cook together!",
              profile.goals.includes("Waste less food")
                ? "Less waste, more possibilities!"
                : "Let’s make this kitchen yours.",
            ][step]
          }
        </div>
        <p className="step-label">Step {step + 1} of 8</p>
        <h1>{stepTitles[step]}</h1>
        {stepSubs[step] && <p className="muted intro">{stepSubs[step]}</p>}
        {step === 0 && (
          <label className="field-label">
            What should we call you?
            <input
              value={profile.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Your name"
              maxLength={40}
            />
          </label>
        )}
        {step === 1 && (
          <div className="column-gap">
            <div className="stepper-row neutral">
              <div>
                <b>Adults</b>
                <small>18+</small>
              </div>
              <div className="stepper">
                <button
                  aria-label="Remove an adult"
                  onClick={() =>
                    update({ adults: Math.max(1, profile.adults - 1) })
                  }
                >
                  −
                </button>
                <b>{profile.adults}</b>
                <button
                  className="filled"
                  aria-label="Add an adult"
                  onClick={() =>
                    update({ adults: Math.min(12, profile.adults + 1) })
                  }
                >
                  +
                </button>
              </div>
            </div>
            <b className="section-label">Kids and their ages</b>
            {profile.kids.map((age, i) => (
              <div className="stepper-row yellow" key={i}>
                <div className="kid-title">
                  <MS name="face" />
                  Child {i + 1}
                </div>
                <div className="stepper">
                  <button
                    aria-label={`Decrease child ${i + 1} age`}
                    onClick={() => updateChild(i, -1)}
                  >
                    −
                  </button>
                  <b>{age} yrs</b>
                  <button
                    className="filled"
                    aria-label={`Increase child ${i + 1} age`}
                    onClick={() => updateChild(i, 1)}
                  >
                    +
                  </button>
                  <button
                    className="remove"
                    aria-label={`Remove child ${i + 1}`}
                    onClick={() =>
                      update({ kids: profile.kids.filter((_, j) => i !== j) })
                    }
                  >
                    <MS name="close" />
                  </button>
                </div>
              </div>
            ))}
            <button
              className="dashed"
              onClick={() => update({ kids: [...profile.kids, 4] })}
            >
              <MS name="add" /> Add a child
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="chip-wrap">
            {DIETS.map((d) => (
              <Chip
                key={d}
                selected={profile.diet.includes(d)}
                onClick={() =>
                  update({
                    diet: toggleMulti(profile.diet, d, "No restrictions"),
                  })
                }
              >
                {d}
              </Chip>
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="chip-wrap">
            {ALLERGIES.map((d) => (
              <Chip
                key={d}
                selected={profile.allergies.includes(d)}
                onClick={() =>
                  update({
                    allergies: toggleMulti(profile.allergies, d, "None"),
                  })
                }
              >
                {d}
              </Chip>
            ))}
          </div>
        )}
        {step >= 4 && step <= 6 && (
          <div className="column-gap routine">
            {(
              [
                {
                  key: "cookTime",
                  title: "Time to cook on weeknights",
                  options: ["15 min", "30 min", "45 min", "1 hr+"],
                },
                {
                  key: "shop",
                  title: "How often do you shop?",
                  options: [
                    "Every day",
                    "2–3× a week",
                    "Once a week",
                    "Every 2 weeks",
                  ],
                },
                {
                  key: "skill",
                  title: "Cooking confidence",
                  options: ["Beginner", "Home cook", "Confident"],
                },
              ] as const
            )
              .slice(step - 4, step - 3)
              .map((row) => (
                <div key={row.key}>
                  <b className="section-label">{row.title}</b>
                  <div className="chip-wrap">
                    {row.options.map((opt) => (
                      <Chip
                        key={opt}
                        selected={profile[row.key] === opt}
                        onClick={() => update({ [row.key]: opt })}
                      >
                        {opt}
                      </Chip>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
        {step === 7 && (
          <div className="goal-list">
            {GOALS.map(([title, desc]) => (
              <button
                key={title}
                className={`goal ${profile.goals.includes(title) ? "active" : ""}`}
                aria-pressed={profile.goals.includes(title)}
                onClick={() =>
                  update({
                    goals: profile.goals.includes(title)
                      ? profile.goals.filter((x) => x !== title)
                      : profile.goals.length < 3
                        ? [...profile.goals, title]
                        : profile.goals,
                  })
                }
              >
                <span>
                  <b>{title}</b>
                  <small>{desc}</small>
                </span>
                <MS
                  name={
                    profile.goals.includes(title)
                      ? "check_circle"
                      : "radio_button_unchecked"
                  }
                  size={27}
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="onboard-actions">
        {!editing && step >= 2 && (
          <button
            className="text"
            onClick={() => (step === 7 ? finish() : setStep(step + 1))}
          >
            Skip
          </button>
        )}
        {(step > 0 || !editing) && (
          <IconButton
            icon="arrow_back"
            label="Previous step"
            onClick={() => setStep(step - 1)}
          />
        )}
        <button
          className="primary big"
          disabled={step === 0 && !profile.name.trim()}
          onClick={() => (step === 7 ? finish() : setStep(step + 1))}
        >
          {step === 7 ? (editing ? "Save" : "Finish setup") : "Continue"}
        </button>
      </div>
    </main>
  );
}
function Nav({
  screen,
  go,
  unread,
}: {
  screen: Screen;
  go: (s: Screen) => void;
  unread: number;
}) {
  return (
    <nav className="nav" aria-label="Main navigation">
      <button
        className={`nav-side ${screen === "products" ? "active" : ""}`}
        aria-current={screen === "products" ? "page" : undefined}
        onClick={() => go("products")}
        aria-label="Products"
      >
        <MS name="format_list_bulleted" />
        <span>Products</span>
      </button>
      <button
        className="scan-fab"
        aria-current={screen === "scanner" ? "page" : undefined}
        onClick={() => go("scanner")}
        aria-label="Open scanner"
      >
        <MS name="barcode_scanner" size={33} />
      </button>
      <button
        className={`nav-side ${screen === "notifications" ? "active" : ""}`}
        aria-current={screen === "notifications" ? "page" : undefined}
        onClick={() => go("notifications")}
        aria-label="Notifications"
      >
        <MS name="notifications" />
        <span className="nav-notif-label">
          {screen === "notifications" ? "Notifications" : ""}
        </span>
        {unread > 0 && <span className="notif-count">{unread}</span>}
      </button>
    </nav>
  );
}
function ExpiryList({
  foods,
  onToggle,
  onRecipes,
}: {
  foods: Food[];
  onToggle: (id: string) => void;
  onRecipes: (f: Food) => void;
}) {
  return (
    <div className="expiry-list">
      {GROUPS.map((g, i) => {
        const items = foods.filter((f) => {
          const d = daysUntil(f.expiry);
          return d <= g.max && (i === 0 || d > GROUPS[i - 1].max);
        });
        return items.length ? (
          <section className={`expiry-group ${g.key}`} key={g.key}>
            <div className="expiry-header">
              <b>● &nbsp;{g.label}</b>
              <span>{g.emoji}</span>
            </div>
            <div className="expiry-box">
              {items.map((item) => (
                <div
                  className={`food-row ${item.used ? "used" : ""}`}
                  key={item.id}
                >
                  <button
                    className="checkfood"
                    aria-label={`${item.used ? "Restore" : "Check"} ${item.name}`}
                    aria-pressed={!!item.used}
                    onClick={() => onToggle(item.id)}
                  >
                    {item.used && <MS name="check" size={19} />}
                  </button>
                  <Ingredient name={item.name} />
                  <button className="food-main" onClick={() => onRecipes(item)}>
                    <b>{item.name}</b>
                    <small>
                      {amount(item.name, qty(item), false)} ·{" "}
                      {item.plan ||
                        (item.preserved ? "Preserved" : "Recipes & details")}
                    </small>
                  </button>
                  <span className="time-pill">
                    {expiryLabel(daysUntil(item.expiry))}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      })}
    </div>
  );
}
function Home({
  profile,
  foods,
  onToggle,
  onRecipes,
  onParty,
  onProfile,
  onAssistant,
  onScan,
}: {
  profile: Profile;
  foods: Food[];
  streak: number;
  onToggle: (id: string) => void;
  onRecipes: (f: Food) => void;
  onParty: () => void;
  onProfile: () => void;
  onAssistant: () => void;
  onScan: () => void;
}) {
  return (
    <main className="screen scroll-screen home">
      <header className="home-header">
        <div>
          <p>Hi {profile.name || "there"} 👋</p>
          <h1>My products</h1>
        </div>
        <div className="top-actions">
          <button aria-label="Ask" className="ask-pill" onClick={onAssistant}>
            <MS name="mic" />
            Ask
          </button>
          <button
            className="avatar-button"
            onClick={onProfile}
            aria-label="Open profile"
          >
            <MS name="person" size={25} />
          </button>
        </div>
      </header>
      <div className="home-tools">
        <Dashboard />
        <div className="line options">
          <button className="text" onClick={onParty}>
            Explore recipes →
          </button>
          <button className="check-floating" onClick={onScan}>
            <MS name="nutrition" /> Check food
          </button>
        </div>
      </div>
      <section className="inventory" aria-label="Inventory by date">
        {!foods.length && (
          <p>No products yet. Add one above or scan a sample to get started.</p>
        )}
        <ExpiryList foods={foods} onToggle={onToggle} onRecipes={onRecipes} />
        <p className="home-end">Make more of what you already have. 🌿</p>
      </section>
    </main>
  );
}
function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [expanded, setExpanded] = useState(false);
  const k = useK();
  const isTreat = !!recipe.treat;
  const fun = FUN[recipe.name];
  return (
    <article className={`recipe-card ${isTreat ? "fun" : ""}`}>
      <div className="recipe-head">
        <div>
          <b>{recipe.name}</b>
          <small>{recipeLabel(recipe)}</small>
          <small>{recipe.note}</small>
        </div>
      </div>
      <div className="ingredients">
        {recipe.uses.map((u) => {
          const food =
            u === recipe.uses[0] && recipe.source
              ? k.have.find((f) => f.id === recipe.source)
              : find(k.have, u);
          const key = food ? groupFor(daysUntil(food.expiry)).key : "w3";
          return (
            <span key={u} className="ingredient">
              <Ingredient name={u} />
              <i className={`dot ${key}`} />
              {recipe.portion && u === recipe.uses[0]
                ? amount(u, recipe.portion)
                : u}
              {!food ? " · Missing" : ""}
            </span>
          );
        })}
      </div>
      {recipe.pantry && <small>Pantry staples · {recipe.pantry}</small>}
      {recipe.optional && <small>Optional · {recipe.optional}</small>}
      {isTreat && (
        <>
          <div className="fun-copy">
            <span className="treat-sticker" aria-hidden>
              {recipe.name.includes("pizza")
                ? "🍕"
                : recipe.name.includes("fries")
                  ? "🍟"
                  : recipe.name.includes("Pudding")
                    ? "🍫"
                    : "☕"}
            </span>
            <b>{fun?.[0] ?? "Treat time! Enjoy every bite 🎉"}</b>
            <small>
              {fun?.[1] ?? "Try serving with a fruit or vegetable 🥒"}
            </small>
          </div>
        </>
      )}
      {expanded && recipe.kcal > 0 && (
        <div className="nutrition-grid">
          <div>
            <b>{recipe.kcal}</b>
            <small>kcal · demo</small>
          </div>
          <div>
            <b>{recipe.protein} g</b>
            <small>protein · demo</small>
          </div>
          <div>
            <b>{recipe.highlight}</b>
            <small>sample highlight</small>
          </div>
        </div>
      )}
      <button className="secondary" onClick={() => k.meal(recipe)}>
        Review ingredients
      </button>
      <Fact name={recipe.uses[0]} />
      {recipe.kcal > 0 && (
        <button
          className="nutrition-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Hide nutrition" : "Nutrition"}{" "}
          <MS
            name={expanded ? "keyboard_arrow_up" : "keyboard_arrow_down"}
            size={18}
          />
        </button>
      )}
    </article>
  );
}
function RecipesSheet({
  foods,
  profile,
  item,
  party,
  audience,
  setAudience,
  onClose,
  onDetails,
}: {
  foods: Food[];
  profile: Profile;
  item: Food | null;
  party: boolean;
  audience: Audience;
  setAudience: (a: Audience) => void;
  onClose: () => void;
  onDetails: () => void;
}) {
  const k = useK();
  let recipes = meals(foods, profile, k.mode, audience, item?.name, item?.id);
  if (party) recipes = recipes.filter((r) => r.treat);
  return (
    <Overlay
      size="wide"
      onClose={onClose}
      closeLabel="Close recipes"
      title={
        item
          ? `Recipes with ${item.name}`
          : party
            ? "Fun food ideas"
            : "Cook before it’s gone"
      }
    >
      {item && (
        <div className="ingredient-actions">
          <button
            className="secondary"
            onClick={() => k.open("Inventory check", item)}
          >
            Manage ingredient
          </button>
          <button className="text" onClick={onDetails}>
            Product details →
          </button>
        </div>
      )}
      <div className="audience-toggle">
        <button
          className={audience === "all" ? "active" : ""}
          aria-pressed={audience === "all"}
          onClick={() => setAudience("all")}
        >
          Whole family
        </button>
        <button
          className={audience === "kids" ? "active" : ""}
          aria-pressed={audience === "kids"}
          onClick={() => setAudience("kids")}
        >
          <MS name="face" size={18} /> For kids
        </button>
      </div>
      <p className="recipe-context">
        {audience === "kids"
          ? `Example portions for kids ${profile.kids.length ? `aged ${profile.kids.join(" & ")}` : ""}.`
          : `Meal ideas for ${profile.diet.join(", ").toLowerCase() || "your household"}.`}{" "}
        Check labels for allergens and dietary needs. Nutrition figures are
        illustrative.
      </p>
      {item && (
        <p className="storageHint">
          <b>Storage</b> · {storageTip(item)}
        </p>
      )}
      {k.mode === 1 && recipes[0]?.time > 10 && (
        <p className="storageHint">
          Closest match · This takes a little longer than 10 minutes.
        </p>
      )}
      <div className="recipe-stack">
        {recipes.length ? (
          recipes.map((r) => (
            <RecipeCard key={`${audience}-${r.name}`} recipe={r} />
          ))
        ) : (
          <p className="muted">
            {k.mode === 2
              ? "No suitable no-cook option. Switch to Normal for cooked ideas, or make a storage plan."
              : "Check product dates and household preferences, or plan what to keep for later."}
            {k.mode !== 0 && (
              <button className="text" onClick={() => k.change(0)}>
                Show Normal options
              </button>
            )}
            <button className="text" onClick={() => k.open("Food Rescue")}>
              More options →
            </button>
          </p>
        )}
      </div>
      <DemoLabel>
        Sample recipes and nutrition, not verified calculations
      </DemoLabel>
    </Overlay>
  );
}
function DetailSheet({ food, onClose }: { food: Food; onClose: () => void }) {
  const data = (Object.hasOwn(FOOD_DETAILS, food.name)
    ? FOOD_DETAILS[food.name]
    : undefined) ?? {
    lasting: "Check the product label and storage instructions",
    tip: "Plan a meal with this item before its labelled date.",
    nutrition: "See product packaging",
  };
  return (
    <Overlay
      onClose={onClose}
      title={food.name}
      closeLabel="Close detail"
      icon={<Ingredient name={food.name} />}
    >
      <p className="expiry-detail">{expiryLabel(daysUntil(food.expiry))}</p>
      <Fact name={food.name} />
      <div className="lasting">
        <MS name="hourglass_bottom" />
        <div>
          <small>Approximately lasts</small>
          <b>{data.lasting}</b>
        </div>
      </div>
      <h3 className="section-label">Food safety notes</h3>
      <div className="info-list">
        {[
          ["air", "Smell", "Smell alone cannot establish food safety"],
          [
            "visibility",
            "Look",
            "Visible spoilage is a reason to discard; no visible spoilage does not guarantee safety",
          ],
          [
            "back_hand",
            "Touch",
            "Texture alone cannot establish whether food is safe to eat",
          ],
        ].map(([icon, label, body]) => (
          <div key={label}>
            <MS name={icon} />
            <span>
              <b>{label}</b>
              <small>{body}</small>
            </span>
          </div>
        ))}
      </div>
      <div className="safety-warning">
        <MS name="warning" />
        <span>
          Demo guidance only. Follow packaging, storage instructions and local
          food-safety advice. Never rely on appearance, smell or a camera to
          determine safety.
        </span>
      </div>
      <div className="dark-tip">
        <MS name="auto_awesome" />
        <span>
          <b>What to do with it</b>
          {data.tip}
        </span>
      </div>
      <div className="lasting sample-nutrition">
        <MS name="bolt" />
        <div>
          <b>Sample nutrition</b>
          <small>{data.nutrition}</small>
        </div>
      </div>
    </Overlay>
  );
}
function Notifications({
  profile,
  onReminder,
  foods,
}: {
  profile: Profile;
  onReminder: () => void;
  foods: Food[];
  streak: number;
}) {
  const k = useK();
  return (
    <main className="screen scroll-screen notifications">
      <h1>Notifications</h1>
      <label className="reminder-row">
        <MS name="schedule" />
        <span>
          <b>Daily reminder</b>
          <small>In-app digest · demo setting</small>
        </span>
        <input
          type="checkbox"
          checked={profile.reminder}
          onChange={onReminder}
        />
        <span className="switch" />
      </label>
      <Notices />
      {foods
        .filter((f) => !f.used && daysUntil(f.expiry) <= 6)
        .sort((a, b) => a.expiry.localeCompare(b.expiry))
        .map((food) => (
          <button
            key={food.id}
            className={`notice ${groupFor(daysUntil(food.expiry)).key}`}
            onClick={() => k.open("Inventory check", food)}
          >
            <Ingredient name={food.name} />
            <span>
              <b>{food.name}</b>
              <small>
                {dateHint(food)} · {food.expiry}
              </small>
            </span>
            ›
          </button>
        ))}
      <DemoLabel>
        These are in-app sample alerts, not scheduled push notifications
      </DemoLabel>
    </main>
  );
}
function ProfileScreen({
  profile,
  onEdit,
  onReminder,
  onAssistant,
  saved,
  streak,
  onSignOut,
  onReplay,
  onReset,
}: {
  profile: Profile;
  onEdit: (step: number) => void;
  onReminder: () => void;
  onAssistant: () => void;
  saved: number;
  streak: number;
  onSignOut: () => void;
  onReplay: () => void;
  onReset: () => void;
}) {
  const k = useK();
  return (
    <main className="screen scroll-screen profile">
      <h1>Profile</h1>
      <div className="profile-intro">
        <span className="large-avatar">
          {profile.name.charAt(0).toUpperCase() || "L"}
        </span>
        <div>
          <h2>{profile.name}</h2>
          <p>
            Household of {profile.adults + profile.kids.length} ·{" "}
            {profile.adults} adult{profile.adults !== 1 ? "s" : ""},{" "}
            {profile.kids.length}{" "}
            {profile.kids.length === 1 ? "child" : "children"}
          </p>
        </div>
      </div>
      <div className="stat-row">
        <div>
          🔥 <b>{streak}</b>
          <small>{streak === 1 ? "day" : "days"} in a row</small>
        </div>
        <div>
          ♻️ <b>{saved}</b>
          <small>completed {saved === 1 ? "action" : "actions"}</small>
        </div>
      </div>
      <div className="section-title">
        <b>Household profiles</b>
        <button onClick={() => onEdit(1)}>Edit</button>
      </div>
      <div className="household-list">
        <div>
          <span className="member-icon">
            <MS name="account_circle" />
          </span>
          <span>
            <b>{profile.name}</b>
            <small>You · account owner</small>
          </span>
          <em>{profile.diet[0]}</em>
        </div>
        {Array.from({ length: Math.max(0, profile.adults - 1) }, (_, i) => (
          <div key={`a${i}`}>
            <span className="member-icon">
              <MS name="person" />
            </span>
            <span>
              <b>Adult {i + 2}</b>
              <small>Adult</small>
            </span>
            <em>{profile.diet[0]}</em>
          </div>
        ))}
        {profile.kids.map((age, i) => (
          <div key={`c${i}`}>
            <span className="member-icon child">
              <MS name="face" />
            </span>
            <span>
              <b>Child {i + 1}</b>
              <small>{age} years old</small>
            </span>
            <em>Kid portion</em>
          </div>
        ))}
        <button className="dashed" onClick={() => onEdit(1)}>
          <MS name="person_add" /> Add a child
        </button>
      </div>
      <div className="section-title">
        <b>Diet & allergies</b>
        <button onClick={() => onEdit(2)}>Edit</button>
      </div>
      <div className="profile-tags">
        {profile.diet.map((x) => (
          <span key={x} className="dark-tag">
            {x}
          </span>
        ))}
        {profile.allergies
          .filter((x) => x !== "None")
          .map((x) => (
            <span key={x} className="dark-tag">
              No {x.toLowerCase()}
            </span>
          ))}
      </div>
      <div className="section-title">
        <b>Goals</b>
        <button onClick={() => onEdit(7)}>Edit</button>
      </div>
      <div className="profile-tags">
        {profile.goals.map((x) => (
          <span key={x} className="outlined-tag">
            {x}
          </span>
        ))}
      </div>
      <button className="text" onClick={() => k.open("My planet")}>
        Bumi · achievements & sound ›
      </button>
      <div className="settings">
        <label className="reminder-row">
          <MS name="schedule" />
          <span>
            <b>Daily suggestions</b>
          </span>
          <input
            type="checkbox"
            checked={profile.reminder}
            onChange={onReminder}
          />
          <span className="switch" />
        </label>
        <button onClick={onAssistant}>
          <MS name="mic" />
          Talk to your assistant <MS name="chevron_right" />
        </button>
      </div>
      <button className="dashed" onClick={onReplay}>
        Replay introduction
      </button>
      <button className="dashed" onClick={onSignOut}>
        Sign out
      </button>
      <button className="reset" onClick={onReset}>
        Reset prototype to original demo
      </button>
    </main>
  );
}
function Scanner({
  mode,
  setMode,
  onResult,
}: {
  mode: "barcode" | "produce";
  setMode: (m: "barcode" | "produce") => void;
  onResult: () => void;
}) {
  const [scanning, scan] = useState(false);
  const result = useRef(onResult);
  result.current = onResult;
  useEffect(() => {
    if (!scanning) return;
    const id = setTimeout(
      () => {
        scan(false);
        result.current();
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650,
    );
    return () => clearTimeout(id);
  }, [scanning]);
  return (
    <main className="screen scanner">
      <div className="scan-content">
        <div className="scanner-header">
          <h1>Scanner</h1>
          <MS name="flashlight_on" />
        </div>
        <DemoLabel>Simulated scanner — no camera or recognition</DemoLabel>
        <div className="scan-tabs">
          <button
            className={mode === "barcode" ? "active" : ""}
            disabled={scanning}
            aria-pressed={mode === "barcode"}
            onClick={() => setMode("barcode")}
          >
            <MS name="barcode_scanner" /> Barcode
          </button>
          <button
            className={mode === "produce" ? "active" : ""}
            disabled={scanning}
            aria-pressed={mode === "produce"}
            onClick={() => setMode("produce")}
          >
            <MS name="nutrition" /> Fruit & veg
          </button>
        </div>
        <p>
          {mode === "barcode"
            ? "Centre the barcode inside the frame."
            : "Place your produce on a plain surface in good light."}
        </p>
        <button
          className={`viewfinder mode-${mode} ${scanning ? "recognizing" : ""}`}
          disabled={scanning}
          onClick={() => scan(true)}
          aria-label="Show sample scan result"
        >
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />
          <Ingredient name={mode === "barcode" ? "Oat Drink" : "Tomatoes"} />
          {mode === "barcode" && <i className="bars" />}
          <div className="scan-line" />
        </button>
        <div role="status">
          {scanning ? "Finding your sample…" : "Ready to try a sample"}
        </div>
        <button
          className="scan-action"
          disabled={scanning}
          onClick={() => scan(true)}
        >
          Show sample {mode === "barcode" ? "product" : "produce"} result
        </button>
      </div>
    </main>
  );
}
function ScannerResult({
  mode,
  onClose,
  onAdd,
}: {
  mode: "barcode" | "produce";
  onClose: () => void;
  onAdd: (name: string, exp: string) => void;
}) {
  const [more, setMore] = useState(false);
  const [product, setProduct] = useState("Oat Drink Barista");
  const [expiry, setExpiry] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  return (
    <Overlay
      onClose={onClose}
      title={mode === "barcode" ? "Oat Drink Barista" : "Vine tomatoes"}
      closeLabel="Close result"
      icon={<Ingredient name={mode === "barcode" ? "Oat Drink" : "Tomatoes"} />}
    >
      <DemoLabel>Sample only · No scan or safety assessment</DemoLabel>
      {mode === "barcode" ? (
        <>
          <div className="details-table">
            <label>
              <span>Product name</span>
              <input
                value={product}
                onChange={(e) => setProduct(e.target.value)}
              />
            </label>
            <label>
              <span>Expiry date</span>
              <input
                type="date"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
            </label>
            <div>
              <span>Company</span>
              <b>Haferhof GmbH · sample</b>
            </div>
            {more && (
              <>
                <div>
                  <span>Once opened</span>
                  <b>See product packaging</b>
                </div>
                <div>
                  <span>Food safety</span>
                  <b>Not assessed</b>
                </div>
                <div>
                  <span>Nutrition</span>
                  <b>Illustrative only</b>
                </div>
              </>
            )}
          </div>
          <div className="sheet-actions">
            <button className="secondary" onClick={() => setMore(!more)}>
              {more ? "Less info" : "More product info"}
            </button>
            <button
              className="primary"
              onClick={() =>
                onAdd(product.trim() || "Oat Drink Barista", expiry)
              }
            >
              <MS name="add" /> Add
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="safety-warning">
            <MS name="warning" />
            <span>
              No camera analysis has taken place. Freshness and food safety
              cannot be established from appearance or a camera.
            </span>
          </div>
          <div className="details-table">
            <div>
              <span>Example batch</span>
              <b>4 tomatoes</b>
            </div>
            <div>
              <span>Illustrative labels</span>
              <b>3 × fresh-looking, 1 × soft-looking</b>
            </div>
            <div>
              <span>Storage idea</span>
              <b>Use ripe tomatoes in a sauce</b>
            </div>
          </div>
          <div className="dark-tip">
            <MS name="auto_awesome" />
            Check Food Rescue for ideas using your current cooking mode.
          </div>
          <div className="sheet-actions">
            <button className="secondary" onClick={onClose}>
              Rescan
            </button>
            <button
              className="primary"
              onClick={() => onAdd("Vine tomatoes (4)", expiry)}
            >
              <MS name="add" /> Add sample 4
            </button>
          </div>
        </>
      )}
    </Overlay>
  );
}
function AddItemSheet({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (name: string, expiry: string) => void;
}) {
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState(() => toISO(0));
  return (
    <Overlay onClose={onClose} title="Add a product" size="small">
      <label className="field-label">
        Product name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Apples"
        />
      </label>
      <label className="field-label">
        Date on package
        <input
          value={expiry}
          type="date"
          onChange={(e) => setExpiry(e.target.value)}
        />
      </label>
      <button
        className="primary full"
        disabled={!name.trim() || !expiry}
        onClick={() => onAdd(name.trim(), expiry)}
      >
        Add to my products
      </button>
    </Overlay>
  );
}
function Assistant({
  profile,
  onClose,
  onKids,
}: {
  profile: Profile;
  onClose: () => void;
  onKids: () => void;
}) {
  const greeting = `Hi ${profile.name}! Let’s plan for ${profile.adults} adult${profile.adults === 1 ? "" : "s"}${profile.kids.length ? ` and ${profile.kids.length} kid${profile.kids.length === 1 ? "" : "s"} aged ${profile.kids.join(" and ")}` : ""}. Try a sample question or type your own.`;
  const k = useK();
  const [typing, type] = useState(false),
    [draft, write] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  type Message = {
    me?: boolean;
    text: string;
    label?: string;
    action?: () => void;
  };
  const [messages, setMessages] = useState<Message[]>([{ text: greeting }]);
  useLayoutEffect(() => {
    const dialog = bottom.current?.closest("dialog");
    if (!dialog) return;
    function latest() {
      if (dialog) dialog.scrollTop = dialog.scrollHeight;
    }
    if (typing || messages.length > 1) latest();
    window.visualViewport?.addEventListener("resize", latest);
    return () => window.visualViewport?.removeEventListener("resize", latest);
  }, [messages, typing]);
  function reply(q: string): Message {
    const link = (
      text: string,
      label: "Shopping" | "Missing" | "Nourish" | "My planet" | "Food Rescue",
    ) => ({ text, label, action: () => k.open(label) });
    const food = k.have.find((f) => q.toLowerCase().includes(norm(f.name)));
    if (/safe|okay|expired|still good|smell|eat this/i.test(q))
      return link(
        "I can’t determine food safety. Check use-by dates and storage instructions. When in doubt, discard it.",
        "Food Rescue",
      );
    if (/bumi|planet|grow|streak|progress/i.test(q))
      return link(
        stages[k.level] +
          " · " +
          k.world.wins.length +
          " confirmed actions. " +
          (thresholds[k.level + 1]
            ? "Next stage at " + thresholds[k.level + 1] + " actions."
            : "Every stage unlocked!"),
        "My planet",
      );
    if (/shop|list|buy/i.test(q))
      return link(
        k.world.list
          .filter((e) => !e.bought)
          .map((e) => e.name)
          .join(", ") || "Your shopping list has no pending items.",
        "Shopping",
      );
    if (/benefit|nutri|folate|vitamin|healthy/i.test(q))
      return link(
        facts[
          food
            ? norm(food.name)
            : Object.keys(facts).find((n) => q.toLowerCase().includes(n)) || ""
        ] || "Explore nutrients in your ingredients.",
        "Nourish",
      );
    if (/substitut|swap|missing|instead|replace/i.test(q))
      return link(
        find(k.have, "Greek yogurt") && allowed(profile, "Greek yogurt")
          ? "You have Greek yogurt. Try it in place of cream in a cold dressing. Check allergen labels."
          : "Explore the missing pieces for a meal and check labels before swapping.",
        "Missing",
      );
    if (/expir|date|waste|first|soon/i.test(q))
      return link(
        k.have.length
          ? "Check these labels first · " +
              k.have
                .slice(0, 3)
                .map((f) => f.name + " (" + f.expiry + ")")
                .join(", ") +
              ". Follow storage guidance."
          : "No upcoming dates. Check your labels.",
        "Food Rescue",
      );
    if (
      /available|inventory|do I have|fridge|stock|ingredients on hand/i.test(q)
    )
      return link(
        k.have.map((f) => amount(f.name, qty(f))).join(", ") ||
          "No in-date ingredients listed.",
        "Food Rescue",
      );
    if (
      food ||
      /dinner|cook|meal|effort|easy|quick|recipe|lunch|suggest/i.test(q)
    ) {
      const ideas = meals(
        k.foods,
        profile,
        /effort|easy|quick/i.test(q) ? 1 : k.mode,
        "all",
        food?.name,
      );
      const r =
        ideas.find(
          (r) =>
            r.time <=
              (profile.cookTime === "1 hr+"
                ? 60
                : parseInt(profile.cookTime)) &&
            r.uses.every((u) => find(k.have, u)),
        ) || ideas[0];
      if (r)
        return {
          text:
            r.name +
            " · " +
            r.time +
            " min. Check the ingredients and labels before cooking.",
          label: "View meal",
          action: () => k.meal(r),
        };
      return link(
        "No matching recipe right now. Try another cooking mode.",
        "Food Rescue",
      );
    }
    return link(
      "I can help with dinner, label dates, substitutions, shopping or Bumi. Try “What do I have?”",
      "Food Rescue",
    );
  }
  const ask = (q: string) => {
    if (!q.trim()) return;
    if (q === "Show kids recipe") return onKids();
    setMessages((prev) => [...prev, { me: true, text: q.trim() }, reply(q)]);
    write("");
  };
  return (
    <Overlay
      title="Kitchen assistant"
      className="assistant-overlay"
      onClose={onClose}
      closeLabel="Close assistant"
    >
      <DemoLabel>Scripted demo · No live AI or microphone</DemoLabel>
      <div className="assistant-tags">
        {profile.diet.slice(0, 2).map((x) => (
          <span key={x}>{x.toLowerCase()}</span>
        ))}
        {profile.kids.length > 0 && (
          <span>
            {profile.kids.length}{" "}
            {profile.kids.length === 1 ? "child" : "children"} aged{" "}
            {profile.kids.join(" and ")}
          </span>
        )}
        {profile.goals.slice(0, 2).map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      <div className="conversation" role="log" aria-label="Conversation">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.me ? "me" : ""}`}>
            {m.text}
            {m.action && (
              <button onClick={m.action}>
                {m.label} <span aria-hidden>→</span>
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="assistant-bottom" ref={bottom}>
        <div className="question-chips">
          {(messages.length > 1
            ? [
                "Is my spinach still okay?",
                "What should I do with the milk?",
                "Show kids recipe",
              ]
            : ["What's for dinner tonight?", "Is my spinach still okay?"]
          ).map((x) => (
            <button key={x} onClick={() => ask(x)}>
              {x}
            </button>
          ))}
        </div>
        {typing ? (
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <button
              type="button"
              aria-label="Return to voice demo"
              onClick={() => type(false)}
            >
              <MS name="mic" />
            </button>
            <input
              autoFocus
              aria-label="Ask about your food"
              placeholder="Ask about your food…"
              value={draft}
              maxLength={500}
              onChange={(e) => write(e.target.value)}
            />
            <button
              className="primary"
              aria-label="Send"
              disabled={!draft.trim()}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                aria-hidden
                fill="currentColor"
              >
                <path d="M2 2L23 12 2 22 4 14 16 12 4 10Z" />
              </svg>
            </button>
          </form>
        ) : (
          <>
            <button
              className="mic-orb"
              aria-label="Demo microphone button"
              onClick={() => ask("How can I waste less food?")}
            >
              <MS name="mic" size={39} />
            </button>
            <button className="typeInstead" onClick={() => type(true)}>
              <svg
                aria-hidden
                width="24"
                height="20"
                viewBox="0 0 24 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <rect x="1" y="2" width="22" height="16" rx="3" />
                <path strokeDasharray="2 2" d="M5 6h15M5 10h15" />
                <path d="M8 14h8" />
              </svg>{" "}
              Type instead
            </button>
            <p>Simulated voice · no recording or live AI</p>
          </>
        )}
      </div>
    </Overlay>
  );
}
export default function App() {
  const [initial] = useState(load);
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [foods, setFoods] = useState<Food[]>(initial.foods);
  const [signedIn, session] = useState(!!initial.signedIn);
  const [welcoming, welcome] = useState(false);
  const [screen, setScreen] = useState<Screen>(
    signedIn && profile.onboarded ? "products" : "onboarding",
  );
  const [step, setStep] = useState(initial.setup?.step ?? 0);
  const [returnPage, remember] = useState(0);
  const [page, setPage] = useState(
      initial.setup?.page ?? (profile.onboarded ? 3 : 0),
    ),
    [login, setLogin] = useState(profile.onboarded && !signedIn),
    [replay, setReplay] = useState(false);
  const [editing, setEditing] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [item, setItem] = useState<Food | null>(null);
  const [audience, setAudience] = useState<Audience>("all");
  const [party, setParty] = useState(false);
  const [scanMode, setScanMode] = useState<"barcode" | "produce">("barcode");
  const [assistant, setAssistant] = useState(false);
  const k = useKitchen(foods, setFoods, profile, initial.world, () => {
    setSheet(null);
    setAssistant(false);
    if (screen === "scanner") setScreen("products");
  });
  const world = k.world,
    saved = world.wins.length,
    streak = run(world.wins);
  useEffect(
    () =>
      save({
        profile,
        foods,
        saved,
        streak,
        world,
        signedIn,
        setup: profile.onboarded ? undefined : { page, step },
      }),
    [profile, foods, saved, streak, world, page, step, signedIn],
  );
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const heading = document.querySelector<HTMLElement>("main h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [screen, step, page]);
  const update = (patch: Partial<Profile>) =>
    setProfile((p) => ({ ...p, ...patch }));
  const go = (s: Screen) => {
    setScreen(s);
    setSheet(null);
  };
  const onRecipes = (f: Food) => {
    setItem(f);
    setParty(false);
    setAudience("all");
    setSheet("recipes");
  };
  const onAdd = (name: string, expiry: string) => {
    if (screen !== "products") setScreen("products");
    k.add(name, expiry);
  };
  const edit = (st: number) => {
    setEditing(true);
    setStep(st);
    go("onboarding");
  };
  const finish = () => {
    if (!editing) {
      play(world.sound, "soft");
      welcome(true);
    }
    update({ onboarded: true });
    go(editing ? "profile" : "products");
    setEditing(false);
  };
  const dates = foods.filter((f) => !f.used && daysUntil(f.expiry) <= 6);
  const signature = dates
    .map((f) => f.id + f.expiry + daysUntil(f.expiry))
    .join("|");
  const unread =
    screen === "notifications" || signature === world.seen ? 0 : dates.length;
  useEffect(() => {
    if (screen === "notifications" && world.seen !== signature)
      k.patch({ seen: signature });
  }, [screen, signature, world.seen]);
  const toggle = (id: string) => {
    const f = foods.find((x) => x.id === id);
    if (!f) return;
    if (f.used) k.update({ ...f, used: false, qty: f.qty || 1 });
    else k.open("Inventory check", f);
  };
  const onReset = () => {
    if (
      window.confirm("Reset your local LastBite demo and return to onboarding?")
    ) {
      clear();
      session(false);
      remember(0);
      welcome(false);
      setReplay(false);
      setPage(0);
      setLogin(false);
      setProfile(freshProfile());
      setFoods(makeDemoFoods());
      k.patch(defaults);
      k.change(0);
      k.type("");
      setEditing(false);
      setStep(0);
      go("onboarding");
    }
  };
  return (
    <Kitchen.Provider value={k}>
      <div
        className={"app-shell" + (welcoming ? " welcoming" : "")}
        onAnimationEnd={(e) => {
          if ((e.target as HTMLElement).classList.contains("buddy"))
            welcome(false);
        }}
      >
        {screen === "onboarding" ? (
          !editing && page === 3 ? (
            <Account
              login={login}
              back={() => setPage(returnPage)}
              enter={(name) => {
                session(true);
                if (profile.onboarded) {
                  go("products");
                  return;
                }
                if (name) update({ name });
                setPage(4);
              }}
            />
          ) : !editing && page !== 4 ? (
            <Story
              key={page}
              replay={replay}
              page={page}
              jump={(n, sign = false) => {
                if (replay && n === 3) {
                  setReplay(false);
                  go("profile");
                  return;
                }
                if (n === 3) remember(page);
                setLogin(sign);
                setPage(n);
              }}
            />
          ) : (
            <Onboarding
              profile={profile}
              update={update}
              step={step}
              setStep={(n) => (n < 0 ? setPage(3) : setStep(n))}
              finish={finish}
              editing={editing}
            />
          )
        ) : (
          <>
            <div className="prototype-banner">
              <span>
                <MS name="science" size={16} /> LastBite · Prototype
              </span>
              <button className="primary" onClick={() => setSheet("add-item")}>
                <MS name="add_circle" size={17} /> Add product
              </button>
            </div>
            {screen === "products" && (
              <Home
                profile={profile}
                foods={foods}
                streak={streak}
                onToggle={toggle}
                onRecipes={onRecipes}
                onParty={() => {
                  setParty(false);
                  setItem(null);
                  setAudience("all");
                  setSheet("recipes");
                }}
                onProfile={() => go("profile")}
                onAssistant={() => setAssistant(true)}
                onScan={() => {
                  setScanMode("produce");
                  go("scanner");
                }}
              />
            )}
            {screen === "notifications" && (
              <Notifications
                profile={profile}
                onReminder={() => update({ reminder: !profile.reminder })}
                foods={foods}
                streak={streak}
              />
            )}
            {screen === "profile" && (
              <ProfileScreen
                profile={profile}
                onEdit={edit}
                onReminder={() => update({ reminder: !profile.reminder })}
                onAssistant={() => setAssistant(true)}
                saved={saved}
                streak={streak}
                onReplay={() => {
                  setReplay(true);
                  setPage(0);
                  go("onboarding");
                }}
                onSignOut={() => {
                  session(false);
                  setReplay(false);
                  setLogin(true);
                  remember(0);
                  setPage(3);
                  go("onboarding");
                }}
                onReset={onReset}
              />
            )}
            {screen === "scanner" && (
              <Scanner
                mode={scanMode}
                setMode={setScanMode}
                onResult={() =>
                  setSheet(
                    scanMode === "barcode"
                      ? "barcode-result"
                      : "produce-result",
                  )
                }
              />
            )}
            <Nav screen={screen} go={go} unread={unread} />
          </>
        )}
        {sheet === "recipes" && (
          <RecipesSheet
            foods={foods}
            profile={profile}
            item={item}
            party={party}
            audience={audience}
            setAudience={setAudience}
            onClose={() => setSheet(null)}
            onDetails={() => setSheet("item")}
          />
        )}
        {sheet === "item" && item && (
          <DetailSheet food={item} onClose={() => setSheet(null)} />
        )}
        {(sheet === "barcode-result" || sheet === "produce-result") && (
          <ScannerResult
            mode={sheet === "barcode-result" ? "barcode" : "produce"}
            onClose={() => setSheet(null)}
            onAdd={onAdd}
          />
        )}
        {sheet === "add-item" && (
          <AddItemSheet onClose={() => setSheet(null)} onAdd={onAdd} />
        )}
        {assistant && (
          <Assistant
            profile={profile}
            onClose={() => setAssistant(false)}
            onKids={() => {
              setAssistant(false);
              setItem(null);
              setParty(false);
              setAudience("kids");
              setSheet("recipes");
              go("products");
              setSheet("recipes");
            }}
          />
        )}
        {!k.panel && screen === "products" && <Arrival />}
        {k.panel && <PanelView key={k.panel} />}
      </div>
    </Kitchen.Provider>
  );
}
